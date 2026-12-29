import { afterEach, beforeEach, expect, test, vi } from "vitest";
import type { ExchangeRate } from "./exchangeRate.ts";

vi.mock("./exchange-rates.repository.ts");
vi.mock("@supabase/supabase-js", async (original) => ({
  ...(await original<typeof import("@supabase/supabase-js")>()),
  createClient: () => ({
    auth: {
      getClaims: async (token: string) =>
        token === "maria-token"
          ? { data: { claims: { sub: "maria-id", role: "authenticated" } }, error: null }
          : { data: null, error: new Error("invalid token") },
    },
  }),
}));

const source = "BCV, por DolarAPI";
const monday: ExchangeRate[] = [
  { kind: "bcv_usd", rate: "949.2226", rateOn: "2026-12-28", source },
  { kind: "bcv_eur", rate: "1012.83000642", rateOn: "2026-12-28", source },
];
const answers = { USD: 950.0484, EUR: 1013.55913554 };
let saved: ExchangeRate[];
let app: typeof import("../../app.ts").default;
const dolarApi = vi.fn<typeof fetch>();

const answer = (currency: "USD" | "EUR", change = {}) =>
  Response.json({
    moneda: currency,
    fuente: "oficial",
    compra: null,
    venta: null,
    promedio: answers[currency],
    fechaActualizacion: "2026-12-29T00:00:00-04:00",
    ...change,
  });
const published = [
  ["2026-12-18", 940.7704, 1006.78],
  ["2026-12-21", 947.4028, 1011.44722928],
  ["2026-12-22", 948.4638, 1015.2071976],
  ["2026-12-23", 948.9664, 1015.76414489],
  ["2026-12-28", 949.2226, 1012.83000642],
  ["2026-12-29", 950.0484, 1013.55913554],
] as const;
const history = (currency: "USD" | "EUR", change = {}) =>
  Response.json(
    published.map(([fecha, dollar, euro]) => ({
      fuente: "oficial",
      promedio: currency === "USD" ? dollar : euro,
      fecha,
      ...(currency === "EUR" && { moneda: "EUR" }),
      ...change,
    })),
  );
const historyCalls = () => dolarApi.mock.calls.filter(([url]) => String(url).includes("/historicos/"));
const currencyOf = (url: unknown) => (String(url).includes("euros") ? "EUR" : "USD");
const publish = (change = {}) => 
  dolarApi.mockImplementation(async (url) =>
    String(url).includes("/historicos/") ? history(currencyOf(url)) : answer(currencyOf(url), change),
  );
const ask = (query = "", token = "maria-token") =>
  app.request(`/exchange-rates${query}`, { headers: { Authorization: `Bearer ${token}` } });
const rates = async (query = "") => (await (await ask(query)).json()).rates;

beforeEach(async () => {
  vi.resetAllMocks();
  vi.resetModules();
  vi.useFakeTimers({ now: new Date("2026-12-29T12:00:00Z"), toFake: ["Date"] });
  vi.stubEnv("SUPABASE_URL", "http://localhost");
  vi.stubEnv("SUPABASE_PUBLISHABLE_KEY", "key");
  vi.stubGlobal("fetch", dolarApi);
  vi.spyOn(console, "error").mockImplementation(() => {});
  saved = [...monday];
  const repository = await import("./exchange-rates.repository.ts");
  vi.mocked(repository.canSaveRates).mockReturnValue(true);
  vi.mocked(repository.findExchangeRates).mockImplementation(async (_, on) =>
    (["bcv_usd", "bcv_eur"] as const).flatMap(
      (kind) =>
        saved
          .filter((rate) => rate.kind === kind && rate.rateOn <= on)
          .sort((a, b) => b.rateOn.localeCompare(a.rateOn))
          .slice(0, 1),
    ),
  );
  vi.mocked(repository.saveExchangeRate).mockImplementation(async (rate) => void saved.push(rate));
  app = (await import("../../app.ts")).default;
  publish();
});

afterEach(() => {
  vi.useRealTimers();
  vi.unstubAllGlobals();
});

test("without a session nobody asks for the rate", async () => {
  expect((await ask("", "forged-token")).status).toBe(401);
  expect(dolarApi).not.toHaveBeenCalled();
});

test("INV-10: the rate of the day is fetched, saved and answered", async () => {
  expect(await rates()).toEqual([
    { kind: "bcv_usd", rate: "950.0484", rateOn: "2026-12-29", source },
    { kind: "bcv_eur", rate: "1013.55913554", rateOn: "2026-12-29", source },
  ]);
});

test("INV-10: once saved it is not fetched again that day", async () => {
  await rates();
  vi.setSystemTime(new Date("2026-12-30T03:59:00Z"));
  await rates();
  expect(dolarApi).toHaveBeenCalledTimes(2);
});

test("INV-10: two requests at once fetch it once", async () => {
  const both = await Promise.all([rates(), rates()]);
  expect(both[0]).toEqual(both[1]);
  expect(both[0][0].rateOn).toBe("2026-12-29");
  expect(dolarApi).toHaveBeenCalledTimes(2);
});

test("INV-10: nothing about the person is sent", async () => {
  await rates();
  await rates("?on=2026-12-22");
  for (const [url, options] of dolarApi.mock.calls) {
    expect(String(url)).toMatch(/^https:\/\/ve\.dolarapi\.com\/v1\/(historicos\/)?(dolares|euros)\/oficial$/);
    expect(Object.keys(options ?? {})).toEqual(["signal"]);
  }
});

test.each([
  ["is down", async () => new Response("", { status: 503 })],
  ["cannot be reached", async () => Promise.reject(new TypeError("fetch failed"))],
  ["is too slow", async () => Promise.reject(new DOMException("timed out", "TimeoutError"))],
  ["does not answer JSON", async () => new Response("<html>")],
  ["sends text as the rate", async () => answer("USD", { promedio: "950" })],
  ["sends zero", async () => answer("USD", { promedio: 0 })],
  ["sends a negative rate", async () => answer("USD", { promedio: -3 })],
  ["sends another source", async () => answer("USD", { fuente: "paralelo" })],
  ["sends a rate ten times higher", async () => answer("USD", { promedio: 9500 })],
  ["sends a strange date", async () => answer("USD", { fechaActualizacion: "2031-01-01T00:00:00-04:00" })],
])("INV-10: when the source %s, the last saved rate is answered", async (_, response) => {
  dolarApi.mockImplementation(async (url) => (currencyOf(url) === "USD" ? response() : answer("EUR")));

  const [dollar, euro] = await rates();
  expect(dollar).toEqual(monday[0]);
  expect(euro.rateOn).toBe("2026-12-29");
});

test("INV-10: the source has 3 seconds to answer", async () => {
  const timeout = vi.spyOn(AbortSignal, "timeout");
  await rates();
  expect(timeout).toHaveBeenCalledWith(3000);
});

test("INV-10: a swapped currency is not saved", async () => {
  dolarApi.mockImplementation(async () => answer("EUR"));
  expect((await rates())[0]).toEqual(monday[0]);
});

test("INV-10: on a weekend the last one is used and the source is asked every 30 minutes", async () => {
  vi.setSystemTime(new Date("2027-01-02T15:00:00Z"));
  expect((await rates())[0].rateOn).toBe("2026-12-29");
  await rates();
  expect(dolarApi).toHaveBeenCalledTimes(2);

  vi.setSystemTime(new Date("2027-01-02T15:31:00Z"));
  await rates();
  expect(dolarApi).toHaveBeenCalledTimes(4);
});

test("INV-10: when tomorrow's rate is already out, today's comes from the history", async () => {
  publish({ fechaActualizacion: "2026-12-30T00:00:00-04:00" });
  expect((await rates())[0]).toEqual({ kind: "bcv_usd", rate: "950.0484", rateOn: "2026-12-29", source });
  expect(saved.filter(({ rateOn }) => rateOn === "2026-12-30")).toHaveLength(2);
});

test("INV-10: with nothing saved and the source down, it has to be written", async () => {
  saved = [];
  dolarApi.mockRejectedValue(new TypeError("fetch failed"));
  const response = await ask();

  expect(response.status).toBe(200);
  expect(await response.json()).toEqual({ on: "2026-12-29", rates: [] });
});

test("INV-10: a past day that is saved is not fetched", async () => {
  expect(await rates("?on=2026-12-28")).toEqual(monday);
  expect(dolarApi).not.toHaveBeenCalled();
});

test("INV-10: a past day that is missing is fetched, saved and answered", async () => {
  expect(await rates("?on=2026-12-22")).toEqual([
    { kind: "bcv_usd", rate: "948.4638", rateOn: "2026-12-22", source },
    { kind: "bcv_eur", rate: "1015.2071976", rateOn: "2026-12-22", source },
  ]);
  await rates("?on=2026-12-22");
  expect(historyCalls()).toHaveLength(2);
});

test("INV-10: a Sunday uses the rate before it and does not fetch on every request", async () => {
  expect((await rates("?on=2026-12-27"))[0]).toMatchObject({ rate: "948.9664", rateOn: "2026-12-23" });

  vi.setSystemTime(new Date("2026-12-29T18:00:00Z"));
  await rates("?on=2026-12-27");
  expect((await rates("?on=2026-12-20"))[0]).toMatchObject({ rateOn: "2026-12-18" });
  expect(historyCalls()).toHaveLength(2);
});

test("INV-10: a past day before the history has to be written", async () => {
  expect(await rates("?on=2020-01-01")).toEqual([]);
});

test("INV-10: a history that does not reach the day is asked again after 30 minutes", async () => {
  vi.setSystemTime(new Date("2027-01-06T12:00:00Z"));
  expect((await rates("?on=2027-01-05"))[0].rateOn).toBe("2026-12-29");
  await rates("?on=2027-01-05");
  expect(historyCalls()).toHaveLength(2);

  vi.setSystemTime(new Date("2027-01-06T12:31:00Z"));
  await rates("?on=2027-01-05");
  expect(historyCalls()).toHaveLength(4);
});

test.each([
  ["is down", async () => new Response("", { status: 503 })],
  ["is too slow", async () => Promise.reject(new DOMException("timed out", "TimeoutError"))],
  ["does not answer JSON", async () => new Response("<html>")],
  ["sends an empty list", async () => Response.json([])],
  ["sends text as the rate", async () => history("USD", { promedio: "948" })],
  ["sends another source", async () => history("USD", { fuente: "paralelo" })],
  ["sends another currency", async () => history("USD", { moneda: "EUR" })],
])("INV-10: when the history %s, the last saved rate is answered once per 30 minutes", async (_, response) => {
  dolarApi.mockImplementation(response);
  saved = [{ ...monday[0]!, rateOn: "2026-12-18" }];

  expect(await rates("?on=2026-12-22")).toEqual(saved);
  await rates("?on=2026-12-22");
  expect(historyCalls()).toHaveLength(2);
});

test("INV-10: a rate that jumps for a single day is skipped", async () => {
  dolarApi.mockImplementation(async (url) => {
    const days = (await history(currencyOf(url)).json()) as { fecha: string; promedio: number }[];
    return Response.json(days.map((day) => (day.fecha === "2026-12-22" ? { ...day, promedio: 1400 } : day)));
  });
  expect((await rates("?on=2026-12-22"))[0]).toMatchObject({ rate: "947.4028", rateOn: "2026-12-21" });
});

test("INV-10: if saving fails, the last saved rate is answered", async () => {
  const repository = await import("./exchange-rates.repository.ts");
  vi.mocked(repository.saveExchangeRate).mockRejectedValue(new Error("no permission"));
  expect(await rates()).toEqual(monday);
});

test("without the secret key the saved rates are still answered", async () => {
  const repository = await import("./exchange-rates.repository.ts");
  vi.mocked(repository.canSaveRates).mockReturnValue(false);
  expect(await rates()).toEqual(monday);
  expect(dolarApi).not.toHaveBeenCalled();
});

test("INV-08: the day is in Venezuelan time and cannot be in the future", async () => {
  vi.setSystemTime(new Date("2026-12-30T02:00:00Z"));
  expect((await (await ask()).json()).on).toBe("2026-12-29");
  expect((await ask("?on=2026-12-30")).status).toBe(400);
  expect((await ask("?on=ayer")).status).toBe(400);
});

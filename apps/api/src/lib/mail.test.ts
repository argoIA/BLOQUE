import { afterEach, beforeEach, expect, test, vi } from "vitest";
import { sendMails } from "./mail.ts";

const luis = { to: "luis@example.com", subject: "Hola", html: "<p>Hola</p>", text: "Hola" };
const ana = { ...luis, to: "ana@example.com" };
const fetchMock = vi.fn<typeof fetch>();
const requestAt = (call: number) => fetchMock.mock.calls[call]?.[1];
const headersAt = (call: number) => new Headers(requestAt(call)?.headers);

beforeEach(() => {
  fetchMock.mockReset().mockImplementation(async () => Response.json({ data: [] }));
  vi.stubGlobal("fetch", fetchMock);
  vi.stubEnv("MAILPIT_URL", undefined);
  vi.stubEnv("RESEND_API_KEY", "resend-key");
  vi.spyOn(console, "error").mockImplementation(() => {});
});

afterEach(() => {
  vi.unstubAllGlobals();
  vi.unstubAllEnvs();
});

test("TEAM-11: in production all the emails leave in one Resend batch", async () => {
  expect(await sendMails([luis, ana])).toEqual([true, true]);

  expect(fetchMock).toHaveBeenCalledTimes(1);
  expect(fetchMock.mock.calls[0]?.[0]).toBe("https://api.resend.com/emails/batch");
  expect(headersAt(0).get("Authorization")).toBe("Bearer resend-key");
  expect(JSON.parse(String(requestAt(0)?.body))).toEqual([
    { ...luis, from: "Bloque <team@usabloque.com>" },
    { ...ana, from: "Bloque <team@usabloque.com>" },
  ]);
});

test("TEAM-37: only the email that Resend refuses counts as failed", async () => {
  fetchMock.mockResolvedValue(Response.json({ data: [{ id: "1" }], errors: [{ index: 0, message: "Invalid `to`" }] }));

  expect(await sendMails([luis, ana])).toEqual([false, true]);
  expect(headersAt(0).get("x-batch-validation")).toBe("permissive");
});

test("TEAM-37: repeating a batch repeats its key and another batch has its own", async () => {
  await sendMails([luis]);
  await sendMails([luis]);
  await sendMails([ana]);

  const [first, repeated, other] = [0, 1, 2].map((call) => headersAt(call).get("Idempotency-Key"));
  expect(repeated).toBe(first);
  expect(other).not.toBe(first);
});

test("an error from Resend fails the whole batch", async () => {
  fetchMock.mockResolvedValue(new Response(null, { status: 401 }));
  await expect(sendMails([luis])).rejects.toThrow("401");
});

test("without a mail server configured nothing is sent", async () => {
  vi.stubEnv("RESEND_API_KEY", undefined);
  expect(() => sendMails([luis])).toThrow("RESEND_API_KEY");
  expect(fetchMock).not.toHaveBeenCalled();
});

test("with the local inbox nothing goes to Resend and one failure does not stop the rest", async () => {
  vi.stubEnv("MAILPIT_URL", "http://localhost:54324");
  fetchMock.mockResolvedValueOnce(new Response(null, { status: 500 }));

  expect(await sendMails([luis, ana])).toEqual([false, true]);
  expect(fetchMock.mock.calls.map(([url]) => url)).toEqual(Array(2).fill("http://localhost:54324/api/v1/send"));
});

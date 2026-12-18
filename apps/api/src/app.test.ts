import { expect, test } from "vitest";
import app from "./app.ts";

test("GET /health responds ok", async () => {
  const response = await app.request("/health");

  expect(response.status).toBe(200);
  expect(await response.json()).toEqual({ status: "ok" });
});

test("an unknown route responds 404 with an error code", async () => {
  const response = await app.request("/unknown");

  expect(response.status).toBe(404);
  expect(await response.json()).toEqual({
    error: { code: "not_found", message: "Not found" },
  });
});

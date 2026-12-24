import type { AppType } from "@bloque/api";
import { hc } from "hono/client";

export function apiFor(token?: string) {
  const url = process.env.API_URL;
  if (!url) throw new Error("Missing environment variable API_URL");
  return hc<AppType>(url, { headers: token ? { Authorization: `Bearer ${token}` } : {} });
}

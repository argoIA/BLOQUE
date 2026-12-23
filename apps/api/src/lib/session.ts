import { isAuthRetryableFetchError } from "@supabase/supabase-js";
import { createMiddleware } from "hono/factory";
import { HTTPException } from "hono/http-exception";
import { supabaseAuth } from "./supabase.ts";

export type Session = { userId: string; token: string };

export async function readSession(token: string): Promise<Session | null> {
  const { data, error } = await supabaseAuth().getClaims(token);
  if (isAuthRetryableFetchError(error)) throw error;
  if (!data || data.claims.role !== "authenticated") return null;
  return { userId: data.claims.sub, token };
}

export const requireSession = createMiddleware<{ Variables: { session: Session } }>(async (c, next) => {
  const token = /^Bearer (\S+)$/i.exec(c.req.header("Authorization") ?? "")?.[1];
  const session = token ? await readSession(token) : null;
  if (!session) throw new HTTPException(401, { message: "Sign in required" });

  c.set("session", session);
  await next();
});

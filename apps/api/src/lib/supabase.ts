import { createClient } from "@supabase/supabase-js";
import { required } from "./env.ts";

export function supabaseFor(token: string) {
  return createClient(required("SUPABASE_URL"), required("SUPABASE_PUBLISHABLE_KEY"), {
    accessToken: async () => token,
  });
}

export function supabaseAnonymous() {
  return createClient(required("SUPABASE_URL"), required("SUPABASE_PUBLISHABLE_KEY"), {
    auth: { persistSession: false, autoRefreshToken: false },
  });
}

export function supabaseAuth() {
  return supabaseAnonymous().auth;
}

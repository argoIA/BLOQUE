import { createServerClient } from "@supabase/ssr";
import { cookies } from "next/headers";
import { sessionCookie, supabaseConfig } from "./config";

export async function createClient({ readOnly = false } = {}) {
  const store = await cookies();
  const { url, key } = supabaseConfig();

  return createServerClient(url, key, {
    cookieOptions: sessionCookie,
    cookies: {
      getAll: () => store.getAll(),
      setAll: (items) => {
        if (readOnly) return;
        items.forEach(({ name, value, options }) => store.set(name, value, options));
      },
    },
  });
}

export async function readSession({ readOnly = true } = {}) {
  const supabase = await createClient({ readOnly });
  const { data } = await supabase.auth.getClaims();
  if (!data) return null;

  const { data: current } = await supabase.auth.getSession();
  if (!current.session) return null;

  return { userId: data.claims.sub, email: data.claims.email ?? "", token: current.session.access_token };
}

export async function hasSession() {
  return Boolean(await readSession());
}

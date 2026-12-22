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

export async function hasSession() {
  const supabase = await createClient({ readOnly: true });
  const { data } = await supabase.auth.getClaims();
  return Boolean(data);
}

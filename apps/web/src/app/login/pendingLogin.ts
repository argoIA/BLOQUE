import { cookies } from "next/headers";
import { isEmail } from "@/lib/email";
import { sessionCookie } from "@/lib/supabase/config";

const name = "bloque-login";
const path = "/login";

export async function savePendingLogin(email: string, sentAt: number) {
  const store = await cookies();
  store.set(name, `${sentAt}|${email}`, { ...sessionCookie, path, maxAge: 60 * 60 });
}

export async function readPendingLogin() {
  const value = (await cookies()).get(name)?.value;
  if (!value) return null;
  const [sentAt, email] = value.split("|");
  if (!email || !isEmail(email)) return null;
  return { email, sentAt: Number(sentAt) || 0 };
}

export async function clearPendingLogin() {
  (await cookies()).delete({ name, path });
}

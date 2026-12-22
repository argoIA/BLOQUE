function required(name: string, value: string | undefined) {
  if (!value) throw new Error(`Missing environment variable ${name}`);
  return value;
}

export function supabaseConfig() {
  return {
    url: required("SUPABASE_URL", process.env.SUPABASE_URL),
    key: required("SUPABASE_PUBLISHABLE_KEY", process.env.SUPABASE_PUBLISHABLE_KEY),
  };
}

export const sessionCookie = {
  path: "/",
  httpOnly: true,
  sameSite: "lax",
  secure: process.env.NODE_ENV === "production",
} as const;

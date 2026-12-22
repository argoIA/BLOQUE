"use server";

import { redirect } from "next/navigation";
import { isEmail, normalizeEmail } from "@/lib/email";
import { createClient } from "@/lib/supabase/server";
import { readSendError, readVerifyError, type SendResult, type VerifyResult } from "./authErrors";
import { resendSeconds } from "./countdown";
import { clearPendingLogin, readPendingLogin, savePendingLogin } from "./pendingLogin";

export async function sendCode(value: string): Promise<SendResult> {
  if (typeof value !== "string" || !isEmail(value)) return { status: "invalid" };

  const email = normalizeEmail(value);
  const supabase = await createClient();
  const { error } = await supabase.auth.signInWithOtp({ email });
  const result: SendResult = error ? readSendError(error) : { status: "sent", secondsLeft: resendSeconds };

  if ("secondsLeft" in result) {
    await savePendingLogin(email, Date.now() - (resendSeconds - result.secondsLeft) * 1000);
  }
  return result;
}

export async function verifyCode(code: string): Promise<VerifyResult> {
  if (typeof code !== "string" || !/^\d{6}$/.test(code)) return "rejected";

  const pending = await readPendingLogin();
  if (!pending) return "missing-email";

  const supabase = await createClient();
  const { error } = await supabase.auth.verifyOtp({ email: pending.email, token: code, type: "email" });
  if (error) return readVerifyError(error);

  await clearPendingLogin();
  return "verified";
}

export async function signOut() {
  const supabase = await createClient();
  await supabase.auth.signOut({ scope: "local" });
  redirect("/login");
}

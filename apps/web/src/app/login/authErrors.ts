type AuthError = { code?: string; status?: number; message: string };

export type SendResult =
  | { status: "sent" | "wait"; secondsLeft: number }
  | { status: "invalid" | "too-many" | "failed" };

export type VerifyResult = "verified" | "rejected" | "too-many" | "failed" | "missing-email";

export function readSendError({ code, status, message }: AuthError): SendResult {
  const wait = /after (\d+) second/.exec(message)?.[1];
  if (code === "over_email_send_rate_limit" && wait) return { status: "wait", secondsLeft: Number(wait) + 1 };
  if (status === 429) return { status: "too-many" };
  if (code === "email_address_invalid" || code === "validation_failed") return { status: "invalid" };
  return { status: "failed" };
}

export function readVerifyError({ code, status }: AuthError): VerifyResult {
  if (code === "otp_expired") return "rejected";
  if (status === 429) return "too-many";
  return "failed";
}

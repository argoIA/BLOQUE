import { createHash } from "node:crypto";
import { required } from "./env.ts";

export type Mail = { to: string; subject: string; html: string; text: string };

const sender = "Bloque <team@usabloque.com>";

export function sendMails(mails: Mail[]): Promise<boolean[]> {
  const mailpitUrl = process.env.MAILPIT_URL;
  return mailpitUrl ? sendToMailpit(mailpitUrl, mails) : sendWithResend(required("RESEND_API_KEY"), mails);
}

async function sendWithResend(key: string, mails: Mail[]) {
  const body = JSON.stringify(mails.map((mail) => ({ ...mail, from: sender })));
  const response = await post("https://api.resend.com/emails/batch", body, {
    Authorization: `Bearer ${key}`,
    "Idempotency-Key": createHash("sha256").update(body).digest("hex"),
    "x-batch-validation": "permissive",
  });

  const { errors = [] } = (await response.json()) as { errors?: { index: number; message: string }[] };
  errors.forEach(({ message }) => console.error(`Resend refused an email: ${message}`));
  const refused = new Set(errors.map(({ index }) => index));
  return mails.map((_, index) => !refused.has(index));
}

async function sendToMailpit(url: string, mails: Mail[]) {
  const results = await Promise.allSettled(
    mails.map(({ to, subject, html, text }) =>
      post(
        `${url}/api/v1/send`,
        JSON.stringify({
          From: { Name: "Bloque", Email: "no-reply@bloque.test" },
          To: [{ Email: to }],
          Subject: subject,
          HTML: html,
          Text: text,
        }),
      ),
    ),
  );
  return results.map((result) => {
    if (result.status === "rejected") console.error(result.reason);
    return result.status === "fulfilled";
  });
}

async function post(url: string, body: string, headers: Record<string, string> = {}) {
  const response = await fetch(url, {
    method: "POST",
    headers: { "Content-Type": "application/json", ...headers },
    body,
    signal: AbortSignal.timeout(10_000),
  });
  if (!response.ok) throw new Error(`Mail server answered ${response.status}`);
  return response;
}

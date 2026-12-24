import { required } from "./env.ts";

export type Mail = { to: string; subject: string; html: string; text: string };

export async function sendMail({ to, subject, html, text }: Mail) {
  const response = await fetch(`${required("MAILPIT_URL")}/api/v1/send`, {
    method: "POST",
    headers: { "Content-Type": "application/json" },
    body: JSON.stringify({
      From: { Name: "Bloque", Email: "no-reply@bloque.test" },
      To: [{ Email: to }],
      Subject: subject,
      HTML: html,
      Text: text,
    }),
    signal: AbortSignal.timeout(10_000),
  });

  if (!response.ok) throw new Error(`Mail server answered ${response.status}`);
}

import type { OutboxItem, SendResult } from "./item";

const patience = 15_000;

export async function sendItem(businessId: string, { kind, content }: OutboxItem): Promise<SendResult> {
  try {
    const response = await fetch("/api/outbox", {
      method: "POST",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify({ businessId, kind, content }),
      signal: AbortSignal.timeout(patience),
    });
    return response.ok ? ((await response.json()) as SendResult) : { status: "failed" };
  } catch {
    return { status: "unsent" };
  }
}

export async function serverTime(): Promise<number | null> {
  try {
    const signal = AbortSignal.timeout(patience);
    const response = await fetch("/api/ping", { method: "HEAD", cache: "no-store", signal });
    return Number(response.headers.get("X-Server-Time")) || null;
  } catch {
    return null;
  }
}

export const canReach = async () => (await serverTime()) !== null;

import { patience } from "@/lib/serverTime";
import type { OutboxItem, SendResult } from "./item";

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

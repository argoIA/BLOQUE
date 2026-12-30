import type { OutboxItem, Receipt, SendResult } from "./item";
import type { OutboxStore } from "./store";

export const maxTries = 10;

type Sent = { item: OutboxItem; receipt: Receipt };
export type Drained = { sent: Sent[]; stopped: "unsent" | "failed" | "signed-out" | null };

export async function drain(store: OutboxStore, send: (item: OutboxItem) => Promise<SendResult>): Promise<Drained> {
  const sent: Sent[] = [];

  for (;;) {
    const item = (await store.all()).find(({ refusal }) => refusal === null);
    if (!item) return { sent, stopped: null };

    const result = await send(item);
    if (result.status === "done") {
      await store.finish(item.id, result.value.materials);
      sent.push({ item, receipt: result.value });
    } else if (result.status === "refused") {
      await store.put({ ...item, refusal: { code: result.code, details: result.details } });
    } else if (result.status === "outdated") {
      await store.put({ ...item, refusal: { code: "outdated", details: null } });
    } else if (result.status === "failed") {
      const tries = item.tries + 1;
      await store.put({ ...item, tries, refusal: tries < maxTries ? null : { code: "failed", details: null } });
      return { sent, stopped: "failed" };
    } else {
      return { sent, stopped: result.status };
    }
  }
}

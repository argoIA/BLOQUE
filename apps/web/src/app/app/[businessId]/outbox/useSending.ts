import { usePathname, useRouter } from "next/navigation";
import { useCallback, useEffect, useEffectEvent, useMemo, useRef, useState } from "react";
import type { ActionResult } from "@/lib/attempt";
import { priceMessages } from "../inventory/savedMessages";
import type { Message } from "../notice";
import { type Drained, drain } from "./drain";
import { type Creation, newItem, type OutboxItem, ownerOf, type Receipt, withRenames } from "./item";
import { onOutboxChange, outboxOf } from "./store";
import { sendItem } from "./transport";
import type { useConnection } from "./useConnection";
import { sentMessage } from "./words";

const again = 60_000;

type SendingProps = {
  businessId: string;
  userId: string;
  connection: ReturnType<typeof useConnection>;
  onSent: (sent: OutboxItem[]) => void;
};

export function useSending({ businessId, userId, connection, onSent }: SendingProps) {
  const router = useRouter();
  const pathname = usePathname();
  const owner = ownerOf(userId, businessId);
  const store = useMemo(() => outboxOf(owner), [owner]);
  const [items, setItems] = useState<OutboxItem[] | null>(null);
  const [news, setNews] = useState<{ messages: Message[]; seenOn: string | null }>({ messages: [], seenOn: null });
  const [hasJustKept, setHasJustKept] = useState(false);
  const saving = useRef<string | null>(null);
  const receipts = useRef(new Map<string, Receipt>());
  const { isOffline, isDown, lose } = connection;
  const isList = [`/app/${businessId}`, `/app/${businessId}/inventory`, `/app/${businessId}/products`].includes(pathname);

  if (news.messages.length > 0 && news.seenOn !== pathname) {
    if (news.seenOn !== null) setNews({ messages: [], seenOn: null });
    else if (isList) setNews({ ...news, seenOn: pathname });
  }

  const load = useCallback(
    () =>
      store
        .all()
        .catch(() => [])
        .then(setItems),
    [store],
  );

  async function work(): Promise<Drained> {
    const drained = await navigator.locks.request(`bloque-outbox:${owner}`, () =>
      drain(store, async (item) => (isDown() ? { status: "unsent" } : sendItem(businessId, item))),
    );
    if (drained.stopped === "unsent") lose();
    onSent(drained.sent.map(({ item, receipt }) => withRenames(item, receipt.materials)));
    const others = drained.sent.filter(({ item }) => item.id !== saving.current);
    if (others.length > 0) {
      const rises = others.flatMap(({ receipt }) => receipt.costRises);
      setNews({ messages: [sentMessage(others.length), ...priceMessages(businessId, "", rises)], seenOn: null });
      router.refresh();
    }
    drained.sent.forEach(({ item, receipt }) => receipts.current.set(item.id, receipt));
    return drained;
  }

  const flush = useEffectEvent(async () => {
    const waiting = await store.all().catch(() => []);
    if (waiting.some(({ refusal }) => refusal === null)) await work().catch(() => null);
  });

  useEffect(() => {
    load();
    return onOutboxChange(load);
  }, [load]);

  useEffect(() => {
    if (isOffline) return;
    flush();
    const timer = setInterval(flush, again);
    return () => clearInterval(timer);
  }, [isOffline, owner]);

  async function deliver(id: string, isFix: boolean): Promise<ActionResult<Receipt | null>> {
    saving.current = id;
    const { stopped } = await work();
    saving.current = null;
    const receipt = receipts.current.get(id);
    if (receipt) return { status: "done", value: receipt };

    const left = (await store.all()).find((item) => item.id === id);
    if (left?.refusal || (left && left.tries > 0)) {
      if (!isFix) await store.remove(id);
      if (!left.refusal || left.refusal.code === "failed") return { status: "failed" };
      return left.refusal.code === "outdated" ? { status: "outdated" } : { status: "refused", ...left.refusal };
    }
    if (left && stopped === "signed-out") return { status: "signed-out" };
    if (left) navigator.storage?.persist?.().catch(() => false);
    setHasJustKept(true);
    return { status: "done", value: null };
  }

  return {
    items,
    news: news.messages,
    hasJustKept,
    settle: useCallback(() => setHasJustKept(false), []),
    discard: (id: string) => store.remove(id).then(load),
    async save(label: string, creation: Creation): Promise<ActionResult<Receipt | null>> {
      const item = newItem(owner, label, creation, Date.now());
      const isFix = items?.some(({ id }) => id === item.id) ?? false;
      const isKept = await store.put(item).then(
        () => true,
        () => false,
      );
      if (isKept) return deliver(item.id, isFix).finally(load);
      const result = await sendItem(businessId, item);
      return result.status === "unsent" ? { status: "failed" } : result;
    },
  };
}

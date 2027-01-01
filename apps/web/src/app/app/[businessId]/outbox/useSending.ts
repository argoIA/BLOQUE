import { usePathname, useRouter } from "next/navigation";
import { useCallback, useEffect, useEffectEvent, useMemo, useRef, useState } from "react";
import type { ActionResult } from "@/lib/attempt";
import { priceMessages } from "../inventory/savedMessages";
import type { Message } from "../notice";
import { type Drained, drain } from "./drain";
import { type Creation, newItem, type OutboxItem, ownerOf, type Receipt, type Sent, withRenames } from "./item";
import { onOutboxChange, outboxOf } from "./store";
import { sendItem } from "./transport";
import { rememberUnsent } from "./unsentCookie";
import { useLoadedPath } from "./useLoadedPath";
import type { useConnection } from "./useConnection";
import { sentMessage } from "./words";

const again = 60_000;
const calm = 300;

type SendingProps = {
  businessId: string;
  userId: string;
  connection: ReturnType<typeof useConnection>;
};

export function useSending({ businessId, userId, connection }: SendingProps) {
  const router = useRouter();
  const pathname = usePathname();
  const isLoaded = useLoadedPath(businessId) === pathname;
  const owner = ownerOf(userId, businessId);
  const store = useMemo(() => outboxOf(owner), [owner]);
  const [items, setItems] = useState<OutboxItem[] | null>(null);
  const [news, setNews] = useState<{ messages: Message[]; seenOn: string | null }>({ messages: [], seenOn: null });
  const [hasJustKept, setHasJustKept] = useState(false);
  const [sent, setSent] = useState<Sent[]>([]);
  const [held, setHeld] = useState<{ id: string; path: string } | null>(null);
  const saving = useRef<string | null>(null);
  const refreshedFor = useRef(0);
  const mustRefresh = useRef(false);
  const receipts = useRef(new Map<string, Receipt>());
  const { isOffline, freshFrom, isDown, lose } = connection;
  const isList = ["", "/inventory", "/products", "/clients", "/orders", "/payments"].includes(pathname.replace(`/app/${businessId}`, ""));

  if (held && held.path !== pathname) setHeld(null);
  if (news.messages.length > 0 && news.seenOn !== pathname) {
    if (news.seenOn !== null) setNews({ messages: [], seenOn: null });
    else if (isList) setNews({ ...news, seenOn: pathname });
  }

  const load = useCallback(
    () =>
      store
        .all()
        .catch(() => [])
        .then((found) => {
          setItems(found);
          rememberUnsent(found.length > 0);
        }),
    [store],
  );
  const keepSent = useCallback(
    (next: Sent) => setSent((all) => [...all.filter(({ item }) => item.id !== next.item.id), next]),
    [],
  );

  function refresh() {
    refreshedFor.current = freshFrom;
    mustRefresh.current = !isLoaded;
    if (isLoaded) router.refresh();
  }

  async function send(item: OutboxItem) {
    if (isDown()) return { status: "unsent" } as const;
    const result = await sendItem(businessId, item);
    if (result.status === "done") {
      keepSent({ item: withRenames(item, result.value.materials), savedAt: result.value.savedAt });
    }
    return result;
  }

  async function work(): Promise<Drained> {
    const drained = await navigator.locks.request(`bloque-outbox:${owner}`, () => drain(store, send));
    if (drained.stopped === "unsent") lose();
    const others = drained.sent.filter(({ item }) => item.id !== saving.current);
    if (others.length > 0) {
      const rises = others.flatMap(({ receipt }) => receipt.costRises);
      setNews({ messages: [sentMessage(others.length), ...priceMessages(businessId, "", rises)], seenOn: null });
      refresh();
    }
    drained.sent.forEach(({ item, receipt }) => receipts.current.set(item.id, receipt));
    return drained;
  }

  const flush = useEffectEvent(async () => {
    const waiting = await store.all().catch(() => []);
    if (waiting.some(({ refusal }) => refusal === null)) await work().catch(() => null);
    if (refreshedFor.current !== freshFrom && !isDown()) refresh();
  });
  const refreshOnceLoaded = useEffectEvent(() => mustRefresh.current && isLoaded && !isDown() && refresh());
  const refreshLater = useEffectEvent(() => !isDown() && refresh());

  useEffect(() => {
    let timer: ReturnType<typeof setTimeout>;
    load();
    const stop = onOutboxChange((sentElsewhere) => {
      if (sentElsewhere?.item.owner === owner) {
        keepSent(sentElsewhere);
        clearTimeout(timer);
        timer = setTimeout(() => refreshLater(), calm);
      }
      load();
    });
    return () => {
      clearTimeout(timer);
      stop();
    };
  }, [load, keepSent, owner]);

  useEffect(() => {
    if (isOffline) return;
    flush();
    const timer = setInterval(flush, again);
    return () => clearInterval(timer);
  }, [isOffline, owner]);

  useEffect(() => {
    refreshOnceLoaded();
  }, [isLoaded, isOffline]);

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
    sent,
    held: held?.path === pathname ? held.id : null,
    news: news.messages,
    hasJustKept,
    settle: useCallback(() => setHasJustKept(false), []),
    discard: (id: string) => store.remove(id).then(load),
    async save(label: string, creation: Creation): Promise<ActionResult<Receipt | null>> {
      const item = newItem(owner, label, creation, Date.now());
      const isFix = items?.some(({ id }) => id === item.id) ?? false;
      setHeld({ id: item.id, path: pathname });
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

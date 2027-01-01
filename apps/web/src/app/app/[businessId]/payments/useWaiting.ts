import { useOutbox } from "../outbox/useOutbox";

export function useWaiting() {
  const { items } = useOutbox();
  const orders = (items ?? []).flatMap((item) =>
    item.kind === "payment" && item.refusal === null ? [item.content.orderId] : [],
  );
  return (orderId: string) => orders.includes(orderId);
}

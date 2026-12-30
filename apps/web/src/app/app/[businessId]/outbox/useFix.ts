import { useSearchParams } from "next/navigation";
import { useState } from "react";
import type { Kind, OutboxItem } from "./item";
import { useOutbox } from "./useOutbox";

type ItemOf<Name extends Kind> = Extract<OutboxItem, { kind: Name }>;

export function useFix<Name extends Kind>(kind: Name) {
  const { items } = useOutbox();
  const asked = useSearchParams().get("fix");
  const [id] = useState(asked);
  const [found, setFound] = useState<ItemOf<Name> | null>(null);
  const item = items?.find((one): one is ItemOf<Name> => one.id === id && one.kind === kind && one.refusal !== null);

  if (item && !found) setFound(item);
  return { isReady: items !== null, fix: found ?? item ?? null };
}

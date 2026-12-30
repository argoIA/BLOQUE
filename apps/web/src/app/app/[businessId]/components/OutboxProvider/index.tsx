"use client";

import { type ReactNode, useCallback, useState } from "react";
import { OutboxContext, type Seen } from "../../outbox/useOutbox";
import { useConnection } from "../../outbox/useConnection";
import { useSending } from "../../outbox/useSending";

type OutboxProviderProps = { businessId: string; userId: string; mayHaveUnsent: boolean; children: ReactNode };

export function OutboxProvider({ businessId, userId, mayHaveUnsent, children }: OutboxProviderProps) {
  const connection = useConnection();
  const { isOffline, freshFrom, isDown } = connection;
  const [seen, setSeen] = useState<Seen>({});
  const sending = useSending({ businessId, userId, connection });
  const isCounting = sending.items === null && mayHaveUnsent;
  const remember = useCallback((next: Seen) => setSeen((current) => ({ ...current, ...next })), []);

  return (
    <OutboxContext value={{ businessId, userId, isOffline, freshFrom, isDown, isCounting, seen, remember, ...sending }}>
      {children}
    </OutboxContext>
  );
}

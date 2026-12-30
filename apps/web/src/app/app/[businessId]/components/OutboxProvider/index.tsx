"use client";

import { type ReactNode, useCallback, useState } from "react";
import { projected } from "../../outbox/projected";
import { OutboxContext, type Seen } from "../../outbox/useOutbox";
import { useConnection } from "../../outbox/useConnection";
import { useSending } from "../../outbox/useSending";

type OutboxProviderProps = { businessId: string; userId: string; children: ReactNode };

export function OutboxProvider({ businessId, userId, children }: OutboxProviderProps) {
  const connection = useConnection();
  const { isOffline, isDown } = connection;
  const [seen, setSeen] = useState<Seen>({});
  const sending = useSending({
    businessId,
    userId,
    connection,
    onSent: (sent) =>
      setSeen(({ materials, ...rest }) => ({ ...rest, ...(materials && { materials: projected(materials, sent) }) })),
  });
  const remember = useCallback((next: Seen) => setSeen((current) => ({ ...current, ...next })), []);

  return (
    <OutboxContext value={{ businessId, userId, isOffline, isDown, seen, remember, ...sending }}>
      {children}
    </OutboxContext>
  );
}

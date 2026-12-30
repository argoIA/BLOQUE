"use client";

import { Icon } from "@/components/Icon";
import { useIsLoading } from "@/components/Loading/useBones";
import { useOutbox } from "../../outbox/useOutbox";
import { isOld, lastSeenText } from "../../outbox/lastSeen";

type LastSeenProps = { at: number; isAnnounced?: boolean };

export function LastSeen({ at, isAnnounced = true }: LastSeenProps) {
  const { isOffline, freshFrom } = useOutbox();
  const isLoading = useIsLoading();
  const text = !isLoading && (isOffline || isOld(at, freshFrom)) ? lastSeenText(at, new Date()) : null;

  return (
    <div role={isAnnounced ? "status" : undefined}>
      {text && (
        <p className="mt-4 flex gap-2 text-base/6 font-medium">
          <Icon name="status-pending" className="mt-0.5 shrink-0" />
          {text}
        </p>
      )}
    </div>
  );
}

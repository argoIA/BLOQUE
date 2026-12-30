"use client";

import { useEffect, useRef, useState } from "react";
import { Button } from "@/components/Button";
import { ButtonLink } from "@/components/ButtonLink";
import { InlineMessage } from "@/components/InlineMessage";
import { Lines } from "@/components/Lines";
import { useIsLoading } from "@/components/Loading/useBones";
import { outdatedMessage, undoneMessage, type Message, type Undo } from "../../notice";
import { useNotice } from "../../useNotice";
import { UndoDialog } from "../UndoDialog";

export function Notices({ businessId }: { businessId: string }) {
  const { notice, show } = useNotice();
  const isLoading = useIsLoading();
  const box = useRef<HTMLDivElement>(null);
  const [undoing, setUndoing] = useState<Undo | null>(null);

  useEffect(() => {
    if (notice && !isLoading) box.current?.focus();
  }, [notice, isLoading]);

  if (!notice) return null;

  function finish(message: Message) {
    setUndoing(null);
    show({ path: notice?.path ?? "", messages: [message] });
  }

  return (
    <div ref={box} tabIndex={-1} className="mt-6 flex flex-col gap-4 outline-none!">
      {notice.messages.map(({ tone, title, text, undo, link }) => (
        <InlineMessage
          key={title}
          tone={tone}
          title={title}
          action={
            undo ? (
              <Button variant="secondary" onClick={() => setUndoing(undo)}>
                Deshacer
              </Button>
            ) : (
              link && (
                <ButtonLink href={link.href} size="md">
                  {link.label}
                </ButtonLink>
              )
            )
          }
        >
          <Lines text={text} />
        </InlineMessage>
      ))}
      {undoing && (
        <UndoDialog
          businessId={businessId}
          undo={undoing}
          onClose={() => setUndoing(null)}
          onUndone={() => finish(undoneMessage)}
          onOutdated={() => finish(outdatedMessage)}
        />
      )}
    </div>
  );
}

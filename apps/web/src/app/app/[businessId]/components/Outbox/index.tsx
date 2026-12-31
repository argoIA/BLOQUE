"use client";

import { useEffect, useRef, useState } from "react";
import { flushSync } from "react-dom";
import { Button } from "@/components/Button";
import { ButtonLink } from "@/components/ButtonLink";
import { InlineMessage } from "@/components/InlineMessage";
import { Lines } from "@/components/Lines";
import { useIsLoading } from "@/components/Loading/useBones";
import { venezuelaDay } from "@/lib/days";
import type { OutboxItem } from "../../outbox/item";
import { useOutbox } from "../../outbox/useOutbox";
import { describeItem, explainItem, itemName, fixPaths, pendingText, pendingTitle } from "../../outbox/words";
import { ConfirmDialog } from "../ConfirmDialog";

export function Outbox() {
  const { businessId, items, news, hasJustKept, settle, isOffline, discard } = useOutbox();
  const isLoading = useIsLoading();
  const [leaving, setLeaving] = useState<OutboxItem | null>(null);
  const box = useRef<HTMLDivElement>(null);
  const today = venezuelaDay(new Date());
  const refused = (items ?? []).filter(({ refusal }) => refusal !== null);
  const waiting = (items ?? []).length - refused.length;
  const isReady = hasJustKept && waiting > 0 && !isLoading;

  useEffect(() => {
    if (!isReady) return;
    box.current?.focus();
    settle();
  }, [isReady, settle]);

  const isEmpty = waiting === 0 && refused.length === 0 && news.length === 0;

  return (
    <div ref={box} tabIndex={-1} className={`flex flex-col gap-4 outline-none! ${isEmpty ? "" : "mt-6"}`}>
      <div role="status" className={`flex flex-col gap-4 ${waiting === 0 && news.length === 0 ? "hidden" : ""}`}>
        {waiting > 0 && (
          <InlineMessage tone="to-send" title={pendingTitle(waiting)}>
            {pendingText(waiting, isOffline)}
          </InlineMessage>
        )}
        {news.map(({ tone, title, text, link }) => (
          <InlineMessage
            key={title}
            tone={tone}
            title={title}
            action={
              link && (
                <ButtonLink href={link.href} size="md">
                  {link.label}
                </ButtonLink>
              )
            }
          >
            <Lines text={text} />
          </InlineMessage>
        ))}
      </div>
      {refused.map((item) => (
        <InlineMessage
          key={item.id}
          tone="error"
          title="No se guardó."
          action={
            <>
              {item.refusal?.code !== "id_reused" && (
                <ButtonLink
                  href={`/app/${businessId}/${fixPaths[item.kind]}?fix=${item.id}`}
                  size="md"
                  aria-label={`Corregir. ${itemName(item, today)}`}
                >
                  Corregir
                </ButtonLink>
              )}
              <Button
                variant="secondary"
                aria-label={`Descartar. ${itemName(item, today)}`}
                onClick={() => setLeaving(item)}
              >
                Descartar
              </Button>
            </>
          }
        >
          <Lines text={`${describeItem(item, today)}\n${explainItem(item, today)}`} />
        </InlineMessage>
      ))}
      {leaving && (
        <ConfirmDialog
          title="¿Descartar este cambio?"
          effect={describeItem(leaving, today)}
          rest="Se borra de este dispositivo y no llega a guardarse en Bloque."
          confirm="Descartar"
          confirming="Descartando…"
          back="No descartar"
          isDanger
          pending={false}
          problem={null}
          onConfirm={() => {
            flushSync(() => setLeaving(null));
            document.querySelector<HTMLElement>("main h1")?.focus();
            discard(leaving.id);
          }}
          onClose={() => setLeaving(null)}
        />
      )}
    </div>
  );
}

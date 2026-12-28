"use client";

import { useId, useLayoutEffect, useRef, type ReactNode } from "react";
import { IconButton } from "@/components/IconButton";

type DialogProps = {
  title: string;
  onClose: () => void;
  busy?: boolean;
  wide?: boolean;
  focusOn?: string;
  alert?: ReactNode;
  footer?: ReactNode;
  children?: ReactNode;
};

const layout =
  "fixed inset-x-0 top-auto bottom-0 m-0 max-h-dvh w-full max-w-none flex-col overflow-hidden bg-surface p-0 text-content backdrop:bg-content/56 open:flex sm:inset-0 sm:m-auto sm:h-fit sm:max-h-[calc(100dvh-4rem)] sm:max-w-[calc(100vw-4rem)] sm:rounded-sm sm:shadow-[0_8px_24px_rgb(29_32_35/0.16)] [@media(height<30rem)]:open:block [@media(height<30rem)]:overflow-y-auto forced-colors:border-2";

export function Dialog({ title, onClose, busy = false, wide = false, focusOn = "h2", alert, footer, children }: DialogProps) {
  const ref = useRef<HTMLDialogElement>(null);
  const titleId = useId();

  useLayoutEffect(() => {
    const dialog = ref.current;
    dialog?.showModal();
    dialog?.querySelector<HTMLElement>(focusOn)?.focus();
    return () => dialog?.close();
  }, [focusOn]);

  return (
    <dialog
      ref={ref}
      aria-labelledby={titleId}
      onCancel={(event) => {
        event.preventDefault();
        if (!busy) onClose();
      }}
      onClose={(event) => {
        if (!event.currentTarget.open) onClose();
      }}
      className={`${layout} ${wide ? "h-dvh sm:w-170" : "sm:w-130"}`}
    >
      <div className="min-h-0 grow overflow-y-auto overscroll-contain p-6 sm:px-8 sm:py-7">
        <div className="flex items-start justify-between gap-3">
          <h2
            id={titleId}
            tabIndex={-1}
            className="font-display text-[1.625rem]/8 font-semibold tracking-[-0.012em] wrap-anywhere outline-none [font-stretch:106%]"
          >
            {title}
          </h2>
          <IconButton
            label="Cerrar"
            icon="close"
            iconSize={24}
            aria-disabled={busy || undefined}
            onClick={() => !busy && onClose()}
            className="-mt-2 -mr-3"
          />
        </div>
        {children}
      </div>
      {alert && <div className="shrink-0 px-6 pb-4 sm:px-8 sm:pb-5">{alert}</div>}
      {footer && (
        <div className="flex shrink-0 flex-col gap-x-4 gap-y-3 border-t border-line px-6 pt-3 pb-4 sm:flex-row-reverse sm:justify-start sm:px-8 sm:py-5">
          {footer}
        </div>
      )}
    </dialog>
  );
}

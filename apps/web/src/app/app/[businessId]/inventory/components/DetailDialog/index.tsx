import type { ReactNode } from "react";
import { ButtonLink } from "@/components/ButtonLink";
import { Dialog } from "@/components/Dialog";
import { Summary } from "@/components/Summary";

type DetailDialogProps = {
  title: string;
  rows: { name: string; value: ReactNode }[];
  trace?: string[];
  fix: { href: string; label: string } | null;
  onClose: () => void;
};

export function DetailDialog({ title, rows, trace = [], fix, onClose }: DetailDialogProps) {
  return (
    <Dialog
      title={title}
      onClose={onClose}
      footer={
        fix && (
          <ButtonLink variant="secondary" href={fix.href} aria-label={fix.label} className="sm:w-auto sm:px-6">
            Corregir
          </ButtonLink>
        )
      }
    >
      <div className="mt-6">
        <Summary rows={rows} />
      </div>
      {trace.length > 0 && (
        <div className="mt-6 flex flex-col gap-3 border-t border-line pt-6 text-base/6 wrap-anywhere text-content-muted">
          {trace.map((line) => (
            <p key={line}>{line}</p>
          ))}
        </div>
      )}
    </Dialog>
  );
}

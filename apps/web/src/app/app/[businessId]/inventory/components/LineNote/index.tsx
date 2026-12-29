import { Button } from "@/components/Button";

type LineNoteProps = { text: string; button: string; onClick: () => void };

export function LineNote({ text, button, onClick }: LineNoteProps) {
  return (
    <div className="mt-4 flex flex-wrap items-center justify-between gap-4 rounded-sm bg-surface-muted px-4 py-3">
      <p role="status" className="min-w-0 text-[15px]/[22px] wrap-anywhere">
        {text}
      </p>
      <Button variant="secondary" onClick={onClick}>
        {button}
      </Button>
    </div>
  );
}

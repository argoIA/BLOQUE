import type { Load } from "../../load";
import { DiscardDialog } from "../DiscardDialog";
import { SwapDialog } from "../SwapDialog";

export type Asking = { name: "discard" } | { name: "swap"; next: string };

type LoadDialogsProps = {
  asking: Asking;
  load: Load;
  onClose: () => void;
  onMove: (load: Load) => void;
  onRestart: (supplier: string) => void;
  onDiscard: () => void;
};

export function LoadDialogs({ asking, load, onClose, onMove, onRestart, onDiscard }: LoadDialogsProps) {
  if (asking.name === "discard") return <DiscardDialog load={load} onClose={onClose} onDiscard={onDiscard} />;

  const { next } = asking;
  return (
    <SwapDialog
      load={load}
      next={next}
      onClose={onClose}
      onKeep={() => onMove(load)}
      onMove={() => onMove({ ...load, supplier: next, withoutSupplier: next === "" })}
      onRestart={() => onRestart(next)}
    />
  );
}

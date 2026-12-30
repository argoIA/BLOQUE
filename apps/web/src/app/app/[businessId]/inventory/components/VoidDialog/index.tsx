import { ConfirmDialog } from "../../../components/ConfirmDialog";

export type VoidDialogProps = {
  noun: "compra" | "carga" | "salida";
  effect: string;
  pending: boolean;
  failed: boolean;
  problem: string | null;
  onConfirm: () => void;
  onClose: () => void;
};

export function VoidDialog({ noun, failed, problem, ...props }: VoidDialogProps) {
  return (
    <ConfirmDialog
      title={`¿Anular esta ${noun}?`}
      rest="Quedará tachada en los movimientos, con tu nombre. No se puede volver a activar."
      confirm={failed ? "Reintentar" : `Anular ${noun}`}
      confirming="Anulando…"
      back="Volver sin anular"
      problem={
        problem
          ? { title: `No se puede anular la ${noun}.`, text: problem }
          : failed
            ? { title: "No pudimos anularla.", text: "Revisa tu conexión e inténtalo otra vez." }
            : null
      }
      {...props}
    />
  );
}

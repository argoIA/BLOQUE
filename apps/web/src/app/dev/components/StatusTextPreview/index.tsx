import { StatusText } from "@/components/StatusText";
import { State } from "../State";

export function StatusTextPreview() {
  return (
    <>
      <State name="muted">
        <StatusText icon="alert-error" tone="muted">
          Cancelado el 1 ene
        </StatusText>
      </State>
      <State name="success">
        <StatusText icon="dollar" tone="success">
          Pago completo
        </StatusText>
      </State>
      <State name="warning">
        <StatusText icon="dollar" tone="warning">
          Pago parcial
        </StatusText>
      </State>
      <State name="to-send">
        <StatusText icon="status-to-send" tone="to-send">
          Pago sin enviar
        </StatusText>
      </State>
    </>
  );
}

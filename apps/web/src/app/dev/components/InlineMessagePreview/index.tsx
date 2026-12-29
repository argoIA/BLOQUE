import { Button } from "@/components/Button";
import { InlineMessage } from "@/components/InlineMessage";
import { State } from "../State";

export function InlineMessagePreview() {
  return (
    <div className="grid gap-8 sm:grid-cols-2">
      <State name="error · role alert">
        <InlineMessage tone="error" title="No pudimos enviar el código.">
          Revisa tu conexión e inténtalo otra vez.
        </InlineMessage>
      </State>
      <State name="warning">
        <InlineMessage tone="warning" title="Este RIF parece tener un error.">
          El último número no cuadra. Puedes guardarlo igual.
        </InlineMessage>
      </State>
      <State name="info">
        <InlineMessage tone="info" title="Los datos fiscales son opcionales.">
          Puedes completarlos después.
        </InlineMessage>
      </State>
      <State name="success">
        <InlineMessage tone="success" title="Invitación enviada.">
          Luis recibirá un correo para unirse como vendedor.
        </InlineMessage>
      </State>
      <State name="con botón">
        <InlineMessage
          tone="success"
          title="Inventario actualizado."
          action={<Button variant="secondary">Deshacer</Button>}
        >
          Entraron 100 kg de ajo criollo.
        </InlineMessage>
      </State>
      <State name="to-send">
        <InlineMessage tone="to-send" title="2 pedidos por enviar.">
          Se enviarán solos cuando vuelva la conexión.
        </InlineMessage>
      </State>
    </div>
  );
}

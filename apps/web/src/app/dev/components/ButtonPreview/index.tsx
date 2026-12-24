import { Button } from "@/components/Button";
import { State } from "../State";

export function ButtonPreview() {
  return (
    <div className="grid gap-6 sm:grid-cols-3">
      <State name="primary">
        <Button>Enviar código</Button>
      </State>
      <State name="primary · disabled">
        <Button disabled>Enviar código</Button>
      </State>
      <State name="primary · loading">
        <Button loading>Enviando código…</Button>
      </State>
      <State name="secondary">
        <Button variant="secondary" icon="sign-out">Cerrar sesión</Button>
      </State>
      <State name="ghost">
        <Button variant="ghost" icon="arrow-left">
          Cambiar correo
        </Button>
      </State>
      <State name="ghost · disabled">
        <Button variant="ghost" icon="arrow-left" disabled>
          Cambiar correo
        </Button>
      </State>
    </div>
  );
}

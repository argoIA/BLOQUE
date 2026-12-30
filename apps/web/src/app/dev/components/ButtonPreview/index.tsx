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
      <State name="primary · md">
        <Button size="md">Reenviar</Button>
      </State>
      <State name="danger">
        <Button variant="danger">Dar de baja</Button>
      </State>
      <State name="danger · loading">
        <Button variant="danger" loading>
          Guardando…
        </Button>
      </State>
      <State name="secondary">
        <Button variant="secondary">Corregir correo</Button>
      </State>
      <State name="secondary · lg">
        <Button variant="secondary" size="lg" icon="arrow-left">
          Volver
        </Button>
      </State>
      <State name="secondary · disabled">
        <Button variant="secondary" disabled>
          Corregir correo
        </Button>
      </State>
      <State name="menu">
        <Button variant="menu" icon="sign-out">Cerrar sesión</Button>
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
      <State name="con mobileIcon">
        <Button variant="secondary" mobileIcon="gear" aria-label="Gestionar a Luis Pérez">
          Gestionar
        </Button>
      </State>
    </div>
  );
}

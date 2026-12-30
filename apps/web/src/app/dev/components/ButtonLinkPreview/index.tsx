import { ButtonLink } from "@/components/ButtonLink";
import { State } from "../State";

export function ButtonLinkPreview() {
  return (
    <div className="grid gap-6 sm:grid-cols-3">
      <State name="primary">
        <ButtonLink href="/dev">Ir a Bloque</ButtonLink>
      </State>
      <State name="secondary">
        <ButtonLink href="/dev" variant="secondary">
          Seguir como luis@distcaracas.com
        </ButtonLink>
      </State>
      <State name="con icono">
        <ButtonLink href="/dev" icon="plus">
          Cargar inventario
        </ButtonLink>
      </State>
      <State name="md">
        <ButtonLink href="/dev" variant="secondary" size="md">
          Revisar precio
        </ButtonLink>
      </State>
      <State name="sm">
        <ButtonLink href="/dev" variant="secondary" size="sm">
          Ver
        </ButtonLink>
      </State>
      <State name="con mobileIcon">
        <ButtonLink href="/dev" variant="secondary" mobileIcon="eye" aria-label="Ver Ajo criollo">
          Ver
        </ButtonLink>
      </State>
    </div>
  );
}

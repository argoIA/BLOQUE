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
    </div>
  );
}

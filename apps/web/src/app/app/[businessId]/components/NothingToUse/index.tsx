import { ButtonLink } from "@/components/ButtonLink";
import { EmptyState } from "../EmptyState";
import { InnerView } from "../InnerView";

type NothingToUseProps = { title: string; back: string; text: string; load: string };

export function NothingToUse({ title, back, text, load }: NothingToUseProps) {
  return (
    <InnerView title={title} back={back}>
      <EmptyState title="Primero carga tu inventario" text={text}>
        <ButtonLink href={load} icon="plus" className="lg:w-auto lg:px-7">
          Cargar inventario
        </ButtonLink>
      </EmptyState>
    </InnerView>
  );
}

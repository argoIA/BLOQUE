import type { Client } from "@bloque/api/types";
import { ButtonLink } from "@/components/ButtonLink";
import { Summary } from "@/components/Summary";
import { InnerView } from "../../../components/InnerView";
import { Notices } from "../../../components/Notices";
import { SectionTitle } from "../../../components/SectionTitle";
import { termText } from "../../client";

export function ClientBoard({ businessId, client }: { businessId: string; client: Client }) {
  const { id, name, creditDays, sellerName, contactName, phone } = client;
  const home = `/app/${businessId}/clients`;

  return (
    <InnerView title={name} back={home} notices={<Notices businessId={businessId} />}>
      <section className="pb-10 lg:max-w-100 lg:pb-0">
        <SectionTitle>Datos</SectionTitle>
        <div className="mt-4 mb-4 rounded-sm bg-surface-subtle px-4 py-6">
          <Summary
            rows={[
              { name: "Paga", value: termText(creditDays) },
              { name: "Lo atiende", value: sellerName },
              { name: "Contacto", value: contactName ?? "Sin anotar" },
              {
                name: "Teléfono",
                value: phone ? (
                  <a href={`tel:${phone.replace(/[^\d+]/g, "")}`} className="underline underline-offset-4">
                    {phone}
                  </a>
                ) : (
                  "Sin anotar"
                ),
              },
            ]}
          />
        </div>
        <ButtonLink variant="secondary" icon="pencil" href={`${home}/${id}/edit`}>
          Editar datos
        </ButtonLink>
      </section>
    </InnerView>
  );
}

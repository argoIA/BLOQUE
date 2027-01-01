"use client";

import type { Client } from "@bloque/api/types";
import { ButtonLink } from "@/components/ButtonLink";
import { Summary } from "@/components/Summary";
import { Tiles } from "@/components/Tiles";
import { money } from "@/lib/amounts";
import { BottomBar } from "../../../components/BottomBar";
import { InnerView } from "../../../components/InnerView";
import { LastSeen } from "../../../components/LastSeen";
import { Notices } from "../../../components/Notices";
import { Outbox } from "../../../components/Outbox";
import { SectionTitle } from "../../../components/SectionTitle";
import { countText, type OrdersData, sortOrders } from "../../../orders/order";
import { termText } from "../../client";
import { ClientOrders } from "../ClientOrders";

type ClientBoardProps = { businessId: string; client: Client; data: OrdersData; today: string };

export function ClientBoard({ businessId, client, data: { orders, at }, today }: ClientBoardProps) {
  const { id, name, creditDays, sellerName, contactName, phone, owed, overdue, overdueCount } = client;
  const base = `/app/${businessId}`;
  const home = `${base}/clients`;
  const mine = sortOrders(
    orders.filter(({ clientId }) => clientId === id),
    today,
  );
  const order = (
    <ButtonLink href={`${base}/orders/new?client=${id}&from=client`} icon="plus" className="lg:w-auto lg:px-7">
      Nuevo pedido
    </ButtonLink>
  );

  return (
    <InnerView
      title={name}
      back={home}
      action={order}
      notices={
        <>
          <LastSeen at={at} />
          <Notices businessId={businessId} />
          <Outbox />
        </>
      }
    >
      <div className="flex flex-col gap-10 pb-10 lg:flex-row lg:flex-wrap lg:items-start lg:gap-x-8">
        <div className="flex min-w-0 flex-col gap-10 lg:flex-[999_1_34rem]">
          <Tiles
            tiles={[
              { name: "Debe", value: Number(owed) > 0 ? money(Number(owed)) : "$0" },
              ...(overdueCount > 0
                ? [
                    {
                      name: "Vencido",
                      value: money(Number(overdue)),
                      tone: "warning" as const,
                      details: [countText(overdueCount, "pedido")],
                    },
                  ]
                : []),
            ]}
          />
          <section>
            <SectionTitle>Pedidos</SectionTitle>
            <div className="mt-4">
              <ClientOrders base={base} orders={mine} today={today} />
            </div>
          </section>
        </div>
        <section className="min-w-0 lg:flex-[1_1_16rem]">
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
                    <a href={`tel:${phone.replace(/[^\d+]/g, "")}`} className="inline-flex min-h-6 items-center underline underline-offset-4">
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
      </div>
      <BottomBar>{order}</BottomBar>
    </InnerView>
  );
}

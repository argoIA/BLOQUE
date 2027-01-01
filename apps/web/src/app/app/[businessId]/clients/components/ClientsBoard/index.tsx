"use client";

import { ButtonLink } from "@/components/ButtonLink";
import { EmptyState } from "../../../components/EmptyState";
import { LastSeen } from "../../../components/LastSeen";
import { Notices } from "../../../components/Notices";
import { Outbox } from "../../../components/Outbox";
import { PageTitle } from "../../../components/PageTitle";
import { SearchField } from "../../../components/SearchField";
import { useSearch } from "../../../components/SearchField/useSearch";
import { useViewer } from "../../../useViewer";
import type { ClientsData } from "../../client";
import { ClientTable } from "../ClientTable";

type ClientsBoardProps = { businessId: string; data: ClientsData };

export function ClientsBoard({ businessId, data: { clients, at } }: ClientsBoardProps) {
  const { role } = useViewer();
  const { found, ...search } = useSearch(clients);
  const home = `/app/${businessId}/clients`;
  const isEmpty = clients.length === 0;
  const create = (
    <ButtonLink href={`${home}/new`} icon="plus" className="lg:w-auto lg:px-7">
      Nuevo cliente
    </ButtonLink>
  );

  return (
    <>
      <div className="flex flex-wrap items-center justify-between gap-4">
        <PageTitle>Clientes</PageTitle>
        {!isEmpty && <div className="hidden lg:block">{create}</div>}
      </div>
      <LastSeen at={at} />
      <Notices businessId={businessId} />
      <Outbox />
      {isEmpty ? (
        <EmptyState
          title="Todavía no tienes clientes"
          text="Crea el primero con su nombre. Lo demás lo completas cuando quieras."
        >
          {create}
        </EmptyState>
      ) : (
        <>
          <div className="mt-6 lg:hidden">{create}</div>
          <div className="mt-8 lg:mt-10">
            <SearchField {...search} label="Buscar cliente" none="No hay ningún cliente con ese nombre." />
            {found.length > 0 && <ClientTable home={home} clients={found} isOwner={role === "owner"} />}
          </div>
        </>
      )}
    </>
  );
}

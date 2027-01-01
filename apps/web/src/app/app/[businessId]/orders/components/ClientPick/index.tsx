import type { Client } from "@bloque/api/types";
import Link from "next/link";
import { ButtonLink } from "@/components/ButtonLink";
import { Icon } from "@/components/Icon";
import { rowTitle } from "@/components/Table/cell";
import { onDay } from "@/lib/days";
import { InnerView } from "../../../components/InnerView";
import { LastSeen } from "../../../components/LastSeen";
import { SearchField } from "../../../components/SearchField";
import { useSearch } from "../../../components/SearchField/useSearch";

type ClientPickProps = { businessId: string; clients: Client[]; at: number; today: string };

export function ClientPick({ businessId, clients, at, today }: ClientPickProps) {
  const base = `/app/${businessId}`;
  const { found, ...search } = useSearch(clients);

  return (
    <InnerView title="¿Para quién es?" back={`${base}/orders`} notices={<LastSeen at={at} />}>
      <div className="flex flex-col pb-10 lg:max-w-120">
        <SearchField {...search} label="Buscar cliente" none="No hay ningún cliente con ese nombre." />
        {clients.length === 0 && (
          <p className="mb-6 text-base/6 text-content-muted">Crea primero el cliente y vuelve a hacer el pedido.</p>
        )}
        <ul className="flex flex-col gap-4 not-empty:mb-4">
          {found.map(({ id, name, lastOrder }) => (
            <li key={id}>
              <Link
                href={`${base}/orders/new?client=${id}`}
                className="flex items-center gap-4 rounded-sm border border-line-strong px-4 py-5 hover:bg-surface-muted active:bg-line"
              >
                <span className="min-w-0 flex-1 wrap-anywhere">
                  <span className={rowTitle}>{name}</span>
                  <span className="mt-1 block text-base/6 text-content-muted">
                    {lastOrder ? `Último pedido: ${onDay(lastOrder.createdOn, today)}` : "Todavía no tiene pedidos"}
                  </span>
                </span>
                <Icon name="arrow-right" className="shrink-0" />
              </Link>
            </li>
          ))}
        </ul>
        <ButtonLink variant="secondary" icon="plus" href={`${base}/clients/new`}>
          Nuevo cliente
        </ButtonLink>
      </div>
    </InnerView>
  );
}

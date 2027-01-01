import { venezuelaDay } from "@/lib/days";
import { ButtonLink } from "@/components/ButtonLink";
import { ClientBoard } from "../../clients/components/ClientBoard";
import { ClientsBoard } from "../../clients/components/ClientsBoard";
import { NewClient } from "../../clients/components/NewClient";
import { InventoryBoard } from "../../inventory/components/InventoryBoard";
import { LoadBoard } from "../../inventory/components/LoadBoard";
import { NewStockOut } from "../../inventory/components/NewStockOut";
import { useLastPage } from "../../lastPages";
import { useOutbox } from "../../outbox/useOutbox";
import { NewProduct } from "../../products/components/NewProduct";
import { ProductsBoard } from "../../products/components/ProductsBoard";
import { useViewer } from "../../useViewer";
import { EmptyState } from "../EmptyState";
import { HomeBoard } from "../HomeBoard";
import { MoreMenu } from "../MoreMenu";
import { Outbox } from "../Outbox";
import { PageTitle } from "../PageTitle";
import { SellerHome } from "../SellerHome";

export function OfflinePage({ place }: { place: string }) {
  const { businessId, seen, isOffline } = useOutbox();
  const { stock, suppliers, products, clients, productsAt = 0, view = "cards" } = seen;
  const home = useLastPage("home");
  const { role } = useViewer();
  const today = venezuelaDay(new Date());

  if (place === "" && role === "seller") return <SellerHome />;
  if (place === "" && home && stock && products) return <HomeBoard {...home} stock={stock} products={products} />;
  if (stock && suppliers) {
    if (place === "inventory") return <InventoryBoard {...{ businessId, stock, suppliers }} />;
    if (place === "inventory/new") return <LoadBoard {...{ stock, suppliers, today }} />;
  }
  if (stock && place === "inventory/out") return <NewStockOut stock={stock} today={today} />;
  if (stock && place === "products/new") return <NewProduct stock={stock} />;
  if (stock && products && place === "products") {
    return <ProductsBoard {...{ businessId, products, stock }} at={productsAt} initialView={view} />;
  }

  if (place === "more") return <MoreMenu businessId={businessId} />;
  if (clients && place === "clients") return <ClientsBoard businessId={businessId} data={clients} />;
  if (clients && place === "clients/new") return <NewClient data={clients} />;
  const client = clients?.clients.find(({ id }) => place === `clients/${id}`);
  if (client) return <ClientBoard businessId={businessId} client={client} />;

  if (!isOffline) {
    return (
      <>
        <PageTitle>Abriendo…</PageTitle>
        <Outbox />
      </>
    );
  }

  return (
    <>
      <PageTitle>Sin conexión</PageTitle>
      <Outbox />
      <EmptyState title="Esto necesita conexión" text="Se abre solo cuando vuelva.">
        {stock && suppliers && (
          <ButtonLink href={`/app/${businessId}/inventory`} className="lg:w-auto lg:px-7">
            Ir a Inventario
          </ButtonLink>
        )}
      </EmptyState>
    </>
  );
}

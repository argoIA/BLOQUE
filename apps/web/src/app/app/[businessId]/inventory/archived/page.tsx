import type { Metadata } from "next";
import { redirect } from "next/navigation";
import { RetiredList } from "../../components/RetiredList";
import { readOwner } from "../../readOwner";
import { changeMaterialStatus } from "../materialActions";
import { readMaterials } from "../readInventory";

export const metadata: Metadata = { title: "Insumos que ya no usas · Bloque" };

export default async function ArchivedPage({ params }: PageProps<"/app/[businessId]/inventory/archived">) {
  const { businessId, home } = await readOwner(params, "inventory");
  const items = (await readMaterials(businessId)).filter(({ status }) => status === "archived");
  if (items.length === 0) redirect(home);

  return (
    <RetiredList
      businessId={businessId}
      home={home}
      title="Insumos que ya no usas"
      kind="material-status"
      words={{
        search: "Buscar insumo",
        none: "No hay ningún insumo con ese nombre.",
        blocked: "Revisa tus insumos e inténtalo otra vez.",
      }}
      items={items.map(({ id, name, version }) => ({ id, name, version }))}
      restore={changeMaterialStatus}
    />
  );
}

import type { Metadata } from "next";
import { Remember } from "../../components/Remember";
import { NewClient } from "../components/NewClient";
import { readClients } from "../readClients";

export const metadata: Metadata = { title: "Nuevo cliente · Bloque" };

export default async function NewClientPage({ params }: PageProps<"/app/[businessId]/clients/new">) {
  const clients = await readClients((await params).businessId);

  return (
    <>
      <Remember clients={clients} />
      <NewClient data={clients} />
    </>
  );
}

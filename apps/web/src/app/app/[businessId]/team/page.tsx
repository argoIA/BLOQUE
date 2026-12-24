import type { Metadata } from "next";
import { PageTitle } from "../components/PageTitle";
import { readMembership } from "../membership";

export const metadata: Metadata = { title: "Equipo · Bloque" };

export default async function TeamPage({ params }: PageProps<"/app/[businessId]/team">) {
  const { business } = await readMembership((await params).businessId);

  return (
    <>
      <PageTitle>Equipo</PageTitle>
      <p className="mt-2 text-lg/[26px] wrap-anywhere text-content-muted">
        Aquí vas a ver a las personas de {business.name}.
      </p>
    </>
  );
}

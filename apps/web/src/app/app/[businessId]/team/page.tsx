import type { Metadata } from "next";
import { readMembership } from "../membership";

export const metadata: Metadata = { title: "Equipo · Bloque" };

export default async function TeamPage({ params }: PageProps<"/app/[businessId]/team">) {
  const { business } = await readMembership((await params).businessId);

  return (
    <>
      <h1 className="font-display text-3xl/9 font-semibold tracking-[-0.012em] wrap-anywhere [font-stretch:106%] lg:text-4xl/[2.625rem]">
        Equipo
      </h1>
      <p className="mt-2 text-lg/[26px] wrap-anywhere text-content-muted">
        Aquí vas a ver a las personas de {business.name}.
      </p>
    </>
  );
}

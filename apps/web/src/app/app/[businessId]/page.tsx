import type { Metadata } from "next";
import { shortName } from "@/lib/shortName";
import { PageTitle } from "./components/PageTitle";
import { readMembership } from "./membership";

export const metadata: Metadata = { title: "Inicio · Bloque" };

export default async function HomePage({ params }: PageProps<"/app/[businessId]">) {
  const { profile } = await readMembership((await params).businessId);

  return (
    <PageTitle>
      Hola, {shortName(profile.firstName, profile.lastName)}
    </PageTitle>
  );
}

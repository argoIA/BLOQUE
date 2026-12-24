import type { Metadata } from "next";
import { readMembership } from "./membership";

export const metadata: Metadata = { title: "Inicio · Bloque" };

export default async function HomePage({ params }: PageProps<"/app/[businessId]">) {
  const { profile } = await readMembership((await params).businessId);

  return (
    <h1 className="font-display text-3xl/9 font-semibold tracking-[-0.012em] wrap-anywhere [font-stretch:106%] lg:text-4xl/[2.625rem]">
      Hola, {profile.firstName} {profile.lastName}
    </h1>
  );
}

import Link from "next/link";
import { notFound } from "next/navigation";
import { previews, type PreviewName } from "./previews";

const names = Object.keys(previews) as PreviewName[];

export default async function DevPage({
  searchParams,
}: {
  searchParams: Promise<{ [key: string]: string | string[] | undefined }>;
}) {
  if (process.env.NODE_ENV === "production") notFound();

  const { c } = await searchParams;
  const selected = names.find((name) => name === c) ?? "Button";
  const Preview = previews[selected];

  return (
    <main className="mx-auto flex max-w-5xl flex-col gap-8 px-6 py-12">
      <h1 className="font-display text-4xl font-semibold">Componentes</h1>
      <nav aria-label="Componentes" className="flex flex-wrap gap-2">
        {names.map((name) => (
          <Link
            key={name}
            href={{ query: { c: name } }}
            aria-current={name === selected ? "page" : undefined}
            className="rounded-sm border border-line px-3 py-1.5 text-sm font-medium aria-[current=page]:border-action aria-[current=page]:bg-action aria-[current=page]:text-on-action"
          >
            {name}
          </Link>
        ))}
      </nav>
      <Preview />
    </main>
  );
}

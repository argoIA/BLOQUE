import Image from "next/image";

export default function HomePage() {
  return (
    <main className="p-8">
      <h1>
        <Image src="/brand/logo.svg" alt="Bloque" width={200} height={38} loading="eager" />
      </h1>
    </main>
  );
}

"use client";

import { PageError } from "@/components/PageError";

export default function AppError({ retry }: { retry: () => void }) {
  return (
    <main className="px-6 py-20">
      <PageError retry={retry} />
    </main>
  );
}

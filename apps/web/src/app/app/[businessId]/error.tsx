"use client";

import { PageError } from "@/components/PageError";

export default function BusinessError({ retry }: { retry: () => void }) {
  return <PageError retry={retry} />;
}

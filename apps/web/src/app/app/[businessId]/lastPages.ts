import { usePathname } from "next/navigation";
import { useEffect, useState } from "react";
import { useOutbox } from "./outbox/useOutbox";

const pages = new Map<string, unknown>();

export function useLastPage<Props>() {
  const { userId } = useOutbox();
  return pages.get(`${userId}:${usePathname()}`) as Props | undefined;
}

export function useKeepPage(page: unknown) {
  const { userId } = useOutbox();
  const pathname = usePathname();
  const [key] = useState(`${userId}:${pathname}`);

  useEffect(() => {
    if (page !== undefined) pages.set(key, page);
  }, [key, page]);
}

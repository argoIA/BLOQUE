"use client";

import { useEffect } from "react";
import { useKeepPage } from "../../lastPages";
import { type Seen, useOutbox } from "../../outbox/useOutbox";

export function Remember({ page, ...seen }: Omit<Seen, "productsAt"> & { page?: unknown }) {
  useKeepPage(page);
  const { remember } = useOutbox();
  const { stock, suppliers, products, view } = seen;

  useEffect(() => {
    remember({
      ...(stock && { stock }),
      ...(suppliers && { suppliers }),
      ...(products && { products, productsAt: stock?.at }),
      ...(view && { view }),
    });
  }, [remember, stock, suppliers, products, view]);

  return null;
}

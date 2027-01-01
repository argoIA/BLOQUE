"use client";

import { useEffect } from "react";
import { type LastPage, useKeepPage } from "../../lastPages";
import { type Seen, useOutbox } from "../../outbox/useOutbox";

export function Remember({ last, ...seen }: Omit<Seen, "productsAt"> & { last?: LastPage }) {
  useKeepPage(last);
  const { remember } = useOutbox();
  const { stock, suppliers, products, clients, orders, sale, payments, view } = seen;

  useEffect(() => {
    remember({
      ...(stock && { stock }),
      ...(suppliers && { suppliers }),
      ...(products && { products, productsAt: stock?.at }),
      ...(clients && { clients }),
      ...(orders && { orders }),
      ...(sale && { sale }),
      ...(payments && { payments }),
      ...(view && { view }),
    });
  }, [remember, stock, suppliers, products, clients, orders, sale, payments, view]);

  return null;
}

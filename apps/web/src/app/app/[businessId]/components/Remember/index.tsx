"use client";

import { useEffect } from "react";
import { type Seen, useOutbox } from "../../outbox/useOutbox";

export function Remember(seen: Seen) {
  const { remember } = useOutbox();
  const { materials, suppliers, products, view } = seen;

  useEffect(() => {
    remember({
      ...(materials && { materials }),
      ...(suppliers && { suppliers }),
      ...(products && { products }),
      ...(view && { view }),
    });
  }, [remember, materials, suppliers, products, view]);

  return null;
}

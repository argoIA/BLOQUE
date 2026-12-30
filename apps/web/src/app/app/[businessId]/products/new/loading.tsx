"use client";

import { Loading } from "@/components/Loading";
import { useOutbox } from "../../outbox/useOutbox";
import { sampleStock } from "../../samples";
import { NewProduct } from "../components/NewProduct";

export default function NewProductLoading() {
  const { stock = sampleStock } = useOutbox().seen;

  return (
    <Loading>
      <NewProduct stock={stock} />
    </Loading>
  );
}

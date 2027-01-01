"use client";

import { Loading } from "@/components/Loading";
import { useOutbox } from "../../outbox/useOutbox";
import { sampleClients } from "../../samples";
import { NewClient } from "../components/NewClient";

export default function NewClientLoading() {
  const { clients = sampleClients } = useOutbox().seen;

  return (
    <Loading>
      <NewClient data={clients} />
    </Loading>
  );
}

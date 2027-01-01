"use client";

import { Loading } from "@/components/Loading";
import { useInBrowser } from "@/lib/useInBrowser";
import { useFix } from "../../../outbox/useFix";
import { useOutbox } from "../../../outbox/useOutbox";
import type { ClientsData } from "../../client";
import { ClientForm } from "../ClientForm";

export function NewClient({ data }: { data: ClientsData }) {
  const { businessId, userId, items } = useOutbox();
  const { fix } = useFix("client");
  const isInBrowser = useInBrowser();

  const form = (
    <ClientForm
      key={String(isInBrowser)}
      businessId={businessId}
      data={data}
      client={null}
      fix={fix ?? undefined}
      draftKey={isInBrowser && !fix ? `client:${userId}:${businessId}` : undefined}
    />
  );

  return items ? form : <Loading>{form}</Loading>;
}

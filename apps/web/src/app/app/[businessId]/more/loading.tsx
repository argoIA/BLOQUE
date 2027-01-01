"use client";

import { Loading } from "@/components/Loading";
import { MoreMenu } from "../components/MoreMenu";
import { useOutbox } from "../outbox/useOutbox";

export default function MoreLoading() {
  const { businessId } = useOutbox();

  return (
    <Loading>
      <MoreMenu businessId={businessId} />
    </Loading>
  );
}

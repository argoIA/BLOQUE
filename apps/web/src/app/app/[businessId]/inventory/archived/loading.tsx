"use client";

import { Loading } from "@/components/Loading";
import { RetiredList } from "../../components/RetiredList";
import { useOutbox } from "../../outbox/useOutbox";
import { sampleRetired } from "../../samples";
import { changeMaterialStatus } from "../materialActions";
import { retiredWords } from "../retiredWords";

export default function ArchivedLoading() {
  const { businessId, seen } = useOutbox();
  const items = seen.stock?.materials.filter(({ status }) => status === "archived");

  return (
    <Loading>
      <RetiredList
        {...retiredWords}
        businessId={businessId}
        home={`/app/${businessId}/inventory`}
        items={items?.length ? items : sampleRetired}
        restore={changeMaterialStatus}
      />
    </Loading>
  );
}

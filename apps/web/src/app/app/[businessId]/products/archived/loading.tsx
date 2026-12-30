"use client";

import { Loading } from "@/components/Loading";
import { RetiredList } from "../../components/RetiredList";
import { useOutbox } from "../../outbox/useOutbox";
import { sampleRetired } from "../../samples";
import { changeProductStatus } from "../productActions";
import { retiredWords } from "../retiredWords";

export default function ArchivedLoading() {
  const { businessId, seen } = useOutbox();
  const items = seen.products?.filter(({ status }) => status === "archived");

  return (
    <Loading>
      <RetiredList
        {...retiredWords}
        businessId={businessId}
        home={`/app/${businessId}/products`}
        items={items?.length ? items : sampleRetired}
        restore={changeProductStatus}
      />
    </Loading>
  );
}

"use client";

import type { ComponentProps } from "react";
import { Loading } from "@/components/Loading";
import { HomeBoard } from "./components/HomeBoard";
import { SellerHome } from "./components/SellerHome";
import { useLastPage } from "./lastPages";
import { useOutbox } from "./outbox/useOutbox";
import { sampleHome } from "./samples";
import { useViewer } from "./useViewer";

export default function HomeLoading() {
  const { seen } = useOutbox();
  const { firstName, role } = useViewer();
  const last = useLastPage<ComponentProps<typeof HomeBoard>>();

  if (role === "seller") return <SellerHome />;
  return (
    <Loading>
      <HomeBoard {...(last ?? { ...sampleHome, firstName })} stock={seen.stock ?? sampleHome.stock} />
    </Loading>
  );
}

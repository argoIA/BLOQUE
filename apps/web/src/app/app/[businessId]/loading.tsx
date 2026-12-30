"use client";

import type { ComponentProps } from "react";
import { Loading } from "@/components/Loading";
import { HomeBoard } from "./components/HomeBoard";
import { homeForSeller } from "./home";
import { useLastPage } from "./lastPages";
import { useOutbox } from "./outbox/useOutbox";
import { sampleHome } from "./samples";
import { useViewer } from "./useViewer";

export default function HomeLoading() {
  const { businessId } = useOutbox();
  const { firstName, businessName, role } = useViewer();
  const last = useLastPage<ComponentProps<typeof HomeBoard>>();
  const shared = { businessId, firstName };

  if (role === "seller") return <HomeBoard {...shared} home={homeForSeller(businessName)} />;
  return (
    <Loading>
      <HomeBoard {...shared} home={last?.home ?? sampleHome} />
    </Loading>
  );
}

"use client";

import type { ComponentProps } from "react";
import { Loading } from "@/components/Loading";
import { useLastPage } from "../lastPages";
import { useOutbox } from "../outbox/useOutbox";
import { sampleTeam } from "../samples";
import { useViewer } from "../useViewer";
import { TeamBoard } from "./components/TeamBoard";

export default function TeamLoading() {
  const { businessId } = useOutbox();
  const { businessName, role } = useViewer();
  const last = useLastPage<ComponentProps<typeof TeamBoard>>();

  return (
    <Loading>
      <TeamBoard {...(last ?? { business: { id: businessId, name: businessName }, ...sampleTeam(role) })} />
    </Loading>
  );
}

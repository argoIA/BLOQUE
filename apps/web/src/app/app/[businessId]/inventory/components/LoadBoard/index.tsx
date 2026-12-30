"use client";

import type { Material, Supplier } from "@bloque/api/types";
import { useInBrowser } from "@/lib/useInBrowser";
import { InnerLoading } from "../../../components/InnerLoading";
import { LoadFlow } from "../LoadFlow";

export type LoadBoardProps = {
  businessId: string;
  draftKey: string;
  materials: Material[];
  suppliers: Supplier[];
  today: string;
};

export function LoadBoard(props: LoadBoardProps) {
  return useInBrowser() ? <LoadFlow {...props} /> : <InnerLoading />;
}

"use client";

import type { Material, Supplier } from "@bloque/api/types";
import { useSyncExternalStore } from "react";
import { InnerLoading } from "../../../components/InnerLoading";
import { LoadFlow } from "../LoadFlow";

export type LoadBoardProps = {
  businessId: string;
  draftKey: string;
  materials: Material[];
  suppliers: Supplier[];
  today: string;
};

const neverChanges = () => () => {};

export function LoadBoard(props: LoadBoardProps) {
  const inBrowser = useSyncExternalStore(neverChanges, () => true, () => false);
  return inBrowser ? <LoadFlow {...props} /> : <InnerLoading />;
}

"use client";

import { useInBrowser } from "@/lib/useInBrowser";
import { InnerLoading } from "../../../components/InnerLoading";
import { PurchaseForm, type PurchaseFormProps } from "../PurchaseForm";

export function PurchaseFix(props: PurchaseFormProps) {
  return useInBrowser() ? <PurchaseForm {...props} /> : <InnerLoading />;
}

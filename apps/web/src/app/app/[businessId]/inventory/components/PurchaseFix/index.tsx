"use client";

import { Loading } from "@/components/Loading";
import { useInBrowser } from "@/lib/useInBrowser";
import { PurchaseForm, type PurchaseFormProps } from "../PurchaseForm";

export function PurchaseFix(props: PurchaseFormProps) {
  const form = <PurchaseForm {...props} />;
  return useInBrowser() ? form : <Loading>{form}</Loading>;
}

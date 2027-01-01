import type { Payment } from "@bloque/api/types";
import { cache } from "react";
import { businessApi, readBody } from "../businessApi";
import type { PaymentsData } from "./payment";

export const readPayments = cache(async (businessId: string): Promise<PaymentsData> => {
  const { api, param } = await businessApi(businessId);
  const at = Date.now();
  const response = await api.payments.$get({ param });
  return { at, payments: (await readBody<{ payments: Payment[] }>(response, "payments")).payments };
});

import type { Metadata } from "next";
import { notFound, redirect } from "next/navigation";
import { venezuelaDay } from "@/lib/days";
import { readMembership } from "../../../membership";
import { VoidPayment } from "../../components/VoidPayment";
import { readPayments } from "../../readPayments";

export const metadata: Metadata = { title: "Anular pago · Bloque" };

export default async function VoidPaymentPage({ params }: PageProps<"/app/[businessId]/payments/[paymentId]/cancel">) {
  const { businessId, paymentId } = await params;
  const [{ business }, { payments }] = await Promise.all([readMembership(businessId), readPayments(businessId)]);
  const payment = payments.find(({ id }) => id === paymentId);
  if (!payment) notFound();
  if (payment.status !== "active" || business.role !== "owner") redirect(`/app/${businessId}/payments/${paymentId}`);

  return <VoidPayment businessId={businessId} payment={payment} today={venezuelaDay(new Date())} />;
}

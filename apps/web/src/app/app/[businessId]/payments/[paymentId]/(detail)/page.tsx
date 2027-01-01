import type { Metadata } from "next";
import { notFound } from "next/navigation";
import { venezuelaDay } from "@/lib/days";
import { Remember } from "../../../components/Remember";
import { PaymentBoard } from "../../components/PaymentBoard";
import { readPayments } from "../../readPayments";

export const metadata: Metadata = { title: "Pago · Bloque" };

export default async function PaymentPage({ params }: PageProps<"/app/[businessId]/payments/[paymentId]">) {
  const { businessId, paymentId } = await params;
  const payments = await readPayments(businessId);
  const payment = payments.payments.find(({ id }) => id === paymentId);
  if (!payment) notFound();

  return (
    <>
      <Remember payments={payments} />
      <PaymentBoard businessId={businessId} payment={payment} today={venezuelaDay(new Date())} />
    </>
  );
}

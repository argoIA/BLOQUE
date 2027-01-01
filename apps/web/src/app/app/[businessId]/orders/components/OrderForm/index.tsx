"use client";

import type { Client, Order } from "@bloque/api/types";
import { type ReactNode, useState } from "react";
import { Button } from "@/components/Button";
import { StatusText } from "@/components/StatusText";
import { Summary } from "@/components/Summary";
import { money } from "@/lib/amounts";
import { FormWithPanel } from "../../../components/FormWithPanel";
import { InnerView } from "../../../components/InnerView";
import { SectionTitle } from "../../../components/SectionTitle";
import { useErrors } from "../../../inventory/useErrors";
import { useKeptDraft } from "../../../useKeptDraft";
import { checkOrder, onlySold, type OrderDraft, parseOrder, rowsOf, type Sellable, sumRows } from "../../orderDraft";
import { useOrderSave } from "../../useOrderSave";
import { useReview } from "../../useReview";
import { OrderLinesField } from "../OrderLinesField";
import { OrderReview } from "../OrderReview";

type OrderFormProps = {
  businessId: string;
  client: Client;
  products: Sellable[];
  start: OrderDraft;
  back: string;
  order?: Order;
  fix?: { id: string; draft: OrderDraft };
  draftKey?: string;
  notices?: ReactNode;
};

const notSaved = "No pudimos guardarlo. Tu pedido sigue aquí. Inténtalo otra vez.";

export function OrderForm({
  businessId,
  client,
  products: sold,
  start,
  back,
  order,
  fix,
  draftKey,
  notices,
}: OrderFormProps) {
  const [prices, setPrices] = useState<Record<string, string>>({});
  const products = sold.map((product) => ({ ...product, price: prices[product.id] ?? product.price }));
  const first = onlySold(start, products);
  const hasChanged = (draft: OrderDraft) => JSON.stringify(onlySold(draft, products)) !== JSON.stringify(first);
  const { draft, setDraft, restart, finish } = useKeptDraft<OrderDraft>({
    draftKey,
    start: () => fix?.draft ?? first,
    parse: parseOrder,
    isStarted: hasChanged,
  });
  const { errors, problem, show, clear, clearAll } = useErrors();
  const rows = rowsOf(draft, products);
  const isChanged = hasChanged(draft);
  const steps = useReview(!order, rows.length > 0 && Object.keys(errors).length === 0);
  const saving = useOrderSave({
    businessId,
    client,
    order,
    fixing: fix?.id,
    onCreated: finish,
    onProblem(found, reason) {
      if (Object.keys(found).length > 0) steps.edit();
      show(found, reason);
    },
    onPrices: (changed) =>
      setPrices((current) => ({ ...current, ...Object.fromEntries(changed.map(({ id, price }) => [id, price])) })),
  });
  const title = order ? "Corregir pedido" : "Nuevo pedido";
  const isLate = Number(client.overdue) > 0;

  function review() {
    if (rows.length === 0) return show({}, "Agrega al menos un producto.");
    const found = checkOrder(rows);
    if (Object.keys(found).length > 0) return show(found);
    clearAll();
    steps.review();
  }

  if (steps.isReview) {
    return (
      <OrderReview
        client={client}
        rows={rows}
        title={order ? "Revisa los cambios" : "Revisa el pedido"}
        confirm={order ? "Guardar cambios" : "Confirmar pedido"}
        problem={problem ?? (saving.hasFailed ? notSaved : null)}
        isSaving={saving.isSaving}
        guard={order && isChanged ? back : undefined}
        onConfirm={() => saving.save(draft, rows)}
        onBack={steps.edit}
      />
    );
  }

  const intro = order
    ? { title: "Productos", text: "Los que ya estaban conservan su precio." }
    : isChanged || fix
      ? { title: "Lo que llevas", text: "Se guarda aunque salgas de esta página." }
      : first.lines.length > 0
        ? { title: "Igual que el último pedido", text: "Cambia solo lo distinto." }
        : {
            title: "Productos",
            text: products.length > 0 ? "Agrega lo que lleva." : "Crea primero un producto para venderlo.",
          };

  return (
    <InnerView
      title={title}
      subtitle={client.name}
      back={back}
      isDirty={order !== undefined && isChanged}
      notices={
        <>
          {isLate && (
            <div className="mt-3">
              <StatusText icon="alert-warning" tone="warning">
                Tiene {money(Number(client.overdue))} vencidos
              </StatusText>
            </div>
          )}
          {notices}
        </>
      }
    >
      <FormWithPanel
        onSubmit={review}
        problem={problem}
        buttons={<Button type="submit">Revisar pedido</Button>}
        summary={
          <Summary
            rows={[
              { name: "Debe hoy", value: money(Number(client.owed)) },
              { name: "Este pedido", value: money(sumRows(rows)) },
            ]}
          />
        }
      >
        <div>
          <SectionTitle>{intro.title}</SectionTitle>
          <p className="mt-2 mb-4 text-base/6 text-content-muted">{intro.text}</p>
          {isChanged && !fix && (
            <div className="mb-4">
              <Button
                variant="secondary"
                className="w-full"
                onClick={() => {
                  clearAll();
                  restart();
                }}
              >
                Descartar cambios
              </Button>
            </div>
          )}
          <OrderLinesField
            rows={rows}
            products={products}
            errors={errors}
            onChange={(lines, ...cleared) => {
              clear(...cleared);
              setDraft({ lines });
            }}
          />
        </div>
      </FormWithPanel>
    </InnerView>
  );
}

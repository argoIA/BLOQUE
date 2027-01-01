"use client";

import type { Material, Product } from "@bloque/api/types";
import { useRef, useState } from "react";
import { Button } from "@/components/Button";
import { DecimalField } from "@/components/DecimalField";
import { InlineMessage } from "@/components/InlineMessage";
import { Summary } from "@/components/Summary";
import { TextField } from "@/components/TextField";
import { money, positiveNumber, typedMoney } from "@/lib/amounts";
import { ConfirmDialog } from "../../../components/ConfirmDialog";
import { FormWithPanel } from "../../../components/FormWithPanel";
import { InnerView } from "../../../components/InnerView";
import type { Stocked } from "../../../outbox/projected";
import { LineNote } from "../../../inventory/components/LineNote";
import { useErrors } from "../../../inventory/useErrors";
import { checkProduct, costLines, draftOf, emptyProduct, hasChanged, isProductStarted, parseProduct, priceToKeepGain, type ProductDraft, totalCost } from "../../product";
import { useKeptDraft } from "../../../useKeptDraft";
import { useProductSave } from "../../useProductSave";
import { CostLines } from "../CostLines";
import { Gain } from "../Gain";
import { PriceAdvice } from "../PriceAdvice";
import { UseFields } from "../UseFields";

type ProductFormProps = {
  businessId: string;
  home: string;
  materials: (Material & Partial<Pick<Stocked, "isCostLate">>)[];
  product: Product | null;
  previousCost: number | null;
  fix?: { id: string; draft: ProductDraft };
  draftKey?: string;
};

const notSaved = "No pudimos guardarlo. Lo que escribiste sigue aquí. Inténtalo otra vez.";

export function ProductForm({ businessId, home, materials, product, previousCost, fix, draftKey }: ProductFormProps) {
  const { draft, setDraft, isRestored, restart, finish } = useKeptDraft<ProductDraft>({
    draftKey,
    start: () => fix?.draft ?? (product ? draftOf(product) : emptyProduct(materials)),
    parse: parseProduct,
    isStarted: isProductStarted,
  });
  const [isAsking, setIsAsking] = useState(false);
  const priceBox = useRef<HTMLDivElement>(null);
  const { errors, problem, show, clear, clearAll } = useErrors();
  const saving = useProductSave({ businessId, home, product, fixing: fix?.id, onCreated: finish, onProblem: show });
  const lines = costLines(draft.uses, materials);
  const cost = totalCost(lines);
  const isCostLate = materials.some((one) => one.isCostLate && draft.uses.some((use) => use.materialId === one.id));
  const price = positiveNumber(draft.price);
  const gain = cost === null || Number.isNaN(price) ? null : price - cost;
  const isLoss = gain !== null && gain <= -0.005;
  const advice =
    product && previousCost !== null && cost !== null
      ? priceToKeepGain(product.price, previousCost, cost, draft.price)
      : null;

  function change(next: Partial<ProductDraft>, ...cleared: string[]) {
    clear(...cleared);
    setDraft((current) => ({ ...current, ...next }));
  }

  function submit() {
    const found = checkProduct(draft, materials);
    if (Object.keys(found).length > 0) return show(found);
    saving.save(draft);
  }

  const summary = (
    <>
      <CostLines lines={lines} />
      <Summary
        rows={[
          { name: "Te cuesta en total", value: cost === null ? "—" : money(cost) },
          { name: isLoss ? "Pierdes en cada uno" : "Ganas, antes de gastos", value: <Gain gain={gain} /> },
        ]}
      />
      {isCostLate && (
        <p className="mt-5 text-sm/5 text-content-muted">El costo no cuenta las cargas por enviar.</p>
      )}
      {isLoss && (
        <div className="mt-4">
          <InlineMessage tone="warning" title="Lo vendes por menos de lo que te cuesta.">
            Puedes guardarlo igual.
          </InlineMessage>
        </div>
      )}
    </>
  );

  return (
    <InnerView
      title={product ? "Editar producto" : "Nuevo producto"}
      back={home}
      isDirty={product !== null && hasChanged(draft, product)}
      notices={
        isRestored && (
          <LineNote
            text="Aquí está lo que dejaste a medias."
            button="Empezar de cero"
            onClick={() => {
              clearAll();
              restart();
            }}
          />
        )
      }
    >
      <FormWithPanel
        summary={summary}
        problem={problem ?? (saving.hasFailedSaving ? notSaved : null)}
        onSubmit={submit}
        buttons={
          <Button type="submit" loading={saving.isSaving}>
            {saving.isSaving ? "Guardando…" : product ? "Guardar cambios" : "Crear producto"}
          </Button>
        }
        secondary={
          product && (
            <Button
              variant="secondary"
              size="lg"
              disabled={saving.isSaving}
              onClick={() => {
                saving.forget();
                setIsAsking(true);
              }}
            >
              Dejar de vender
            </Button>
          )
        }
      >
        <TextField
          label="Nombre del producto"
          autoComplete="off"
          autoCapitalize="sentences"
          maxLength={120}
          value={draft.name}
          error={errors.name}
          onChange={(event) => change({ name: event.target.value }, "name")}
        />
        <UseFields
          uses={draft.uses}
          materials={materials}
          errors={errors}
          onChange={(uses, ...cleared) => change({ uses }, ...cleared)}
        />
        <div ref={priceBox}>
          <DecimalField
            label="Lo vendes a"
            unit="en dólares"
            sign="$"
            value={draft.price}
            error={errors.price}
            onChange={(event) => change({ price: event.target.value }, "price")}
          />
          <PriceAdvice
            advice={advice}
            onUse={(suggested) => {
              change({ price: typedMoney(suggested) }, "price");
              priceBox.current?.querySelector("input")?.focus();
            }}
          />
        </div>
      </FormWithPanel>
      {isAsking && product && (
        <ConfirmDialog
          title={`¿Dejar de vender ${product.name}?`}
          effect=""
          rest="Sale de tus listas. Su historial se conserva y lo puedes recuperar cuando quieras."
          confirm={saving.hasFailedRetiring ? "Reintentar" : "Dejar de vender"}
          confirming="Guardando…"
          back="Seguir vendiéndolo"
          pending={saving.isRetiring}
          problem={
            saving.hasFailedRetiring
              ? { title: "No pudimos guardarlo.", text: "Revisa tu conexión e inténtalo otra vez." }
              : null
          }
          onConfirm={() => saving.retire(product)}
          onClose={() => {
            setIsAsking(false);
            saving.forget();
          }}
        />
      )}
    </InnerView>
  );
}

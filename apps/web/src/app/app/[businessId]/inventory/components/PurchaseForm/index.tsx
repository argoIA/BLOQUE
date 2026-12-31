import type { Measure, Purchase } from "@bloque/api/types";
import { useState } from "react";
import { Button } from "@/components/Button";
import { InlineMessage } from "@/components/InlineMessage";
import { TextField } from "@/components/TextField";
import { money } from "@/lib/amounts";
import { lowerFirst } from "@/lib/text";
import { BottomBar } from "../../../components/BottomBar";
import { InnerView } from "../../../components/InnerView";
import { changesOf, checkCorrection, loadFrom, ratesOf, toCorrection } from "../../correction";
import { correctPurchase } from "../../correctionActions";
import { effectText } from "../../effectText";
import { lineCost, loadTotal } from "../../lineCosts";
import type { Line } from "../../load";
import { purchaseNoun } from "../../movementText";
import type { Offer } from "../../priceNote";
import { rateSentence, toUsd } from "../../rates";
import { useCorrection } from "../../useCorrection";
import { useErrors } from "../../useErrors";
import { useLoad } from "../../useLoad";
import { LineCards } from "../LineCards";
import { LineNote } from "../LineNote";
import { LineTable } from "../LineTable";
import { PaymentFields } from "../PaymentFields";
import { TotalLine } from "../TotalLine";
import { VoidDialog } from "../VoidDialog";

export type PurchaseFormProps = {
  businessId: string;
  back: string;
  leaveTo: string;
  purchase: Purchase;
  origin: { id: string; measure: Measure } | null;
  offers: Offer[];
  today: string;
};

export function PurchaseForm({ businessId, back, leaveTo, purchase, origin, offers, today }: PurchaseFormProps) {
  const { load, rate, known, hasConverted, setLoad, pay } = useLoad(() => loadFrom(purchase), ratesOf(purchase));
  const { errors, problem, show, clear } = useErrors();
  const [removed, setRemoved] = useState<{ line: Line; index: number } | null>(null);
  const noun = purchaseNoun(purchase.supplierName);
  const { pending, voiding, askVoid, leave, send } = useCorrection({
    businessId,
    noun,
    kind: "purchase",
    id: purchase.id,
    leaveTo,
    measure: origin?.measure ?? null,
    today,
    onProblem: show,
  });

  const correction = toCorrection(load, purchase.version);
  const untouched = toCorrection(loadFrom(purchase), purchase.version);
  const isDirty = JSON.stringify(correction) !== JSON.stringify(untouched);
  const total = loadTotal(load);
  const { currency, rateKind, lines } = load;
  const inUsd =
    currency === "VES" && rate && total > 0
      ? `Son ${money(toUsd(total, load, rate))} ${rateSentence(rateKind, rate.value)}`
      : null;
  const list = {
    load,
    errors,
    editsContent: true,
    costOf: (line: Line) => lineCost(line, load, rate, offers),
    onChange: (line: Line, change: Partial<Line>) => {
      clear(...Object.keys(change).map((key) => `${key}:${line.id}`));
      setLoad((current) => ({
        ...current,
        lines: current.lines.map((item) => (item.id === line.id ? { ...item, ...change } : item)),
      }));
    },
    onRemove: (line: Line) => {
      setRemoved({ line, index: lines.indexOf(line) });
      clear();
      setLoad((current) => ({ ...current, lines: current.lines.filter(({ id }) => id !== line.id) }));
    },
  };

  function save() {
    const { errors: found, summary } = checkCorrection(load, noun, rate !== null, today);
    if (summary || Object.keys(found).length > 0) return show(found, summary);
    if (!isDirty) return leave();
    send(() => correctPurchase(businessId, purchase.id, correction, origin?.id ?? null), {
      isVoid: false,
      movesDay: load.day !== purchase.purchasedOn,
      changes: changesOf(purchase, correction),
    });
  }

  const voided = changesOf(purchase, null);
  const saveButton = (
    <Button type="submit" loading={pending && !voiding} disabled={Boolean(voiding)} className="lg:w-auto lg:px-7">
      {pending && !voiding ? "Guardando…" : "Guardar corrección"}
    </Button>
  );
  const voidButton = (
    <Button variant="secondary" size="lg" disabled={pending} onClick={askVoid} className="lg:w-auto lg:px-6">
      Anular {noun}
    </Button>
  );

  return (
    <InnerView
      title={`Corregir ${noun}`}
      subtitle="Queda anotado quién la cambió y qué decía antes."
      back={back}
      isDirty={isDirty}
    >
      <form
        noValidate
        onSubmit={(event) => {
          event.preventDefault();
          save();
        }}
        className="flex grow flex-col"
      >
        <div className="pb-10 lg:pb-0">
          <div className="mb-8 flex flex-col gap-7 lg:max-w-100">
            <TextField
              label="Proveedor (opcional)"
              autoComplete="off"
              autoCapitalize="sentences"
              maxLength={120}
              value={load.supplier}
              onChange={(event) => {
                const supplier = event.target.value;
                clear();
                setLoad((current) => ({ ...current, supplier, withoutSupplier: !supplier.trim() }));
              }}
            />
            <PaymentFields
              payment={load}
              known={known}
              rate={rate}
              hasConverted={hasConverted}
              dayLabel={`Fecha de la ${noun}`}
              today={today}
              errors={errors}
              onPay={(change) => {
                clear("day", "rate");
                pay(change);
              }}
            />
          </div>
          {lines.length > 0 && (
            <>
              <LineCards {...list} />
              <LineTable {...list} inUsd={inUsd} />
            </>
          )}
          {removed && (
            <LineNote
              text={`Quitaste ${lowerFirst(removed.line.name)}.`}
              button="Recuperar"
              onClick={() => {
                clear();
                setLoad((current) => ({ ...current, lines: current.lines.toSpliced(removed.index, 0, removed.line) }));
                setRemoved(null);
              }}
            />
          )}
          {problem && (
            <div className="mt-8">
              <InlineMessage tone="error" title="Revisa esto.">
                {problem}
              </InlineMessage>
            </div>
          )}
          <div className="mt-8 hidden justify-end gap-3 lg:flex">
            {voidButton}
            {saveButton}
          </div>
        </div>
        <BottomBar>
          <TotalLine total={money(total, currency)} inUsd={inUsd} />
          {saveButton}
          {voidButton}
        </BottomBar>
      </form>
      {voiding && (
        <VoidDialog
          {...voiding}
          noun={noun}
          effect={effectText(voided)}
          onConfirm={() =>
            send(() => correctPurchase(businessId, purchase.id, { version: purchase.version }, origin?.id ?? null), {
              isVoid: true,
              movesDay: false,
              changes: voided,
            })
          }
        />
      )}
    </InnerView>
  );
}

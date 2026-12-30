import type { Supplier } from "@bloque/api/types";
import type { ReactNode } from "react";
import { Button } from "@/components/Button";
import { InlineMessage } from "@/components/InlineMessage";
import { money } from "@/lib/amounts";
import { lowerFirst } from "@/lib/text";
import { BottomBar } from "../../../components/BottomBar";
import { InnerView } from "../../../components/InnerView";
import type { Errors } from "../../checkLoad";
import { lineCost, loadTotal } from "../../lineCosts";
import { isEntryBlank, type Line, type Load } from "../../load";
import { offersOf } from "../../priceNote";
import { rateSentence, toUsd, type UsedRate } from "../../rates";
import { LineCards } from "../LineCards";
import { LineTable } from "../LineTable";
import { LineNote } from "../LineNote";

type LinesStepProps = {
  load: Load;
  rate: UsedRate | null;
  suppliers: Supplier[];
  errors: Errors;
  problem: string | null;
  isSaving: boolean;
  removed: Line | null;
  back: string | (() => void);
  payment: ReactNode;
  onLine: (line: Line, change: Partial<Line>) => void;
  onRemove: (line: Line) => void;
  onRestore: () => void;
  onSave: () => void;
  onAddAnother: () => void;
  onDiscard: () => void;
};

export function LinesStep(props: LinesStepProps) {
  const { load, rate, suppliers, errors, problem, isSaving, removed, back, payment } = props;
  const { onLine, onRemove, onRestore, onSave, onAddAnother, onDiscard } = props;
  const { lines, currency, withoutSupplier, supplier } = load;
  const offers = offersOf(suppliers);
  const total = loadTotal(load);
  const isPartial = lines.some(({ packages }) => packages.trim() === "");
  const inUsd =
    currency === "VES" && rate && total > 0
      ? `Son ${money(toUsd(total, load, rate))} ${rateSentence(load.rateKind, rate.value)}`
      : null;
  const list = {
    load,
    errors,
    costOf: (line: Line) => lineCost(line, load, rate, offers),
    onChange: onLine,
    onRemove,
  };
  const save = (
    <Button type="submit" loading={isSaving} className="lg:w-auto lg:px-7">
      {isSaving ? "Guardando…" : "Guardar inventario"}
    </Button>
  );

  return (
    <InnerView
      title={withoutSupplier ? "Sin proveedor" : supplier}
      subtitle={
        isPartial ? "Escribe cuánto llegó. Deja vacío lo que no llegó." : "Revisa las cantidades antes de guardar."
      }
      back={back}
    >
      <form
        noValidate
        onSubmit={(event) => {
          event.preventDefault();
          onSave();
        }}
        className="flex grow flex-col"
      >
        <div className="pb-10 lg:pb-0">
          <div className="mb-8 flex flex-col gap-7 lg:max-w-100">{payment}</div>
          {lines.length > 0 && (
            <>
              <LineCards {...list} />
              <LineTable {...list} inUsd={inUsd} />
            </>
          )}
          {removed && <LineNote text={`Quitaste ${lowerFirst(removed.name)}.`} button="Recuperar" onClick={onRestore} />}
          {!isEntryBlank(load.entry) && (
            <LineNote
              text={`Dejaste ${lowerFirst(load.entry.name.trim()) || "un insumo"} a medias. No está en la lista.`}
              button="Terminar"
              onClick={onAddAnother}
            />
          )}
          {problem && (
            <div className="mt-8">
              <InlineMessage tone="error" title="Revisa esto.">
                {problem}
              </InlineMessage>
            </div>
          )}
          <div className="mt-6 flex flex-col items-center gap-4 lg:mt-8 lg:flex-row lg:justify-end lg:gap-3">
            <Button
              variant="secondary"
              size="lg"
              icon="plus"
              disabled={isSaving}
              onClick={onAddAnother}
              className="lg:order-2 lg:w-auto lg:px-6"
            >
              Añadir otro insumo
            </Button>
            <Button
              variant="ghost"
              disabled={isSaving}
              onClick={onDiscard}
              className="ml-0! min-h-12! self-center! px-4! lg:order-1"
            >
              Descartar carga
            </Button>
            {lines.length > 0 && <div className="hidden lg:order-3 lg:block">{save}</div>}
          </div>
        </div>
        {lines.length > 0 && (
          <BottomBar>
            <div className="tabular-nums">
              <p className="flex justify-between gap-4 text-lg/[26px] font-semibold">
                <span>Total</span>
                <span>{money(total, currency)}</span>
              </p>
              {inUsd && <p className="text-right text-sm/5 text-content-muted">{inUsd}</p>}
            </div>
            {save}
          </BottomBar>
        )}
      </form>
    </InnerView>
  );
}

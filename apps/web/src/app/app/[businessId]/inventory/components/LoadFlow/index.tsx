import type { Material, Supplier } from "@bloque/api/types";
import { useEffect, useRef, useState } from "react";
import { flushSync } from "react-dom";
import { useIsLoading } from "@/components/Loading/useBones";
import { readDraft, removeDraft, saveDraft } from "@/lib/drafts";
import { sameName } from "@/lib/text";
import { useLeave } from "../../../useLeave";
import { pickSupplier } from "../../changeLoad";
import { checkEntry, checkLines } from "../../checkLoad";
import { openLoad } from "../../openLoad";
import { emptyLoad, isEntryBlank, isStarted, type Line, type Load, parseLoad, withEntry } from "../../load";
import { useErrors } from "../../useErrors";
import { useLoad } from "../../useLoad";
import { useSendLoad } from "../../useSendLoad";
import { useStep } from "../../useStep";
import { EntryStep } from "../EntryStep";
import { LinesStep } from "../LinesStep";
import { type Asking, LoadDialogs } from "../LoadDialogs";
import { PaymentFields } from "../PaymentFields";
import { SupplierStep } from "../SupplierStep";

type Shelf = { materials: Material[]; suppliers: Supplier[]; today: string };
type LoadFlowProps = Shelf & { businessId: string; draftKey: string; start?: Load; from?: Supplier };

export function LoadFlow({ businessId, draftKey, start, from, materials, suppliers, today }: LoadFlowProps) {
  const isLoading = useIsLoading();
  const goTo = useLeave();
  const home = `/app/${businessId}/inventory`;
  const shelf = {
    suppliers,
    archived: new Set(materials.filter(({ status }) => status === "archived").map(({ id }) => id)),
    today,
  };
  const [opened] = useState(() => openLoad(parseLoad(readDraft(draftKey), today, start), from, shelf));
  const { load, rate, known, hasConverted, setLoad, pay, forgetConversion } = useLoad(() => opened.load);
  const { errors, problem, show, clear, clearAll } = useErrors();
  const [removed, setRemoved] = useState<{ line: Line; index: number } | null>(null);
  const [asking, setAsking] = useState<Asking | null>(opened.swapTo ? { name: "swap", next: opened.swapTo } : null);
  const isDone = useRef(false);
  const { isSaving, send } = useSendLoad({ businessId, rate, suppliers, onSaved: finish, onProblem: show });
  const { step, go } = useStep(
    () => (load.lines.length > 0 ? "lines" : !from && suppliers.length > 0 && isEntryBlank(load.entry) ? "supplier" : "entry"),
    load.lines.length > 0 || removed !== null,
  );

  const context = { materials, hasRate: rate !== null, today };

  useEffect(() => {
    if (isDone.current || isLoading) return;
    if (isStarted(load)) saveDraft(draftKey, load);
    else removeDraft(draftKey);
  }, [draftKey, load, isLoading]);

  function finish() {
    isDone.current = true;
    removeDraft(draftKey);
  }

  function move(next: Load, to: "entry" | "lines") {
    setLoad(() => next);
    clearAll();
    setRemoved(null);
    setAsking(null);
    forgetConversion();
    go(to);
  }

  function pick(name: string, isFresh = false) {
    const picked = pickSupplier(load, name, shelf, isFresh);
    if (picked.step === "swap") setAsking({ name: "swap", next: picked.next });
    else move(picked.load, picked.step);
  }

  function takeEntry() {
    const found = checkEntry(load, suppliers.length === 0 && load.lines.length === 0, context);
    if (Object.keys(found).length > 0) return show(found);
    return withEntry(load, materials.find(({ name }) => sameName(name, load.entry.name))?.id);
  }

  function addAnother() {
    const next = takeEntry();
    if (!next) return;
    flushSync(() => move(next, "entry"));
    window.scrollTo(0, 0);
    document.querySelector<HTMLInputElement>("main [name=name]")?.focus();
  }

  function saveLines() {
    const { errors: found, summary } = checkLines(load, context);
    if (summary || Object.keys(found).length > 0) return show(found, summary);
    send(load);
  }

  const before = from ? `${home}/suppliers/${from.id}` : suppliers.length > 0 ? () => go("supplier") : home;
  const back = load.lines.length > 0 ? () => go("lines") : before;
  const payment = (
    <PaymentFields
      payment={load}
      known={known}
      rate={rate}
      hasConverted={hasConverted}
      dayLabel={load.withoutSupplier ? "Fecha de la carga" : "Fecha de la compra"}
      today={today}
      errors={errors}
      onPay={(change) => {
        clear("day", "rate");
        pay(change);
      }}
    />
  );

  return (
    <>
      {step === "supplier" && (
        <SupplierStep
          back={home}
          suppliers={suppliers}
          typed={suppliers.some(({ name }) => sameName(name, load.supplier)) ? "" : load.supplier}
          onPick={pick}
        />
      )}
      {step === "entry" && (
        <EntryStep
          load={load}
          rate={rate}
          materials={materials}
          suppliers={suppliers}
          errors={errors}
          problem={problem}
          isSaving={isSaving}
          back={back}
          payment={payment}
          onChange={(change, cleared) => {
            clear(...(cleared === "packaging" ? Object.keys(errors) : cleared.split(",")));
            setLoad((current) => ({ ...current, ...change }));
          }}
          onSave={() => {
            const next = takeEntry();
            if (next) send(next);
          }}
          onAddAnother={addAnother}
          onReview={() => {
            const next = isEntryBlank(load.entry) ? load : takeEntry();
            if (next) move(next, "lines");
          }}
        />
      )}
      {step === "lines" && (
        <LinesStep
          load={load}
          rate={rate}
          suppliers={suppliers}
          errors={errors}
          problem={problem}
          isSaving={isSaving}
          removed={removed?.line ?? null}
          back={before}
          payment={payment}
          onLine={(line, change) => {
            clear(...Object.keys(change).map((key) => `${key}:${line.id}`));
            setLoad(({ lines, ...rest }) => ({
              ...rest,
              lines: lines.map((item) => (item.id === line.id ? { ...item, ...change } : item)),
            }));
          }}
          onRemove={(line) => {
            setRemoved({ line, index: load.lines.indexOf(line) });
            clear();
            setLoad((current) => ({ ...current, lines: current.lines.filter(({ id }) => id !== line.id) }));
          }}
          onRestore={() => {
            setLoad((current) => ({ ...current, lines: current.lines.toSpliced(removed?.index ?? 0, 0, removed!.line) }));
            setRemoved(null);
          }}
          onSave={saveLines}
          onAddAnother={() => go("entry")}
          onDiscard={() => setAsking({ name: "discard" })}
        />
      )}
      {asking && (
        <LoadDialogs
          asking={asking}
          load={load}
          onClose={() => setAsking(null)}
          onMove={(next) => move(next, next.lines.length > 0 ? "lines" : "entry")}
          onRestart={(name) => pick(name, true)}
          onDiscard={() => {
            finish();
            setLoad(() => emptyLoad(today));
            goTo(home, []);
          }}
        />
      )}
    </>
  );
}

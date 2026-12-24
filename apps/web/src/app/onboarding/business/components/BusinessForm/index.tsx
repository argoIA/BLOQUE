"use client";

import { useRouter } from "next/navigation";
import { useState, useSyncExternalStore, useTransition, type SubmitEvent } from "react";
import { flushSync } from "react-dom";
import { Button } from "@/components/Button";
import { InlineMessage } from "@/components/InlineMessage";
import { TextField } from "@/components/TextField";
import { clearDrafts, readDraft, saveDraft } from "@/lib/drafts";
import { createBusiness, type CreateResult } from "../../actions";
import { parseDraft, type BusinessDraft } from "../../businessDraft";
import { taxIdProblem } from "../../taxId";
import { TaxFields } from "../TaxFields";

type BusinessFormProps = { userId: string; newId: string };

const neverChanges = () => () => {};

export function BusinessForm({ userId, newId }: BusinessFormProps) {
  const inBrowser = useSyncExternalStore(neverChanges, () => true, () => false);
  const draftKey = `business:${userId}`;

  return (
    <Fields
      key={inBrowser ? "draft" : "empty"}
      draftKey={draftKey}
      initial={() => parseDraft(inBrowser ? readDraft(draftKey) : null, newId)}
    />
  );
}

function Fields({ draftKey, initial }: { draftKey: string; initial: () => BusinessDraft }) {
  const router = useRouter();
  const [business, setBusiness] = useState(initial);
  const [open, setOpen] = useState(Boolean(business.legalName || business.taxId || business.fiscalAddress));
  const [submitted, setSubmitted] = useState(false);
  const [status, setStatus] = useState<CreateResult | null>(null);
  const [pending, startTransition] = useTransition();

  const nameMissing = submitted && business.name.trim() === "";
  const failed = status === "failed";
  const saving = pending || (status !== null && !failed);

  function change(next: Partial<BusinessDraft>) {
    if (saving) return;
    const changed = { ...business, ...next };
    setBusiness(changed);
    saveDraft(draftKey, changed);
    setStatus(null);
  }

  function handleSubmit(event: SubmitEvent<HTMLFormElement>) {
    event.preventDefault();
    if (saving) return;

    const badTaxId = taxIdProblem(business.taxId) !== null;
    const wrongField = business.name.trim() === "" ? "name" : badTaxId ? "taxId" : null;
    if (wrongField) {
      const form = event.currentTarget;
      flushSync(() => {
        setSubmitted(true);
        if (badTaxId) setOpen(true);
      });
      form.querySelector<HTMLInputElement>(`[name=${wrongField}]`)?.focus();
      return;
    }

    setStatus(null);
    saveDraft(draftKey, business);
    startTransition(async () => {
      const result = await createBusiness(business).catch((): CreateResult => "failed");
      setStatus(result);
      if (result === "created") {
        clearDrafts();
        router.replace(`/app/${business.id}`);
      }
      if (result === "signed-out") router.replace("/login");
      if (result === "profile-required") router.replace("/onboarding/profile");
    });
  }

  return (
    <form method="post" noValidate onSubmit={handleSubmit} className="mt-6 flex flex-col">
      <TextField
        label="Nombre comercial (requerido)"
        name="name"
        autoComplete="organization"
        placeholder="Distribuidora Caracas"
        required
        readOnly={saving}
        value={business.name}
        onChange={(event) => {
          change({ name: event.target.value });
          setSubmitted(false);
        }}
        hint="El nombre con el que te conocen tus clientes."
        error={nameMissing ? "Escribe el nombre de tu negocio." : undefined}
      />
      <TaxFields
        business={business}
        open={open}
        submitted={submitted}
        readOnly={saving}
        onToggle={() => setOpen(!open)}
        onChange={change}
      />
      <div className="mt-7 flex flex-col gap-6">
        {failed && (
          <InlineMessage tone="error" title="No pudimos crear tu negocio.">
            Revisa tu conexión e inténtalo otra vez.
          </InlineMessage>
        )}
        <Button type="submit" loading={saving}>
          {saving ? "Creando tu negocio…" : failed ? "Reintentar" : "Crear negocio"}
        </Button>
      </div>
    </form>
  );
}

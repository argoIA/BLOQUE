"use client";

import { useId, useState } from "react";
import { Icon } from "@/components/Icon";
import { InlineMessage } from "@/components/InlineMessage";
import { TextField } from "@/components/TextField";
import type { BusinessDraft } from "../../businessDraft";
import { formatTaxId, isTaxId, lastNumberMatches, taxIdProblem } from "../../taxId";

type TaxFieldsProps = {
  business: BusinessDraft;
  open: boolean;
  submitted: boolean;
  readOnly: boolean;
  onToggle: () => void;
  onChange: (next: Partial<BusinessDraft>) => void;
};

export function TaxFields({ business, open, submitted, readOnly, onToggle, onChange }: TaxFieldsProps) {
  const fieldsId = useId();
  const [typing, setTyping] = useState(false);
  const { legalName, taxId, fiscalAddress } = business;

  const problem = taxIdProblem(taxId);
  const complete = isTaxId(taxId);
  const matches = complete && lastNumberMatches(taxId);

  return (
    <div className="mt-10 border-t border-line">
      <button
        type="button"
        aria-expanded={open}
        aria-controls={fieldsId}
        onClick={onToggle}
        className="flex min-h-15 w-full cursor-pointer items-center justify-between gap-3 rounded-sm text-left text-lg/[26px] font-semibold hover:text-action-hover"
      >
        Información fiscal (opcional)
        <Icon name={open ? "minus" : "plus"} size={24} className="shrink-0" />
      </button>
      <p className="text-base/6 text-content-muted">
        ¿Todavía no registras tu empresa? Sigue sin esto: no hace falta para empezar.
      </p>
      <div
        id={fieldsId}
        role="group"
        aria-label="Información fiscal"
        hidden={!open}
        className="mt-7 flex flex-col gap-7"
      >
        <TextField
          label="Razón social"
          name="legalName"
          autoComplete="off"
          placeholder="Distribuidora Caracas, C.A."
          readOnly={readOnly}
          value={legalName}
          onChange={(event) => onChange({ legalName: event.target.value })}
          hint="El nombre legal con el que registraste tu empresa. Suele terminar en C.A."
        />
        <div className="flex flex-col gap-3">
          <TextField
            label="RIF"
            name="taxId"
            autoComplete="off"
            autoCapitalize="characters"
            autoCorrect="off"
            spellCheck={false}
            placeholder="J-12345678-4"
            readOnly={readOnly}
            value={taxId}
            onChange={(event) => {
              setTyping(true);
              onChange({ taxId: event.target.value });
            }}
            onBlur={() => {
              setTyping(false);
              if (!readOnly && formatTaxId(taxId) !== taxId) onChange({ taxId: formatTaxId(taxId) });
            }}
            hint={complete ? undefined : "Debe verse así: J-12345678-4"}
            success={matches ? "RIF con formato correcto" : undefined}
            error={problem && (submitted || !typing) ? `Revisa tu RIF. ${problem}` : undefined}
          />
          {complete && !matches && (
            <InlineMessage tone="warning" title="Revisa el último número de tu RIF.">
              No cuadra con los demás. Si está bien, puedes continuar.
            </InlineMessage>
          )}
        </div>
        <TextField
          label="Domicilio fiscal"
          name="fiscalAddress"
          autoComplete="street-address"
          placeholder="Av. Principal, Galpón 4, Caracas"
          readOnly={readOnly}
          value={fiscalAddress}
          onChange={(event) => onChange({ fiscalAddress: event.target.value })}
          hint="La dirección que diste al SENIAT cuando sacaste tu RIF."
        />
      </div>
    </div>
  );
}

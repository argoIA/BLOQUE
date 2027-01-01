"use client";

import type { Client } from "@bloque/api/types";
import { Button } from "@/components/Button";
import { ButtonLink } from "@/components/ButtonLink";
import { InlineMessage } from "@/components/InlineMessage";
import { OptionGroup } from "@/components/OptionGroup";
import { SelectField } from "@/components/SelectField";
import { TextField } from "@/components/TextField";
import { BottomBar } from "../../../components/BottomBar";
import { InnerView } from "../../../components/InnerView";
import { LineNote } from "../../../inventory/components/LineNote";
import { useErrors } from "../../../inventory/useErrors";
import { useKeptDraft } from "../../../useKeptDraft";
import {
  checkClient,
  type ClientDraft,
  type ClientsData,
  draftOf,
  emptyClient,
  hasChanged,
  isClientStarted,
  parseClient,
} from "../../client";
import { useClientSave } from "../../useClientSave";

type ClientFormProps = {
  businessId: string;
  data: ClientsData;
  client: Client | null;
  fix?: { id: string; draft: ClientDraft };
  draftKey?: string;
};

const notSaved = "No pudimos guardarlo. Lo que escribiste sigue aquí. Inténtalo otra vez.";
const terms = [
  { value: "on-delivery" as const, label: "Al entregar" },
  { value: "credit" as const, label: "A crédito" },
];

export function ClientForm({ businessId, data: { clients, sellers }, client, fix, draftKey }: ClientFormProps) {
  const home = `/app/${businessId}/clients`;
  const { draft, setDraft, isRestored, restart, finish } = useKeptDraft<ClientDraft>({
    draftKey,
    start: () => fix?.draft ?? (client ? draftOf(client) : emptyClient(sellers)),
    parse: parseClient,
    isStarted: isClientStarted,
  });
  const { errors, problem, show, clear, clearAll } = useErrors();
  const saving = useClientSave({ businessId, home, client, sellers, fixing: fix?.id, onCreated: finish, onProblem: show });
  const others = clients.filter(({ id }) => id !== client?.id && id !== fix?.id);
  const isListed = sellers.some(({ id }) => id === draft.sellerId);

  function change(next: Partial<ClientDraft>, ...cleared: string[]) {
    clear(...cleared);
    if (cleared.includes("name")) saving.setTaken(null);
    setDraft((current) => ({ ...current, ...next }));
  }

  function submit() {
    const found = checkClient(draft, sellers, others);
    if (Object.keys(found).length > 0) return show(found);
    saving.save(draft);
  }

  const button = (
    <Button type="submit" loading={saving.isSaving}>
      {saving.isSaving ? "Guardando…" : client ? "Guardar cambios" : "Guardar cliente"}
    </Button>
  );
  const shownProblem = problem ?? (saving.hasFailed ? notSaved : null);

  return (
    <InnerView
      title={client ? "Editar datos" : "Nuevo cliente"}
      subtitle={client?.name}
      back={client ? `${home}/${client.id}` : home}
      isDirty={client !== null && hasChanged(draft, client, sellers)}
      notices={
        isRestored && (
          <LineNote
            text="Aquí está lo que dejaste a medias."
            button="Empezar de cero"
            onClick={() => {
              clearAll();
              saving.setTaken(null);
              restart();
            }}
          />
        )
      }
    >
      <form
        noValidate
        onSubmit={(event) => {
          event.preventDefault();
          submit();
        }}
        className="flex grow flex-col"
      >
        <div className="flex flex-col gap-7 pb-10 lg:max-w-100">
          <TextField
            label="Nombre del cliente"
            autoComplete="off"
            autoCapitalize="words"
            maxLength={120}
            value={draft.name}
            error={errors.name}
            onChange={(event) => change({ name: event.target.value }, "name")}
          />
          {saving.taken && (
            <ButtonLink variant="secondary" href={`${home}/${saving.taken.id}`}>
              Ver {saving.taken.name}
            </ButtonLink>
          )}
          <OptionGroup
            legend="¿Cuándo te paga?"
            options={terms}
            value={draft.pays}
            onChange={(pays) => change({ pays }, "days")}
          />
          {draft.pays === "credit" && (
            <TextField
              label="¿A cuántos días de la entrega?"
              inputMode="numeric"
              autoComplete="off"
              maxLength={3}
              value={draft.days}
              error={errors.days}
              onChange={(event) => change({ days: event.target.value.replace(/\D/g, "") }, "days")}
            />
          )}
          {sellers.length > 0 && (
            <SelectField
              label="¿Quién lo atiende?"
              placeholder="Elige a una persona"
              options={sellers.map(({ id, name, you }) => ({ value: id, name: you ? `${name} (tú)` : name }))}
              value={isListed ? draft.sellerId : ""}
              error={errors.seller}
              onChange={(event) => change({ sellerId: event.target.value }, "seller")}
            />
          )}
          <TextField
            label="Persona de contacto (opcional)"
            autoComplete="off"
            autoCapitalize="words"
            maxLength={120}
            value={draft.contactName}
            onChange={(event) => change({ contactName: event.target.value })}
          />
          <TextField
            label="Teléfono (opcional)"
            type="tel"
            autoComplete="off"
            maxLength={40}
            hint="Ejemplo: 0414 555 0123"
            value={draft.phone}
            onChange={(event) => change({ phone: event.target.value })}
          />
          {shownProblem && <InlineMessage tone="error">{shownProblem}</InlineMessage>}
          <div className="hidden lg:block">{button}</div>
        </div>
        <BottomBar>{button}</BottomBar>
      </form>
    </InnerView>
  );
}

import type { Client } from "@bloque/api/types";
import { useState } from "react";
import { outdatedMessage, type Message } from "../notice";
import { useOutbox } from "../outbox/useOutbox";
import { useAction } from "../useAction";
import { useLeave } from "../useLeave";
import { attendedName, type ClientDraft, hasChanged, type Seller, takenName, toContent } from "./client";
import { saveClient } from "./clientActions";

type ClientSaveProps = {
  businessId: string;
  home: string;
  client: Client | null;
  sellers: Seller[];
  fixing: string | undefined;
  onCreated: () => void;
  onProblem: (errors: Partial<Record<string, string>>, problem: string | null) => void;
};

const success = (title: string, text: string): Message => ({ tone: "success", title, text });
const createdMessage = success("Cliente guardado.", "Ya está en tu lista.");
const updatedMessage = success("Cambios guardados.", "Si cambiaste el plazo, vale para las próximas entregas.");
const alreadySaved: Message = {
  tone: "info",
  title: "Este cliente ya se había guardado.",
  text: "Se guardó antes de tu último cambio. Si no está bien, edítalo aquí.",
};

export function useClientSave({ businessId, home, client, sellers, fixing, onCreated, onProblem }: ClientSaveProps) {
  const { save } = useOutbox();
  const goTo = useLeave();
  const [newId] = useState(() => fixing ?? crypto.randomUUID());
  const [taken, setTaken] = useState<{ id: string; name: string } | null>(null);
  const pathOf = (id: string) => `${home}/${id}`;
  const { run, failed, pending } = useAction({
    onOutdated: () => goTo(home, [outdatedMessage]),
    onRefused: ({ code, details }) => {
      if (code === "id_reused") {
        onCreated();
        return goTo(pathOf(newId), [alreadySaved]);
      }
      if (code === "name_taken") {
        setTaken(details as typeof taken);
        return onProblem({ name: details ? takenName : attendedName }, null);
      }
      if (code === "seller_unavailable") return onProblem({ seller: "Ya no está en el equipo. Elige a otra persona." }, null);
      onProblem({}, "Revisa los datos e inténtalo otra vez.");
    },
  });

  return {
    isSaving: pending,
    hasFailed: failed,
    taken,
    setTaken,
    save(draft: ClientDraft) {
      const content = toContent(draft, sellers);
      if (!client) {
        return run(
          () => save(content.name, { kind: "client", content: { id: newId, ...content }, draft }),
          (receipt) => {
            onCreated();
            if (receipt) goTo(pathOf(newId), [createdMessage]);
            else goTo(home, []);
          },
        );
      }
      if (!hasChanged(draft, client, sellers)) return goTo(pathOf(client.id), []);
      run(
        () => saveClient(businessId, client.id, { version: client.version, ...content }),
        () => goTo(pathOf(client.id), [updatedMessage]),
      );
    },
  };
}

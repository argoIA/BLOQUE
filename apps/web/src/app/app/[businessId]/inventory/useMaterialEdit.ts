import type { Material } from "@bloque/api/types";
import { useState } from "react";
import { outdatedMessage, type Message } from "../notice";
import { statusMessage } from "../statusMessage";
import { useAction } from "../useAction";
import { useLeave } from "../useLeave";
import type { Errors } from "./checkLoad";
import type { User } from "./components/RetireDialog";
import { changeMaterialStatus, saveMaterial } from "./materialActions";

type Edited = { name: string; lowStockAt: string | null };
type MaterialEditProps = {
  businessId: string;
  home: string;
  material: Material;
  onProblem: (errors: Errors, problem: string | null) => void;
  onInUse: (user: User) => void;
};

const nameProblem = (taken: { status: string }) =>
  taken.status === "archived"
    ? "Ya tienes un insumo con ese nombre entre los que ya no usas."
    : "Ya tienes un insumo con ese nombre.";

export function editedMessage(before: Material, after: Edited, version: number): Message {
  const { id, name, lowStockAt } = before;
  return {
    tone: "success",
    title: "Insumo actualizado.",
    text: name === after.name ? "Los cambios ya están guardados." : `Antes se llamaba ${name}.`,
    undo: {
      target: { kind: "material", id, version, name, lowStockAt },
      noun: "cambio",
      effect: name === after.name ? "" : `Se vuelve a llamar ${name}.`,
      isNew: false,
    },
  };
}

export function useMaterialEdit({ businessId, home, material, onProblem, onInUse }: MaterialEditProps) {
  const goTo = useLeave();
  const [doing, setDoing] = useState<"save" | "retire" | null>(null);
  const { id, name, version } = material;
  const { run, failed, pending } = useAction({
    onOutdated: () => goTo(`${home}/${id}`, [outdatedMessage]),
    onRefused: ({ code, details }) => {
      if (code === "name_taken") return onProblem({ name: nameProblem(details as { status: string }) }, null);
      if (code === "material_in_use") return onInUse((details as { products: [User] }).products[0]);
      if (code === "material_reserved") return onInUse(details as { orders: string[] });
      onProblem({}, "Revisa los datos e inténtalo otra vez.");
    },
  });

  return {
    isSaving: pending && doing === "save",
    isRetiring: pending && doing === "retire",
    hasFailedSaving: failed && doing === "save",
    hasFailedRetiring: failed && doing === "retire",
    forget: () => setDoing(null),
    save(edited: Edited) {
      setDoing("save");
      run(
        () => saveMaterial(businessId, id, { version, ...edited }),
        (next) => goTo(`${home}/${id}`, [editedMessage(material, edited, next)]),
      );
    },
    retire() {
      setDoing("retire");
      run(
        () => changeMaterialStatus(businessId, id, { version, status: "archived" }),
        (next) => goTo(home, [statusMessage({ kind: "material-status", id, name, version: next, status: "archived" })]),
      );
    },
  };
}

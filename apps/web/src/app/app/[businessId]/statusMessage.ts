import type { Message, UndoTarget } from "./notice";

type Changed = {
  kind: "material-status" | "product-status";
  id: string;
  name: string;
  version: number;
  status: "active" | "archived";
};

export function statusMessage({ name, status, ...target }: Changed): Message {
  const isOff = status === "archived";
  const undoTarget: UndoTarget = { ...target, status: isOff ? "active" : "archived" };

  return {
    tone: "success",
    title: "Listo.",
    text: isOff ? `${name} ya no sale en tus listas.` : `${name} volvió a tus listas.`,
    undo: {
      target: undoTarget,
      noun: "cambio",
      effect: isOff ? `${name} vuelve a tus listas.` : `${name} sale otra vez de tus listas.`,
      isNew: false,
    },
  };
}

export type Undo = {
  kind: "purchase";
  id: string;
  version: number;
  noun: string;
  effect: string;
  isNew: boolean;
};

export type Message = {
  tone: "success" | "warning" | "info";
  title: string;
  text: string;
  undo?: Undo;
  link?: { href: string; label: string };
};

export type Notice = { path: string; messages: Message[] };

export const outdatedMessage: Message = {
  tone: "info",
  title: "Esto cambió mientras lo mirabas.",
  text: "Ya ves lo último. Revísalo e inténtalo otra vez si hace falta.",
};

export const undoneMessage: Message = { tone: "success", title: "Listo.", text: "Todo quedó como estaba." };

import { createContext, useContext } from "react";
import type { Notice } from "./notice";

type NoticeState = { notice: Notice | null; show: (notice: Notice) => void };

export const NoticeContext = createContext<NoticeState | null>(null);

export function useNotice() {
  const state = useContext(NoticeContext);
  if (!state) throw new Error("useNotice needs a NoticeProvider");
  return state;
}

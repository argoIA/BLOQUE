import { useEffect, useState } from "react";
import { useLeave } from "../../useLeave";
import { ConfirmDialog } from "../ConfirmDialog";

function leavesTo(event: MouseEvent) {
  const link = (event.target as Element).closest("a");
  const isPlain = event.button === 0 && !event.metaKey && !event.ctrlKey && !event.shiftKey && !event.altKey;
  if (!isPlain || !link?.href || link.origin !== window.location.origin) return null;
  return link.pathname + link.search;
}

const isGuarded = () => Boolean((window.history.state as { isGuarded?: boolean } | null)?.isGuarded);
const stayHere = () => window.history.pushState({ ...window.history.state, isGuarded: true }, "", window.location.href);

export function LeaveGuard({ back }: { back: string }) {
  const goTo = useLeave();
  const [next, setNext] = useState<string | null>(null);

  useEffect(() => {
    function ask(event: MouseEvent) {
      const path = leavesTo(event);
      if (!path) return;
      event.preventDefault();
      event.stopPropagation();
      setNext(path);
    }
    function askOnBack() {
      if (isGuarded()) return;
      stayHere();
      setNext(back);
    }
    const warn = (event: BeforeUnloadEvent) => event.preventDefault();

    if (!isGuarded()) stayHere();
    window.addEventListener("popstate", askOnBack);
    window.addEventListener("click", ask, true);
    window.addEventListener("beforeunload", warn);
    return () => {
      window.removeEventListener("popstate", askOnBack);
      window.removeEventListener("click", ask, true);
      window.removeEventListener("beforeunload", warn);
    };
  }, [back]);

  if (next === null) return null;

  return (
    <ConfirmDialog
      title="¿Salir sin guardar?"
      effect=""
      rest="Se pierde lo que cambiaste en esta pantalla."
      confirm="Salir sin guardar"
      confirming="Saliendo…"
      back="Seguir aquí"
      isDanger
      pending={false}
      problem={null}
      onConfirm={() => goTo(next, [])}
      onClose={() => setNext(null)}
    />
  );
}

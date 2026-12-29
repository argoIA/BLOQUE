import { useSearchParams } from "next/navigation";
import { useEffect, useRef, useState } from "react";

const steps = ["supplier", "entry", "lines"] as const;
export type Step = (typeof steps)[number];

export function useStep(first: () => Step, canShowLines: boolean) {
  const [fallback] = useState(first);
  const asked = useSearchParams().get("step");
  const wanted = steps.find((name) => name === asked) ?? fallback;
  const step = wanted === "lines" && !canShowLines ? "entry" : wanted;
  const shown = useRef(step);

  useEffect(() => {
    if (shown.current === step) return;
    shown.current = step;
    window.scrollTo(0, 0);
    document.querySelector<HTMLElement>("main h1")?.focus();
  }, [step]);

  return { step, go: (next: Step) => window.history.pushState(null, "", `?step=${next}`) };
}

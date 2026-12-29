import { useState } from "react";
import { flushSync } from "react-dom";
import { focusInvalid } from "@/lib/focusInvalid";
import type { Errors } from "./checkLoad";

export function useErrors() {
  const [errors, setErrors] = useState<Errors>({});
  const [problem, setProblem] = useState<string | null>(null);

  return {
    errors,
    problem,
    show(next: Errors, reason: string | null = null) {
      flushSync(() => {
        setErrors(next);
        setProblem(reason);
      });
      focusInvalid();
    },
    clear(...keys: string[]) {
      setProblem(null);
      setErrors((current) => Object.fromEntries(Object.entries(current).filter(([key]) => !keys.includes(key))));
    },
    clearAll() {
      setErrors({});
      setProblem(null);
    },
  };
}

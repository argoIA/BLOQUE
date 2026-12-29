import { useRouter } from "next/navigation";
import { useEffect, useRef, useState, useTransition } from "react";
import type { ActionResult, Refusal } from "@/lib/attempt";

const doubleTap = 600;

type Handlers = { onOutdated: () => void; onRefused?: (refusal: Refusal) => void; onFailed?: () => void };

export function useAction({ onOutdated, onRefused, onFailed }: Handlers) {
  const router = useRouter();
  const ready = useRef(false);
  const [failed, setFailed] = useState(false);
  const [pending, startTransition] = useTransition();

  useEffect(() => {
    const timer = setTimeout(() => (ready.current = true), doubleTap);
    return () => clearTimeout(timer);
  }, []);

  function run<Value>(action: () => Promise<ActionResult<Value>>, onDone: (value: Value) => void) {
    if (!ready.current || pending) return;
    setFailed(false);
    startTransition(async () => {
      const result = await action().catch((): ActionResult<Value> => ({ status: "failed" }));
      startTransition(() => {
        if (result.status === "done") onDone(result.value);
        if (result.status === "outdated") onOutdated();
        if (result.status === "failed" || (result.status === "refused" && !onRefused)) {
          setFailed(true);
          onFailed?.();
        }
        if (result.status === "refused") onRefused?.(result);
        if (result.status === "signed-out") router.replace("/login");
      });
    });
  }

  return { run, failed, pending };
}

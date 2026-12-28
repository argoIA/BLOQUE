import { useRouter } from "next/navigation";
import { useEffect, useRef, useState, useTransition } from "react";
import type { TeamResult } from "./actions";

const doubleTap = 600;

export function useTeamAction(onOutdated: () => void) {
  const router = useRouter();
  const ready = useRef(false);
  const [failed, setFailed] = useState(false);
  const [pending, startTransition] = useTransition();

  useEffect(() => {
    const timer = setTimeout(() => (ready.current = true), doubleTap);
    return () => clearTimeout(timer);
  }, []);

  function run<Value>(action: () => Promise<TeamResult<Value>>, onDone: (value: Value) => void) {
    if (!ready.current || pending) return;
    setFailed(false);
    startTransition(async () => {
      const result = await action().catch((): TeamResult<Value> => ({ status: "failed" }));
      startTransition(() => {
        if (result.status === "done") onDone(result.value);
        if (result.status === "outdated") onOutdated();
        if (result.status === "failed") setFailed(true);
        if (result.status === "signed-out") router.replace("/login");
      });
    });
  }

  return { run, failed, pending };
}

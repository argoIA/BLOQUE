import { useEffect, useState } from "react";
import { useIsLoading } from "@/components/Loading/useBones";
import { isDay } from "@/lib/days";
import { readRates } from "../inventory/actions";
import type { RatesByDay } from "../inventory/rates";
import { recallRates, rememberRates } from "../inventory/ratesMemory";

export function useKnownRates(day: string) {
  const isLoading = useIsLoading();
  const [known, setKnown] = useState<RatesByDay>(() => (isLoading ? {} : recallRates()));

  useEffect(() => {
    if (isLoading || !isDay(day)) return;
    let isCurrent = true;
    readRates(day)
      .then((result) => (result.status === "done" ? result.value : null))
      .catch(() => null)
      .then((rates) => {
        if (!isCurrent) return;
        if (rates) rememberRates(day, rates);
        setKnown((current) => ({ ...current, [day]: rates ?? current[day] ?? "unreachable" }));
      });
    return () => {
      isCurrent = false;
    };
  }, [day, isLoading]);

  return known;
}

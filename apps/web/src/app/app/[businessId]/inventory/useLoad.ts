import type { ExchangeRate } from "@bloque/api/types";
import { useEffect, useEffectEvent, useState } from "react";
import { useIsLoading } from "@/components/Loading/useBones";
import { isDay } from "@/lib/days";
import { readRates } from "./actions";
import { applyRates, changePayment } from "./changeLoad";
import type { Load, Payment } from "./load";
import { rateFor, type RatesByDay } from "./rates";
import { recallRates, rememberRates } from "./ratesMemory";

type LoadState = { load: Load; known: RatesByDay; hasConverted: boolean };

const hasPrice = ({ lines, entry }: Load) => [...lines, entry].some(({ price }) => price.trim() !== "");

export function useLoad(initial: () => Load, paid: RatesByDay = {}) {
  const isLoading = useIsLoading();
  const [state, setState] = useState<LoadState>(() => ({
    load: initial(),
    known: isLoading ? paid : { ...recallRates(), ...paid },
    hasConverted: false,
  }));
  const { load, known, hasConverted } = state;
  const { day } = load;

  const learn = useEffectEvent((on: string, rates: ExchangeRate[] | null) => {
    if (rates) rememberRates(on, rates);
    setState((current) => {
      const learned = { ...current.known, [on]: rates ?? current.known[on] ?? ("unreachable" as const) };
      return { ...current, known: learned, load: applyRates(current.load, learned) };
    });
  });

  useEffect(() => {
    if (isLoading || !isDay(day)) return;
    let isCurrent = true;
    readRates(day)
      .then((result) => (result.status === "done" ? result.value : null))
      .catch(() => null)
      .then((rates) => isCurrent && learn(day, rates));
    return () => {
      isCurrent = false;
    };
  }, [day, isLoading]);

  return {
    load,
    rate: rateFor(load, known),
    known,
    hasConverted,
    setLoad: (change: (load: Load) => Load) => setState((current) => ({ ...current, load: change(current.load) })),
    pay: (change: Partial<Payment>) =>
      setState((current) => ({
        ...current,
        load: changePayment(current.load, change, current.known),
        hasConverted:
          change.currency && change.currency !== current.load.currency ? hasPrice(current.load) : current.hasConverted,
      })),
    forgetConversion: () => setState((current) => ({ ...current, hasConverted: false })),
  };
}

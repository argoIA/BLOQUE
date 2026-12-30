import { useCallback, useEffect, useRef, useState } from "react";
import { serverTime } from "@/lib/serverTime";

const wait = 5000;
const checkEvery = 20_000;

export function useConnection() {
  const [state, setState] = useState({ isOffline: false, freshFrom: 0 });
  const current = useRef(false);

  const lose = useCallback(() => {
    current.current = true;
    setState((before) => (before.isOffline ? before : { ...before, isOffline: true }));
  }, []);

  useEffect(() => {
    let isChecking = false;
    let checkedAt = Date.now();

    async function check() {
      const isIdle = !current.current && (document.hidden || Date.now() - checkedAt < checkEvery);
      if (isChecking || isIdle || !navigator.onLine) return;
      isChecking = true;
      const time = (await serverTime()) ?? (current.current ? null : await serverTime());
      if (time === null) lose();
      else if (current.current && navigator.onLine) {
        current.current = false;
        setState({ isOffline: false, freshFrom: time });
      }
      checkedAt = Date.now();
      isChecking = false;
    }

    const timer = setInterval(check, wait);
    const start = setTimeout(() => !navigator.onLine && lose());
    window.addEventListener("offline", lose);
    window.addEventListener("online", check);
    document.addEventListener("visibilitychange", check);
    return () => {
      clearInterval(timer);
      clearTimeout(start);
      window.removeEventListener("offline", lose);
      window.removeEventListener("online", check);
      document.removeEventListener("visibilitychange", check);
    };
  }, [lose]);

  return { ...state, isDown: () => current.current || !navigator.onLine, lose };
}

import { useCallback, useEffect, useRef, useState } from "react";
import { canReach } from "./transport";

const wait = 5000;

export function useConnection() {
  const [isOffline, setIsOffline] = useState(false);
  const current = useRef(false);

  const mark = useCallback((offline: boolean) => {
    current.current = offline;
    setIsOffline(offline);
  }, []);

  useEffect(() => {
    let isChecking = false;

    async function check() {
      if (isChecking || !current.current || !navigator.onLine) return;
      isChecking = true;
      if (await canReach()) mark(false);
      isChecking = false;
    }

    const lose = () => mark(true);
    const timer = setInterval(check, wait);
    const start = setTimeout(() => !navigator.onLine && lose());
    window.addEventListener("offline", lose);
    window.addEventListener("online", check);
    return () => {
      clearInterval(timer);
      clearTimeout(start);
      window.removeEventListener("offline", lose);
      window.removeEventListener("online", check);
    };
  }, [mark]);

  return { isOffline, isDown: () => current.current || !navigator.onLine, lose: () => mark(true) };
}

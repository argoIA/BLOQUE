import { useSearchParams } from "next/navigation";
import { useEffect, useRef, useState } from "react";

export function useReview(isInUrl: boolean, canReview: boolean) {
  const params = useSearchParams();
  const [isHere, setIsHere] = useState(false);
  const isReview = canReview && (isInUrl ? params.get("step") === "review" : isHere);
  const shown = useRef(isReview);

  useEffect(() => {
    if (shown.current === isReview) return;
    shown.current = isReview;
    if (document.activeElement?.getAttribute("aria-invalid") === "true") return;
    window.scrollTo(0, 0);
    document.querySelector<HTMLElement>("main h1")?.focus();
  }, [isReview]);

  function go(next: boolean) {
    if (!isInUrl) return setIsHere(next);
    const search = new URLSearchParams(window.location.search);
    if (next) search.set("step", "review");
    else search.delete("step");
    window.history.pushState(null, "", `?${search}`);
  }

  return { isReview, review: () => go(true), edit: () => go(false) };
}

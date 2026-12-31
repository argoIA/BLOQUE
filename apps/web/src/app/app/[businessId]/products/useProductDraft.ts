import { useEffect, useRef, useState } from "react";
import { useIsLoading } from "@/components/Loading/useBones";
import { readDraft, removeDraft, saveDraft } from "@/lib/drafts";
import { isProductStarted, parseProduct, type ProductDraft } from "./product";

export function useProductDraft(draftKey: string | undefined, start: () => ProductDraft) {
  const isLoading = useIsLoading();
  const [kept] = useState(() => (draftKey ? parseProduct(readDraft(draftKey)) : null));
  const [draft, setDraft] = useState(() => kept ?? start());
  const [isRestored, setIsRestored] = useState(kept !== null);
  const isDone = useRef(false);

  useEffect(() => {
    if (!draftKey || isDone.current || isLoading) return;
    if (isProductStarted(draft)) saveDraft(draftKey, draft);
    else removeDraft(draftKey);
  }, [draftKey, draft, isLoading]);

  return {
    draft,
    setDraft,
    isRestored,
    restart() {
      setDraft(start());
      setIsRestored(false);
    },
    finish() {
      isDone.current = true;
      if (draftKey) removeDraft(draftKey);
    },
  };
}

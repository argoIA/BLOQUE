import { useEffect, useRef, useState } from "react";
import { useIsLoading } from "@/components/Loading/useBones";
import { readDraft, removeDraft, saveDraft } from "@/lib/drafts";

type KeptDraftProps<Draft> = {
  draftKey: string | undefined;
  start: () => Draft;
  parse: (saved: string | null) => Draft | null;
  isStarted: (draft: Draft) => boolean;
};

export function useKeptDraft<Draft>({ draftKey, start, parse, isStarted }: KeptDraftProps<Draft>) {
  const isLoading = useIsLoading();
  const [kept] = useState(() => (draftKey ? parse(readDraft(draftKey)) : null));
  const [draft, setDraft] = useState(() => kept ?? start());
  const [isRestored, setIsRestored] = useState(kept !== null);
  const isDone = useRef(false);
  const mustKeep = isStarted(draft);

  useEffect(() => {
    if (!draftKey || isDone.current || isLoading) return;
    if (mustKeep) saveDraft(draftKey, draft);
    else removeDraft(draftKey);
  }, [draftKey, draft, mustKeep, isLoading]);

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

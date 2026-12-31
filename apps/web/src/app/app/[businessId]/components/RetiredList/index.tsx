"use client";

import { useState } from "react";
import { Button } from "@/components/Button";
import { ButtonLink } from "@/components/ButtonLink";
import { InlineMessage } from "@/components/InlineMessage";
import { useBones } from "@/components/Loading/useBones";
import { listRow } from "@/components/Table/cell";
import type { ActionResult } from "@/lib/attempt";
import { outdatedMessage } from "../../notice";
import { statusMessage } from "../../statusMessage";
import { useAction } from "../../useAction";
import { useLeave } from "../../useLeave";
import { BottomBar } from "../BottomBar";
import { InnerView } from "../InnerView";
import { SearchField } from "../SearchField";
import { useSearch } from "../SearchField/useSearch";

type Item = { id: string; name: string; version: number };
type RetiredListProps = {
  businessId: string;
  home: string;
  title: string;
  kind: "material-status" | "product-status";
  words: { search: string; none: string; blocked: string };
  items: Item[];
  restore: (
    businessId: string,
    id: string,
    change: { version: number; status: "active" },
  ) => Promise<ActionResult<number>>;
};

export function RetiredList({ businessId, home, title, kind, words, items, restore }: RetiredListProps) {
  const bones = useBones();
  const goTo = useLeave();
  const { found, ...search } = useSearch(items);
  const [chosen, setChosen] = useState<string | null>(null);
  const [isRefused, setIsRefused] = useState(false);
  const { run, failed, pending } = useAction({
    onOutdated: () => goTo(home, [outdatedMessage]),
    onRefused: () => setIsRefused(true),
  });

  function bringBack({ id, name, version }: Item) {
    setChosen(id);
    setIsRefused(false);
    run(
      () => restore(businessId, id, { version, status: "active" }),
      (next) => goTo(home, [statusMessage({ kind, id, name, version: next, status: "active" })]),
    );
  }

  return (
    <InnerView title={title} subtitle="Su historial sigue guardado." back={home}>
      <div className="pb-10 lg:max-w-160 lg:pb-0">
        <SearchField {...search} label={words.search} none={words.none} />
        {found.length > 0 && (
          <ul {...bones} className="rounded-sm bg-surface-subtle p-2 forced-colors:border">
            {found.map((item) => (
              <li key={item.id} className={listRow}>
                <div className="flex items-center justify-between gap-4">
                  <span className="min-w-0 text-base/6 font-semibold wrap-anywhere">{item.name}</span>
                  <Button
                    variant="secondary"
                    aria-label={`Recuperar ${item.name}`}
                    loading={pending && chosen === item.id}
                    disabled={pending && chosen !== item.id}
                    onClick={() => bringBack(item)}
                    className="shrink-0"
                  >
                    Recuperar
                  </Button>
                </div>
                {chosen === item.id && (failed || isRefused) && (
                  <div className="mt-6">
                    <InlineMessage tone="error" title="No pudimos recuperarlo.">
                      {isRefused ? words.blocked : "Revisa tu conexión e inténtalo otra vez."}
                    </InlineMessage>
                  </div>
                )}
              </li>
            ))}
          </ul>
        )}
      </div>
      <BottomBar>
        <ButtonLink href={home}>Volver a la lista</ButtonLink>
      </BottomBar>
    </InnerView>
  );
}

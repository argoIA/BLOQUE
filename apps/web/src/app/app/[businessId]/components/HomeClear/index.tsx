"use client";

import { Icon } from "@/components/Icon";
import { useBones } from "@/components/Loading/useBones";

export function HomeClear({ title, text }: { title: string; text: string }) {
  const bones = useBones();

  return (
    <section {...bones} className="mt-8 rounded-sm bg-surface-subtle p-2 lg:mt-10 lg:max-w-170">
      <div className="flex min-h-22 items-center gap-3 rounded-sm bg-surface px-4 py-7 forced-colors:border">
        <Icon name="status-success" size={22} className="shrink-0 text-success" />
        <div className="min-w-0 flex-1">
          <h2 className="text-base/6 font-semibold">{title}</h2>
          <p className="mt-2 text-[15px]/[22px] text-content-muted">{text}</p>
        </div>
      </div>
    </section>
  );
}

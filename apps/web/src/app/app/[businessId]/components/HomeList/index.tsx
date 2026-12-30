"use client";

import Link from "next/link";
import { EmailText } from "@/components/EmailText";
import { Icon } from "@/components/Icon";
import { useBones } from "@/components/Loading/useBones";
import type { HomeItem } from "../../home";

type HomeListProps = { title: string; items: HomeItem[]; base: string };

const tones = {
  error: { icon: "alert-error", color: "text-error" },
  warning: { icon: "alert-warning", color: "text-warning" },
} as const;

export function HomeList({ title, items, base }: HomeListProps) {
  const bones = useBones();

  return (
    <section className="mt-8 lg:mt-10 lg:max-w-170">
      <h2 {...bones} className="font-display text-[1.375rem]/7 font-semibold tracking-[-0.012em] [font-stretch:106%]">{title}</h2>
      <ul {...bones} className="mt-4 flex flex-col gap-1 rounded-sm bg-surface-subtle p-2">
        {items.map(({ id, title: name, text, to, tone, isEmail }) => (
          <li key={id}>
            <Link
              href={`${base}/${to}`}
              className="flex min-h-22 items-center gap-3 rounded-sm bg-surface px-4 py-7 hover:bg-surface-muted active:bg-line forced-colors:border"
            >
              {tone && <Icon name={tones[tone].icon} size={22} className={`shrink-0 ${tones[tone].color}`} />}
              <span className="min-w-0 flex-1 wrap-anywhere">
                <span className="block text-base/6 font-semibold">{name}</span>
                <span className="mt-2 block text-[15px]/[22px] text-content-muted">
                  {isEmail ? <EmailText email={text} /> : text}
                </span>
              </span>
              <Icon name="arrow-right" size={20} className="shrink-0" />
            </Link>
          </li>
        ))}
      </ul>
    </section>
  );
}

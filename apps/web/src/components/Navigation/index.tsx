"use client";

import Link from "next/link";
import { useState, type CSSProperties } from "react";
import { Icon } from "@/components/Icon";
import type { IconName } from "@/components/Icon/paths";
import styles from "./navigation.module.css";

export type NavigationItem = { href: string; label: string; icon: IconName };

type NavigationProps = { label: string; items: NavigationItem[]; current: number };

const list = "flex gap-1 lg:flex-col lg:gap-1";
const cell =
  "flex h-13 min-w-0 flex-1 flex-col items-center justify-center gap-0.5 rounded-sm lg:h-12 lg:w-full lg:flex-none lg:flex-row lg:justify-start lg:gap-3 lg:px-3";

export function Navigation({ label, items, current }: NavigationProps) {
  const [move, setMove] = useState({ to: current, steps: 1 });
  if (move.to !== current) setMove({ to: current, steps: Math.max(1, Math.abs(current - move.to)) });

  const size = { "--count": items.length } as CSSProperties;
  const position = {
    "--before": current,
    "--after": items.length - 1 - current,
    "--duration": `${200 + 50 * move.steps}ms`,
  } as CSSProperties;

  return (
    <nav
      data-floating
      aria-label={label}
      style={size}
      className={`fixed bottom-4 left-1/2 z-10 w-[calc(100%-2rem)] -translate-x-1/2 rounded-sm p-1.5 max-[22.5rem]:w-[calc(100%-1rem)] lg:static lg:w-auto lg:translate-x-0 ${styles.surface}`}
    >
      <div className="relative">
        <ul className={list}>
          {items.map(({ href, label: name, icon }, index) => (
            <li key={href} className="flex min-w-0 flex-1 lg:block lg:flex-none">
              <Link
                href={href}
                aria-current={index === current ? "page" : undefined}
                className={`hover:bg-content/8 ${cell} ${styles.item}`}
              >
                <ItemContent name={name} icon={icon} />
              </Link>
            </li>
          ))}
        </ul>
        {current >= 0 && (
          <div
            aria-hidden
            style={position}
            className={`pointer-events-none absolute inset-0 bg-action text-on-action ${list} ${styles.mark}`}
          >
            {items.map(({ href, label: name, icon }) => (
              <div key={href} className={cell}>
                <ItemContent name={name} icon={icon} />
              </div>
            ))}
          </div>
        )}
      </div>
    </nav>
  );
}

function ItemContent({ name, icon }: { name: string; icon: IconName }) {
  return (
    <>
      <Icon name={icon} size={22} className="shrink-0" />
      <span className="text-xs/4 font-medium max-[22.5rem]:text-[0.6875rem] lg:truncate lg:text-base/[22px]">{name}</span>
    </>
  );
}

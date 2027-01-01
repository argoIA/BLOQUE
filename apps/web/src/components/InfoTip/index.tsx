"use client";

import { type ReactNode, useEffect, useId, useRef, useState } from "react";
import { Icon } from "@/components/Icon";

type InfoTipProps = {
  label: string;
  align?: "start" | "end";
  children: ReactNode;
};

const sides = { start: "left-0", end: "right-0" };

export function InfoTip({ label, align = "start", children }: InfoTipProps) {
  const id = useId();
  const [isOpen, setIsOpen] = useState(false);
  const box = useRef<HTMLSpanElement>(null);

  useEffect(() => {
    if (!isOpen) return;
    const close = (event: KeyboardEvent) =>
      event.key === "Escape" && setIsOpen(false);
    const leave = (event: PointerEvent) =>
      !box.current?.contains(event.target as Node) && setIsOpen(false);
    document.addEventListener("keydown", close);
    document.addEventListener("pointerdown", leave);
    return () => {
      document.removeEventListener("keydown", close);
      document.removeEventListener("pointerdown", leave);
    };
  }, [isOpen]);

  return (
    <span
      ref={box}
      onPointerEnter={(event) =>
        event.pointerType === "mouse" && setIsOpen(true)
      }
      onPointerLeave={(event) =>
        event.pointerType === "mouse" && setIsOpen(false)
      }
      className="relative -my-2 inline-flex"
    >
      <button
        type="button"
        aria-label={label}
        aria-describedby={id}
        onFocus={() => setIsOpen(true)}
        onBlur={() => setIsOpen(false)}
        onClick={() => setIsOpen(true)}
        className="inline-flex size-8 cursor-pointer items-center justify-center rounded-sm text-content-muted hover:bg-surface-muted"
      >
        <Icon name="alert-info" size={18} />
      </button>
      <span
        id={id}
        role="tooltip"
        className={`absolute bottom-full z-20 pb-1 ${sides[align]} ${isOpen ? "block" : "hidden"}`}
      >
        <span className="block w-max max-w-[min(18.75rem,70vw)] rounded-sm bg-action p-3 text-left text-[15px]/5 font-normal whitespace-normal text-on-action forced-colors:border">
          {children}
        </span>
      </span>
    </span>
  );
}

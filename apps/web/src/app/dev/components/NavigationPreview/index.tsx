"use client";

import { useState, type MouseEvent } from "react";
import { Navigation, type NavigationItem } from "@/components/Navigation";
import { State } from "../State";

const items: NavigationItem[] = [
  { href: "#home", label: "Inicio", icon: "home" },
  { href: "#team", label: "Equipo", icon: "team" },
  { href: "#mail", label: "Tres", icon: "mail" },
];

export function NavigationPreview() {
  const [current, setCurrent] = useState(0);

  function select(event: MouseEvent) {
    const link = (event.target as Element).closest("a");
    if (!link) return;
    event.preventDefault();
    setCurrent(items.findIndex(({ href }) => href === link.getAttribute("href")));
  }

  return (
    <State name="en vivo">
      <div className="lg:w-55" onClickCapture={select}>
        <Navigation label="Ejemplo" items={items} current={current} />
      </div>
    </State>
  );
}

"use client";

import type { ComponentProps } from "react";
import { Button } from "@/components/Button";
import { clearDrafts } from "@/lib/drafts";
import { signOut } from "../../actions";

type SignOutButtonProps = {
  action?: () => Promise<void>;
  variant?: ComponentProps<typeof Button>["variant"];
  icon?: ComponentProps<typeof Button>["icon"];
  children?: string;
};

export function SignOutButton({ action = signOut, variant = "ghost", icon, children = "Cerrar sesión" }: SignOutButtonProps) {
  return (
    <form action={action} onSubmit={clearDrafts} className="flex flex-col">
      <Button variant={variant} icon={icon} type="submit">
        {children}
      </Button>
    </form>
  );
}

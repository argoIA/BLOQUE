"use client";

import type { ComponentProps } from "react";
import { Button } from "@/components/Button";
import { clearDrafts } from "@/lib/drafts";
import { signOut } from "../../actions";

type SignOutButtonProps = {
  action?: () => Promise<void>;
  variant?: ComponentProps<typeof Button>["variant"];
  children?: string;
};

export function SignOutButton({ action = signOut, variant = "danger", children = "Cerrar sesión" }: SignOutButtonProps) {
  return (
    <form action={action} onSubmit={clearDrafts} className="flex flex-col">
      <Button variant={variant} type="submit">
        {children}
      </Button>
    </form>
  );
}

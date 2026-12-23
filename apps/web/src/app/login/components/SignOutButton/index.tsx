"use client";

import { Button } from "@/components/Button";
import { clearDrafts } from "@/lib/drafts";
import { signOut } from "../../actions";

export function SignOutButton() {
  return (
    <form action={signOut} onSubmit={clearDrafts} className="flex flex-col">
      <Button variant="ghost" type="submit">
        Cerrar sesión
      </Button>
    </form>
  );
}

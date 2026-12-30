"use client";

import { type ComponentProps, startTransition, useState } from "react";
import { countUnsent, forgetUnsent } from "@/app/app/[businessId]/outbox/store";
import { canReach } from "@/app/app/[businessId]/outbox/transport";
import { Button } from "@/components/Button";
import { InlineMessage } from "@/components/InlineMessage";
import { clearDrafts } from "@/lib/drafts";
import { signOut } from "../../actions";
import { SignOutDialog } from "../SignOutDialog";

type SignOutButtonProps = {
  userId?: string;
  action?: () => Promise<void>;
  variant?: ComponentProps<typeof Button>["variant"];
  icon?: ComponentProps<typeof Button>["icon"];
  children?: string;
};

export function SignOutButton(props: SignOutButtonProps) {
  const { userId, action = signOut, variant = "ghost", icon, children = "Cerrar sesión" } = props;
  const [unsent, setUnsent] = useState(0);
  const [isLeaving, setIsLeaving] = useState(false);
  const [hasFailed, setHasFailed] = useState(false);

  async function leave() {
    if (!(await canReach())) return false;
    clearDrafts();
    if (userId) await forgetUnsent(userId).catch(() => null);
    startTransition(action);
    return true;
  }

  async function ask() {
    if (isLeaving) return;
    setHasFailed(false);
    const found = userId ? await countUnsent(userId) : 0;
    if (found > 0) return setUnsent(found);
    setIsLeaving(true);
    if (await leave()) return;
    setIsLeaving(false);
    setHasFailed(true);
  }

  return (
    <div className="flex flex-col">
      <Button variant={variant} icon={icon} loading={isLeaving && variant === "primary"} onClick={ask}>
        {children}
      </Button>
      {hasFailed && (
        <div className="mt-3">
          <InlineMessage tone="error" title="No pudimos cerrar la sesión.">
            Revisa tu conexión e inténtalo otra vez.
          </InlineMessage>
        </div>
      )}
      {unsent > 0 && <SignOutDialog unsent={unsent} onClose={() => setUnsent(0)} onLeave={leave} />}
    </div>
  );
}

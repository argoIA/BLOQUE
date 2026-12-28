import { Icon } from "@/components/Icon";
import type { SentInvitation } from "../../team";

const looks = {
  current: { color: "text-content-muted", icon: null },
  expired: { color: "font-medium text-warning", icon: "alert-warning" },
  failed: { color: "font-medium text-error", icon: "alert-error" },
} as const;

export function InvitationState({ state, when }: Pick<SentInvitation, "state" | "when">) {
  const { color, icon } = looks[state];

  return (
    <span className={`flex items-center gap-2 ${color}`}>
      {icon && <Icon name={icon} size={18} className="shrink-0" />}
      {when}
    </span>
  );
}

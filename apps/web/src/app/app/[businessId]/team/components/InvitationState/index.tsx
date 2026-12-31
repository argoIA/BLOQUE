import { Icon } from "@/components/Icon";
import type { SentInvitation } from "../../team";

const looks = {
  current: { box: "border-line-strong", text: "text-content", icon: "alert-info" },
  expired: { box: "border-warning", text: "text-warning", icon: "alert-warning" },
  failed: { box: "border-error", text: "text-error", icon: "alert-error" },
} as const;

export function InvitationState({ state, when, day }: Pick<SentInvitation, "state" | "when" | "day">) {
  const { box, text, icon } = looks[state];

  return (
    <span className={`inline-flex max-w-full gap-1.5 rounded-sm border p-2 text-[15px]/5 font-normal ${box}`}>
      <Icon name={icon} size={18} className={`mt-px shrink-0 ${text}`} />
      <span className="min-w-0">
        <span className={`block font-semibold ${text}`}>{when}</span>
        <span className="mt-0.5 block text-content-muted">{day}</span>
      </span>
    </span>
  );
}

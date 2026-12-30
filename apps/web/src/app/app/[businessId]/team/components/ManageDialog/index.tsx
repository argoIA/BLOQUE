import { Button } from "@/components/Button";
import { Dialog } from "@/components/Dialog";
import { Icon } from "@/components/Icon";
import { InlineMessage } from "@/components/InlineMessage";
import { Lines } from "@/components/Lines";
import { actionsFor, type MemberAction } from "../../memberActions";
import { fullName, roleNames, type TeamMember } from "../../team";

type ManageDialogProps = {
  businessName: string;
  member: TeamMember;
  onlyOwner: boolean;
  onPick: (action: MemberAction) => void;
  onClose: () => void;
};

export function ManageDialog({ businessName, member, onlyOwner, onPick, onClose }: ManageDialogProps) {
  return (
    <Dialog
      title={member.you ? "Tu acceso" : fullName(member)}
      onClose={onClose}
      footer={
        <Button variant="secondary" size="lg" onClick={onClose} className="sm:w-auto sm:px-6">
          Volver al equipo
        </Button>
      }
    >
      <p className="mt-1 text-base/6 wrap-anywhere text-content-muted">
        <Lines text={`${roleNames[member.role]}\n${member.email}`} />
      </p>
      {onlyOwner ? (
        <div className="mt-6">
          <InlineMessage tone="warning" title="Eres el único dueño.">
            Antes de pasar a vendedor o darte de baja, haz dueño a un vendedor o invita a otro dueño. Su invitación
            cuenta cuando la acepte.
          </InlineMessage>
        </div>
      ) : (
        <ul className="mt-6 flex flex-col gap-4">
          {actionsFor(member, businessName).map((action) => (
            <li key={action.name}>
              <button
                type="button"
                onClick={() => onPick(action)}
                className="flex w-full cursor-pointer items-center justify-between gap-4 rounded-sm border border-line-strong p-5 text-left hover:bg-surface-muted active:bg-line"
              >
                <span className="min-w-0 wrap-anywhere">
                  <span className="block text-base/6 font-semibold">{action.name}</span>
                  <span className="mt-1 block text-[15px]/5 text-content-muted">{action.description}</span>
                </span>
                <Icon name="arrow-right" size={20} className="shrink-0" />
              </button>
            </li>
          ))}
        </ul>
      )}
    </Dialog>
  );
}

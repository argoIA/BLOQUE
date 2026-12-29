import { Button } from "@/components/Button";
import { Dialog } from "@/components/Dialog";
import { InlineMessage } from "@/components/InlineMessage";
import { changeMember, leaveBusiness } from "../../actions";
import type { MemberAction } from "../../memberActions";
import type { TeamMember } from "../../team";
import { useTeamAction } from "../../useTeamAction";

type ChangeDialogProps = {
  businessId: string;
  member: TeamMember;
  action: MemberAction;
  onChanged: () => void;
  onOutdated: () => void;
  onBack: () => void;
  onClose: () => void;
};

export function ChangeDialog({ businessId, member, action, onChanged, onOutdated, onBack, onClose }: ChangeDialogProps) {
  const { run, failed, pending } = useTeamAction(onOutdated);
  const leaving = member.you && "status" in action.change;

  const save = () =>
    leaving ? leaveBusiness(businessId, member.id) : changeMember(businessId, member.id, action.change);

  return (
    <Dialog
      title={action.question}
      busy={pending}
      onClose={onClose}
      alert={
        failed && (
          <InlineMessage tone="error" title="No pudimos guardar el cambio.">
            Revisa tu conexión e inténtalo otra vez.
          </InlineMessage>
        )
      }
      footer={
        <>
          <Button
            variant={action.danger ? "danger" : "primary"}
            loading={pending}
            onClick={() => run(save, onChanged)}
            className="sm:w-auto sm:px-7"
          >
            {pending ? "Guardando…" : failed ? "Reintentar" : action.name}
          </Button>
          <Button
            variant="secondary"
            size="lg"
            icon="arrow-left"
            disabled={pending}
            onClick={onBack}
            className="sm:w-auto sm:px-6"
          >
            Volver
          </Button>
        </>
      }
    >
      <p className="mt-2 text-base/6 wrap-anywhere">{action.explanation}</p>
      {action.warning && (
        <div className="mt-6">
          <InlineMessage tone="warning" title={action.warning.title}>
            {action.warning.text}
          </InlineMessage>
        </div>
      )}
    </Dialog>
  );
}

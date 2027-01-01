import { useState } from "react";
import { flushSync } from "react-dom";
import { Button } from "@/components/Button";
import { Dialog } from "@/components/Dialog";
import { InlineMessage } from "@/components/InlineMessage";
import { SelectField } from "@/components/SelectField";
import { focusInvalid } from "@/lib/focusInvalid";
import { changeMember, leaveBusiness } from "../../actions";
import type { MemberAction } from "../../memberActions";
import { fullName, plural, type TeamMember } from "../../team";
import { useTeamAction } from "../../useTeamAction";

type ChangeDialogProps = {
  businessId: string;
  member: TeamMember;
  others: TeamMember[];
  action: MemberAction;
  onChanged: () => void;
  onOutdated: () => void;
  onBack: () => void;
  onClose: () => void;
};

export function ChangeDialog(props: ChangeDialogProps) {
  const { businessId, member, others, action, onChanged, onOutdated, onBack, onClose } = props;
  const { run, failed, pending } = useTeamAction(onOutdated);
  const leaving = member.you && "status" in action.change;

  const clients = "status" in action.change ? (member.clientCount ?? 0) : 0;
  const [receiver, setReceiver] = useState(
    () => others.find(({ you }) => you)?.id ?? (others.length === 1 ? others[0]!.id : ""),
  );
  const [error, setError] = useState<string>();
  const change = clients > 0 ? { status: "inactive" as const, clientsGoTo: receiver } : action.change;

  const save = () =>
    leaving ? leaveBusiness(businessId, member.id, change) : changeMember(businessId, member.id, change);

  function submit() {
    if (clients === 0 || receiver) return run(save, onChanged);
    flushSync(() => setError("Elige quién los atiende."));
    focusInvalid();
  }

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
            onClick={submit}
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
      {clients > 0 && (
        <div className="mt-6 flex flex-col gap-6">
          <InlineMessage
            tone="warning"
            title={`${member.you ? "Atiendes" : `${member.firstName} atiende`} a ${plural(clients, "cliente", "clientes")}.`}
          >
            Alguien tiene que seguir con {clients === 1 ? "él" : "ellos"}. Verá también sus pedidos anteriores.
          </InlineMessage>
          <SelectField
            label={clients === 1 ? "¿Quién lo atiende ahora?" : "¿Quién los atiende ahora?"}
            placeholder="Elige a una persona"
            options={others.map((one) => ({ value: one.id, name: one.you ? `${fullName(one)} (tú)` : fullName(one) }))}
            value={receiver}
            error={error}
            onChange={(event) => {
              setReceiver(event.target.value);
              setError(undefined);
            }}
          />
        </div>
      )}
    </Dialog>
  );
}

import { Button } from "@/components/Button";
import { Dialog } from "@/components/Dialog";
import { InlineMessage } from "@/components/InlineMessage";
import { inviteMembers } from "../../actions";
import { invitationCount, plural, type InvitationResult, type NewInvitation } from "../../team";
import { useTeamAction } from "../../useTeamAction";
import { InvitedTable } from "../InvitedTable";

type ConfirmDialogProps = {
  businessId: string;
  businessName: string;
  invitations: NewInvitation[];
  onSent: (results: InvitationResult[]) => void;
  onOutdated: () => void;
  onEdit?: () => void;
  onClose: () => void;
};

export function ConfirmDialog(props: ConfirmDialogProps) {
  const { businessId, businessName, invitations, onSent, onOutdated, onEdit, onClose } = props;
  const { run, failed, pending } = useTeamAction(onOutdated);

  const count = invitations.length;
  const one = count === 1;
  const owners = invitations.filter(({ role }) => role === "owner").length;
  const sellers = count - owners;
  const summary = [
    ...(owners ? [plural(owners, "dueño", "dueños")] : []),
    ...(sellers ? [plural(sellers, "vendedor", "vendedores")] : []),
  ].join(" y ");

  return (
    <Dialog
      title={`¿Seguro que quieres enviar ${one ? "esta invitación" : `estas ${count} invitaciones`}?`}
      wide
      busy={pending}
      onClose={onClose}
      alert={
        failed && (
          <InlineMessage tone="error" title={`No pudimos enviar ${one ? "la invitación" : "las invitaciones"}.`}>
            Revisa tu conexión e inténtalo otra vez.{onEdit && " Tu lista sigue aquí."}
          </InlineMessage>
        )
      }
      footer={
        <>
          <Button
            loading={pending}
            onClick={() => run(() => inviteMembers(businessId, invitations), onSent)}
            className="sm:w-auto sm:px-7"
          >
            {pending ? "Enviando…" : failed ? "Reintentar" : `Enviar ${invitationCount(count)}`}
          </Button>
          <Button
            variant="secondary"
            size="lg"
            icon="arrow-left"
            disabled={pending}
            onClick={onEdit ?? onClose}
            className="sm:w-auto sm:px-6"
          >
            {onEdit ? "Volver a editar" : "Volver al equipo"}
          </Button>
        </>
      }
    >
      <p className="mt-2 text-base/6">
        {one ? "Esta persona recibirá" : "Cada persona recibirá"} un correo para unirse a {businessName}.{" "}
        <strong className="font-semibold">
          {one ? "Revisa que el correo y el rol estén bien." : "Revisa que los correos y los roles estén bien."}
        </strong>
      </p>
      <div className="mt-6">
        <InvitedTable invitations={invitations} />
      </div>
      <p className="mt-4 text-[15px]/[22px] text-content-muted">En total: {summary}.</p>
      {owners > 0 && (
        <div className="mt-6">
          <InlineMessage tone="warning" title={`Vas a invitar a ${plural(owners, "dueño", "dueños")}.`}>
            {owners === 1
              ? "Tendrá acceso a todo el negocio. Si acepta, no podrás quitarle ese acceso."
              : "Tendrán acceso a todo el negocio. Si aceptan, no podrás quitarles ese acceso."}
          </InlineMessage>
        </div>
      )}
    </Dialog>
  );
}

import { Button } from "@/components/Button";
import { Dialog } from "@/components/Dialog";
import { InlineMessage } from "@/components/InlineMessage";
import { cancelInvitation } from "../../actions";
import type { SentInvitation } from "../../team";
import { useTeamAction } from "../../useTeamAction";

type CancelDialogProps = {
  businessId: string;
  businessName: string;
  invitation: SentInvitation;
  onCancelled: () => void;
  onOutdated: () => void;
  onClose: () => void;
};

export function CancelDialog(props: CancelDialogProps) {
  const { businessId, businessName, invitation, onCancelled, onOutdated, onClose } = props;
  const { run, failed, pending } = useTeamAction(onOutdated);

  return (
    <Dialog
      title="¿Cancelar esta invitación?"
      busy={pending}
      onClose={onClose}
      alert={
        failed && (
          <InlineMessage tone="error" title="No pudimos cancelar la invitación.">
            Revisa tu conexión e inténtalo otra vez.
          </InlineMessage>
        )
      }
      footer={
        <>
          <Button
            loading={pending}
            onClick={() => run(() => cancelInvitation(businessId, invitation.id), onCancelled)}
            className="sm:w-auto sm:px-7"
          >
            {pending ? "Cancelando…" : failed ? "Reintentar" : "Cancelar invitación"}
          </Button>
          <Button variant="secondary" size="lg" disabled={pending} onClick={onClose} className="sm:w-auto sm:px-6">
            Volver al equipo
          </Button>
        </>
      }
    >
      <p className="mt-2 text-base/6 wrap-anywhere">
        {invitation.state === "expired" ? (
          <>
            La invitación de <strong className="font-semibold">{invitation.email}</strong> ya caducó. Al cancelarla,
            sale de la lista.
          </>
        ) : (
          <>
            <strong className="font-semibold">{invitation.email}</strong> ya no podrá unirse a {businessName}.
          </>
        )}
        {invitation.state === "current" &&
          " El correo que recibió no se borra, pero su invitación dejará de servir."}
      </p>
    </Dialog>
  );
}

import { Button } from "@/components/Button";
import { EmailText } from "@/components/EmailText";
import { Table } from "@/components/Table";
import { actionCell, cellDetail, headCell, rowTitle, wideCell } from "@/components/Table/cell";
import { roleNames, type SentInvitation } from "../../team";
import { InvitationState } from "../InvitationState";

type PendingTableProps = {
  invitations: SentInvitation[];
  onResend: (invitation: SentInvitation) => void;
  onCancel: (invitation: SentInvitation) => void;
};

const columns = [
  { name: "Invitación", className: "" },
  { name: "Estado", className: "w-[31%]" },
  { name: <span className="sr-only">Acciones</span>, className: "w-66", align: "right" as const },
];

export function PendingTable({ invitations, onResend, onCancel }: PendingTableProps) {
  return (
    <Table label="Invitaciones pendientes" columns={columns} isStacked>
      {invitations.map((invitation) => {
        const { id, email, role, state, when, day } = invitation;
        const actions = (
          <span className="flex flex-wrap gap-2 lg:justify-end">
            {state !== "current" && (
              <Button
                size="md"
                aria-label={`Reenviar invitación a ${email}`}
                onClick={() => onResend(invitation)}
                className="whitespace-nowrap"
              >
                Reenviar
              </Button>
            )}
            <Button
              variant="secondary"
              aria-label={`Cancelar invitación a ${email}`}
              onClick={() => onCancel(invitation)}
              className="whitespace-nowrap"
            >
              Cancelar
            </Button>
          </span>
        );

        return (
          <tbody key={id}>
            <tr>
              <th scope="row" className={`${headCell} max-lg:pb-0`}>
                <span className={rowTitle}>
                  <EmailText email={email} />
                </span>
                <span className={`${cellDetail} text-content-muted`}>{roleNames[role]}</span>
                <span className={`${cellDetail} lg:hidden`}>
                  <InvitationState state={state} when={when} day={day} />
                </span>
              </th>
              <td className={wideCell}>
                <InvitationState state={state} when={when} day={day} />
              </td>
              <td className={`${actionCell} max-lg:hidden`}>{actions}</td>
            </tr>
            <tr className="lg:hidden">
              <td className="bg-surface px-4 pt-6 pb-8">{actions}</td>
            </tr>
          </tbody>
        );
      })}
    </Table>
  );
}

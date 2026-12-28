import { Button } from "@/components/Button";
import { Table } from "@/components/Table";
import { cell } from "@/components/Table/cell";
import { roleNames, type SentInvitation } from "../../team";
import { EmailText } from "../EmailText";
import { InvitationState } from "../InvitationState";

type PendingTableProps = {
  invitations: SentInvitation[];
  onResend: (invitation: SentInvitation) => void;
  onCancel: (invitation: SentInvitation) => void;
};

const columns = [
  { name: "Correo", className: "w-[70%] lg:w-[34%]" },
  { name: "Rol", className: "w-[30%] max-lg:text-right lg:w-[14%]" },
  { name: "Estado", className: "max-lg:hidden lg:w-[24%]" },
  { name: "Acciones", className: "max-lg:hidden lg:w-[28%]" },
];

export function PendingTable({ invitations, onResend, onCancel }: PendingTableProps) {
  return (
    <Table label="Invitaciones pendientes" columns={columns}>
      {invitations.map((invitation) => {
        const { id, email, role, state, when } = invitation;
        const actions = (
          <span className="flex flex-wrap gap-2">
            {state !== "current" && (
              <Button
                size="md"
                aria-label={`Reenviar invitación a ${email}`}
                onClick={() => onResend(invitation)}
                className="max-lg:flex-1"
              >
                Reenviar
              </Button>
            )}
            {state !== "expired" && (
              <Button
                variant="secondary"
                aria-label={`Cancelar invitación a ${email}`}
                onClick={() => onCancel(invitation)}
                className="max-lg:flex-1"
              >
                Cancelar
              </Button>
            )}
          </span>
        );

        return (
          <tbody key={id}>
            <tr>
              <th scope="row" className={`${cell} max-lg:pr-2 max-lg:pb-0`}>
                <span className="block font-semibold">
                  <EmailText email={email} />
                </span>
                <span className="block text-sm/5 lg:hidden">
                  <InvitationState state={state} when={when} />
                </span>
              </th>
              <td className={`${cell} max-lg:pb-0 max-lg:pl-0 max-lg:text-right`}>{roleNames[role]}</td>
              <td className={`${cell} max-lg:hidden`}>
                <InvitationState state={state} when={when} />
              </td>
              <td className={`${cell} max-lg:hidden`}>{actions}</td>
            </tr>
            <tr className="lg:hidden">
              <td colSpan={2} className="bg-surface px-3 pt-3 pb-4">
                {actions}
              </td>
            </tr>
          </tbody>
        );
      })}
    </Table>
  );
}

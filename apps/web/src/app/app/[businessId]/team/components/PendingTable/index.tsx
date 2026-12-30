import { Button } from "@/components/Button";
import { EmailText } from "@/components/EmailText";
import { Table } from "@/components/Table";
import { cell, cellDetail, endAligned } from "@/components/Table/cell";
import { roleNames, type SentInvitation } from "../../team";
import { InvitationState } from "../InvitationState";

type PendingTableProps = {
  invitations: SentInvitation[];
  onResend: (invitation: SentInvitation) => void;
  onCancel: (invitation: SentInvitation) => void;
};

const columns = [
  { name: "Correo", className: "w-[64%] lg:w-[26%] xl:w-[32%]" },
  { name: "Rol", className: "w-[36%] lg:w-[16.5%] xl:w-[17%]", align: "end" as const },
  { name: "Estado", className: "hidden lg:table-cell lg:w-[22.5%] xl:w-[23%]" },
  { name: "Acciones", className: "hidden lg:table-cell lg:w-[35%] xl:w-[28%]" },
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
                className="flex-1 whitespace-nowrap lg:flex-initial lg:px-3 xl:px-4"
              >
                Reenviar
              </Button>
            )}
            <Button
              variant="secondary"
              aria-label={`Cancelar invitación a ${email}`}
              onClick={() => onCancel(invitation)}
              className="flex-1 whitespace-nowrap lg:flex-initial lg:px-3 xl:px-4"
            >
              Cancelar
            </Button>
          </span>
        );

        return (
          <tbody key={id}>
            <tr>
              <th scope="row" className={`${cell} pr-2 pb-0 text-left lg:pb-6`}>
                <span className="block font-semibold">
                  <EmailText email={email} />
                </span>
                <span className={`${cellDetail} lg:hidden`}>
                  <InvitationState state={state} when={when} />
                </span>
              </th>
              <td className={`${cell} pb-0 pl-0 whitespace-nowrap lg:pb-6 ${endAligned}`}>{roleNames[role]}</td>
              <td className={`${cell} hidden lg:table-cell`}>
                <InvitationState state={state} when={when} />
              </td>
              <td className={`${cell} hidden lg:table-cell`}>{actions}</td>
            </tr>
            <tr className="lg:hidden">
              <td colSpan={2} className="bg-surface px-3 pt-5 pb-6">
                {actions}
              </td>
            </tr>
          </tbody>
        );
      })}
    </Table>
  );
}

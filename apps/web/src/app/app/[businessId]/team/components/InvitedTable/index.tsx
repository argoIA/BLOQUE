import { EmailText } from "@/components/EmailText";
import { Table } from "@/components/Table";
import { cell, cellDetail, endAligned } from "@/components/Table/cell";
import { suggestEmail } from "@/lib/emailTypos";
import { roleNames, type NewInvitation } from "../../team";

const columns = [
  { name: "Correo", className: "w-[64%]" },
  { name: "Rol", className: "w-[36%]", align: "end" as const },
];

export function InvitedTable({ invitations }: { invitations: NewInvitation[] }) {
  const sorted = [
    ...invitations.filter(({ role }) => role === "owner"),
    ...invitations.filter(({ role }) => role === "seller"),
  ];

  return (
    <Table label="Invitaciones por enviar" columns={columns}>
      {sorted.map(({ id, email, role }) => {
        const suggestion = suggestEmail(email);

        return (
          <tbody key={id}>
            <tr>
              <th scope="row" className={`${cell} pr-2 text-left`}>
                <span className="block font-semibold">
                  <EmailText email={email} />
                </span>
                {suggestion && (
                  <span className={`${cellDetail} text-warning`}>Revisa este correo: ¿es {suggestion}?</span>
                )}
              </th>
              <td className={`${cell} pl-0 whitespace-nowrap ${endAligned}`}>{roleNames[role]}</td>
            </tr>
          </tbody>
        );
      })}
    </Table>
  );
}

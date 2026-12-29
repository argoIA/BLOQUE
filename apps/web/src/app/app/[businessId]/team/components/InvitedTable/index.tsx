import { Table } from "@/components/Table";
import { cell } from "@/components/Table/cell";
import { suggestEmail } from "@/lib/emailTypos";
import { roleNames, type NewInvitation } from "../../team";
import { EmailText } from "../EmailText";

const columns = [
  { name: "Correo", className: "w-[70%]" },
  { name: "Rol", className: "w-[30%] max-lg:text-right" },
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
              <th scope="row" className={`${cell} max-lg:pr-2`}>
                <span className="block font-semibold">
                  <EmailText email={email} />
                </span>
                {suggestion && (
                  <span className="block text-sm/5 text-warning">Revisa este correo: ¿es {suggestion}?</span>
                )}
              </th>
              <td className={`${cell} max-lg:pl-0 max-lg:text-right`}>{roleNames[role]}</td>
            </tr>
          </tbody>
        );
      })}
    </Table>
  );
}

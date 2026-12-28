import { Avatar } from "@/components/Avatar";
import { initialsOf } from "@/components/Avatar/initials";
import { Button } from "@/components/Button";
import { Table } from "@/components/Table";
import { cell } from "@/components/Table/cell";
import { fullName, roleNames, type TeamMember } from "../../team";
import { EmailText } from "../EmailText";

type MemberTableProps = { members: TeamMember[]; onManage?: (member: TeamMember) => void };

export function MemberTable({ members, onManage }: MemberTableProps) {
  const columns = [
    {
      name: (
        <>
          <span className="lg:hidden">Miembro</span>
          <span className="max-lg:hidden">Nombre</span>
        </>
      ),
      className: `w-[72%] ${onManage ? "lg:w-[32%]" : "lg:w-[38%]"}`,
    },
    { name: "Correo", className: `max-lg:hidden ${onManage ? "lg:w-[32%]" : "lg:w-[40%]"}` },
    { name: "Rol", className: `w-[28%] max-lg:text-right ${onManage ? "lg:w-[16%]" : "lg:w-[22%]"}` },
    ...(onManage ? [{ name: "Acciones", className: "max-lg:hidden lg:w-[20%]" }] : []),
  ];

  return (
    <Table label="Miembros" columns={columns}>
      {members.map((member) => {
        const manageable = onManage && (member.you || member.role === "seller");
        const manage = manageable && (
          <Button
            variant="secondary"
            aria-label={member.you ? "Gestionar tu acceso" : `Gestionar a ${fullName(member)}`}
            onClick={() => onManage(member)}
            className="max-lg:w-full"
          >
            Gestionar
          </Button>
        );

        return (
          <tbody key={member.id}>
            <tr>
              <th scope="row" className={`${cell} max-lg:pr-2`}>
                <span className="flex items-center gap-3">
                  <Avatar initials={initialsOf(member.firstName, member.lastName)} color={member.profileColor} />
                  <span className="min-w-0">
                    <span className="block font-semibold">
                      {fullName(member)}
                      {member.you && <span className="font-normal text-content-muted"> (tú)</span>}
                    </span>
                    <span className="block text-sm/5 text-content-muted lg:hidden">
                      <EmailText email={member.email} />
                    </span>
                  </span>
                </span>
              </th>
              <td className={`${cell} text-content-muted max-lg:hidden`}>{member.email}</td>
              <td className={`${cell} max-lg:pl-0 max-lg:text-right`}>{roleNames[member.role]}</td>
              {onManage && <td className={`${cell} max-lg:hidden`}>{manage}</td>}
            </tr>
            {manage && (
              <tr className="lg:hidden">
                <td colSpan={2} className="bg-surface px-3 pb-4">
                  {manage}
                </td>
              </tr>
            )}
          </tbody>
        );
      })}
    </Table>
  );
}

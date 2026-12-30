import { Avatar } from "@/components/Avatar";
import { initialsOf } from "@/components/Avatar/initials";
import { Button } from "@/components/Button";
import { EmailText } from "@/components/EmailText";
import { Table } from "@/components/Table";
import { cell, cellDetail, endAligned } from "@/components/Table/cell";
import { firstNameOf } from "@/lib/shortName";
import { fullName, roleNames, type TeamMember } from "../../team";

type MemberTableProps = { members: TeamMember[]; onManage?: (member: TeamMember) => void };

export function MemberTable({ members, onManage }: MemberTableProps) {
  const columns = [
    {
      name: (
        <>
          <span className="lg:hidden">Miembro</span>
          <span className="hidden lg:inline">Nombre</span>
        </>
      ),
      className: onManage ? "lg:w-[28%]" : "w-[64%] lg:w-[38%]",
    },
    { name: "Correo", className: `hidden lg:table-cell ${onManage ? "lg:w-[31%]" : "lg:w-[40%]"}` },
    onManage
      ? { name: "Rol", className: "hidden lg:table-cell lg:w-[17%]" }
      : { name: "Rol", className: "w-[36%] lg:w-[22%]", align: "end" as const },
    ...(onManage ? [{ name: <span className="sr-only lg:not-sr-only">Acciones</span>, className: "w-15 lg:w-[24%]", align: "end" as const }] : []),
  ];

  return (
    <Table label="Miembros" columns={columns}>
      {members.map((member) => {
        const manageable = onManage && (member.you || member.role === "seller");
        const ownsRole = onManage && !manageable && (
          <>Solo {firstNameOf(member.firstName)} puede cambiar su rol</>
        );
        const manage = manageable ? (
          <Button
            variant="secondary"
            mobileIcon="gear"
            aria-label={member.you ? "Gestionar tu acceso" : `Gestionar a ${fullName(member)}`}
            onClick={() => onManage(member)}
          >
            Gestionar
          </Button>
        ) : (
          <span className="hidden text-sm/5 text-content-muted lg:block">{ownsRole}</span>
        );

        return (
          <tbody key={member.id}>
            <tr>
              <th scope="row" className={`${cell} pr-2 text-left`}>
                <span className="flex items-center gap-3">
                  <Avatar initials={initialsOf(member.firstName, member.lastName)} color={member.profileColor} />
                  <span className="min-w-0">
                    <span className="block font-semibold">
                      {fullName(member)}
                      {member.you && <span className="font-normal text-content-muted"> (tú)</span>}
                    </span>
                    <span className={`${cellDetail} text-content-muted lg:hidden`}>
                      {onManage ? roleNames[member.role] : <EmailText email={member.email} />}
                    </span>
                    {ownsRole && (
                      <span className={`${cellDetail} text-content-muted lg:hidden`}>{ownsRole}</span>
                    )}
                  </span>
                </span>
              </th>
              <td className={`${cell} hidden text-content-muted lg:table-cell`}>
                <EmailText email={member.email} />
              </td>
              <td className={`${cell} whitespace-nowrap ${onManage ? "hidden lg:table-cell" : `pl-0 ${endAligned}`}`}>
                {roleNames[member.role]}
              </td>
              {onManage && <td className={`${cell} pl-0 ${endAligned}`}>{manage}</td>}
            </tr>
          </tbody>
        );
      })}
    </Table>
  );
}

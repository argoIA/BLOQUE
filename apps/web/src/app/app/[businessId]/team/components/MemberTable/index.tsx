import { Avatar } from "@/components/Avatar";
import { initialsOf } from "@/components/Avatar/initials";
import { Button } from "@/components/Button";
import { EmailText } from "@/components/EmailText";
import { Table } from "@/components/Table";
import { actionCell, cellDetail, headCell, rowTitle, wideCell } from "@/components/Table/cell";
import { firstNameOf } from "@/lib/shortName";
import { fullName, roleNames, type TeamMember } from "../../team";

type MemberTableProps = { members: TeamMember[]; onManage?: (member: TeamMember) => void };

export function MemberTable({ members, onManage }: MemberTableProps) {
  const columns = [
    { name: "Miembro", className: "" },
    { name: "Rol", className: onManage ? "w-[34%]" : "w-[30%]" },
    ...(onManage ? [{ name: <span className="sr-only">Acciones</span>, className: "w-36", align: "right" as const }] : []),
  ];

  return (
    <Table label="Miembros" columns={columns} isStacked>
      {members.map((member) => {
        const isManageable = member.you || member.role === "seller";
        const role = (
          <>
            {roleNames[member.role]}
            {onManage && !isManageable && (
              <span className={`${cellDetail} text-content-muted`}>
                Solo {firstNameOf(member.firstName)} puede cambiar su rol
              </span>
            )}
          </>
        );

        return (
          <tbody key={member.id}>
            <tr>
              <th scope="row" className={headCell}>
                <span className="flex gap-3">
                  <Avatar initials={initialsOf(member.firstName, member.lastName)} color={member.profileColor} />
                  <span className="min-w-0">
                    <span className={rowTitle}>
                      {fullName(member)}
                      {member.you && <span className="font-normal"> (tú)</span>}
                    </span>
                    <span className={`${cellDetail} text-content-muted ${onManage ? "max-lg:hidden" : ""}`}>
                      <EmailText email={member.email} />
                    </span>
                    <span className={`${cellDetail} lg:hidden`}>{role}</span>
                  </span>
                </span>
              </th>
              <td className={wideCell}>{role}</td>
              {onManage && (
                <td className={actionCell}>
                  {isManageable && (
                    <Button
                      variant="secondary"
                      mobileIcon="gear"
                      aria-label={member.you ? "Gestionar tu acceso" : `Gestionar a ${fullName(member)}`}
                      onClick={() => onManage(member)}
                    >
                      Gestionar
                    </Button>
                  )}
                </td>
              )}
            </tr>
          </tbody>
        );
      })}
    </Table>
  );
}

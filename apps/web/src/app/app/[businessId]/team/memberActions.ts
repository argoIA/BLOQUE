import { fullName, type MemberChange, type Notice, type TeamMember } from "./team";

export type MemberAction = {
  name: string;
  description: string;
  question: string;
  explanation: string;
  warning?: { title: string; text: string };
  danger?: boolean;
  change: MemberChange;
  notice: Notice | null;
};

const done = (title: string, text: string): Notice => ({ tone: "success", title, text });

export function actionsFor(member: TeamMember, businessName: string): MemberAction[] {
  const name = fullName(member);

  if (member.you) {
    return [
      {
        name: "Pasar a vendedor",
        description: "Dejarás de gestionar el negocio y el equipo.",
        question: "¿Pasar a vendedor?",
        explanation: "Dejarás de gestionar el negocio y el equipo desde este momento.",
        warning: {
          title: "No podrás deshacerlo por tu cuenta.",
          text: "Solo otro dueño podrá volver a hacerte dueño.",
        },
        change: { role: "seller" },
        notice: done("Ahora eres vendedor.", "Ya no gestionas el negocio ni el equipo."),
      },
      {
        name: "Darme de baja",
        description: `Dejarás de tener acceso a ${businessName}.`,
        question: `¿Darte de baja de ${businessName}?`,
        explanation: "Dejarás de tener acceso desde este momento. Lo que hiciste sigue a tu nombre.",
        warning: { title: "No podrás volver por tu cuenta.", text: "Otro dueño tendrá que invitarte." },
        danger: true,
        change: { status: "inactive" },
        notice: null,
      },
    ];
  }

  return [
    {
      name: "Hacer dueño",
      description: "Podrá gestionar el negocio y el equipo.",
      question: `¿Hacer dueño a ${name}?`,
      explanation: "Podrá ver y cambiar todo el negocio y gestionar el equipo desde este momento.",
      warning: {
        title: "No podrás quitarle este rol.",
        text: `Solo ${member.firstName} podrá dejar de ser dueño.`,
      },
      change: { role: "owner" },
      notice: done(`${name} ahora es dueño.`, "Ya puede gestionar el negocio y el equipo."),
    },
    {
      name: "Dar de baja",
      description: `Dejará de tener acceso a ${businessName}.`,
      question: `¿Dar de baja a ${name}?`,
      explanation: `Dejará de tener acceso a ${businessName} desde este momento. Lo que hizo sigue a su nombre. Para que vuelva, tendrás que enviarle otra invitación.`,
      danger: true,
      change: { status: "inactive" },
      notice: done(`Diste de baja a ${name}.`, `Ya no tiene acceso a ${businessName}.`),
    },
  ];
}

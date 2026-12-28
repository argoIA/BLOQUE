import { invitationCount, plural, type InvitationResult, type Notice } from "./team";

export const outdatedNotice: Notice = {
  tone: "warning",
  title: "El equipo cambió mientras tanto.",
  text: "Ya ves los datos al día. Revísalos e inténtalo otra vez.",
};

export const cancelledNotice = (email: string): Notice => ({
  tone: "success",
  title: "Cancelaste la invitación.",
  text: `${email} ya no podrá unirse con ella.`,
});

export function sentNotice(results: InvitationResult[]): Notice {
  const count = (outcome: InvitationResult["outcome"]) => results.filter((result) => result.outcome === outcome).length;
  const sent = count("sent");
  const failed = count("failed");
  const skipped = results.length - sent - failed;

  return {
    tone: failed || skipped ? "warning" : "success",
    title: sent ? `Enviamos ${invitationCount(sent)}.` : "No enviamos ninguna invitación.",
    text: [
      sent === 1 && "Caduca en 7 días.",
      sent > 1 && "Caducan en 7 días.",
      failed && `${plural(failed, "no se pudo enviar", "no se pudieron enviar")}. Puedes reenviar desde la tabla.`,
      skipped && `${plural(skipped, "persona ya tenía", "personas ya tenían")} invitación o acceso.`,
    ]
      .filter(Boolean)
      .join(" "),
  };
}

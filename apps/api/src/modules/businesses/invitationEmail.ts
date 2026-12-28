import type { Mail } from "../../lib/mail.ts";
import type { NewInvitation } from "./invitation.ts";

const roleNames = { owner: "dueño", seller: "vendedor" };
const entities: Record<string, string> = { "&": "&amp;", "<": "&lt;", ">": "&gt;", '"': "&quot;", "'": "&#39;" };

const escapeHtml = (text: string) => text.replace(/[&<>"']/g, (character) => entities[character] ?? character);

export function invitationEmail(invitation: NewInvitation, businessName: string, webUrl: string): Mail {
  const title = `${businessName} te invita como ${roleNames[invitation.role]}`;
  const link = `${webUrl}/invitations/${invitation.id}`;
  const instructions = `Entra con este correo: ${invitation.email}. La invitación vence en 7 días.`;
  const ignore = "Si no conoces este negocio, ignora este correo.";

  return {
    to: invitation.email,
    subject: title,
    text: [title, instructions, `Ver la invitación: ${link}`, ignore].join("\n\n"),
    html: `<!doctype html>
<html lang="es">
  <body style="margin: 0; padding: 32px 24px; font-family: Arial, sans-serif; color: #1d2023; background: #ffffff">
    <h1 style="margin: 0 0 8px; font-size: 24px; line-height: 32px">${escapeHtml(title)}</h1>
    <p style="margin: 0 0 24px; font-size: 16px; line-height: 24px">${escapeHtml(instructions)}</p>
    <p style="margin: 0 0 24px; font-size: 16px; line-height: 24px"><a href="${escapeHtml(link)}" style="color: #1d2023; font-weight: bold">Ver la invitación</a></p>
    <p style="margin: 0; font-size: 14px; line-height: 20px; color: #5b6167">${ignore}</p>
  </body>
</html>`,
  };
}

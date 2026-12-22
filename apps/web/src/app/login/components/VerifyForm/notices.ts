export const notices = {
  sent: { tone: "success", title: "Te enviamos otro código.", text: "Usa el más reciente, el anterior ya no sirve." },
  "send-failed": {
    tone: "error",
    title: "No pudimos enviar el código.",
    text: "Revisa tu conexión e inténtalo otra vez.",
  },
  "too-many-codes": {
    tone: "error",
    title: "Se pidieron demasiados códigos.",
    text: "Espera unos minutos e inténtalo otra vez.",
  },
  "verify-failed": {
    tone: "error",
    title: "No pudimos comprobar el código.",
    text: "Revisa tu conexión e inténtalo otra vez.",
  },
  "too-many-attempts": {
    tone: "error",
    title: "Hubo demasiados intentos.",
    text: "Espera unos minutos e inténtalo otra vez.",
  },
} as const;

export type Notice = keyof typeof notices;

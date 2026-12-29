import { EmailText } from "@/components/EmailText";
import { State } from "../State";

export function EmailTextPreview() {
  return (
    <State name="default">
      <p className="w-60">
        <EmailText email="administracion.compras.distribuidora@example.com" />
      </p>
    </State>
  );
}

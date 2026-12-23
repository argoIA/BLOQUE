import { signOut } from "@/app/login/actions";
import { Button } from "@/components/Button";

export function SessionFooter({ email }: { email: string }) {
  return (
    <form action={signOut} className="mt-4 flex flex-col text-sm/5 text-content-muted">
      <p>
        Entraste como <strong className="font-semibold wrap-anywhere text-content">{email}</strong>
      </p>
      <Button variant="ghost" type="submit">
        Cerrar sesión
      </Button>
    </form>
  );
}

import { SignOutButton } from "@/app/login/components/SignOutButton";

export function SessionFooter({ email }: { email: string }) {
  return (
    <div className="mt-4 flex flex-col text-sm/5 text-content-muted">
      <p>
        Entraste como <strong className="font-semibold wrap-anywhere text-content">{email}</strong>
      </p>
      <div className="-mx-3">
        <SignOutButton />
      </div>
    </div>
  );
}

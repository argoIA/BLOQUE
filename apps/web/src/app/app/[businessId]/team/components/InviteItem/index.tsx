import { Button } from "@/components/Button";
import { Icon } from "@/components/Icon";
import { IconButton } from "@/components/IconButton";
import { Select } from "@/components/Select";
import { suggestEmail } from "@/lib/emailTypos";
import { roleNames, type NewInvitation, type Role } from "../../team";

type InviteItemProps = {
  item: NewInvitation;
  onRole: (role: Role) => void;
  onRemove: () => void;
  onCorrect: (email: string) => void;
};

export function InviteItem({ item: { email, role }, onRole, onRemove, onCorrect }: InviteItemProps) {
  const suggestion = suggestEmail(email);

  return (
    <li className={`border-b border-line ${suggestion ? "py-3" : ""}`}>
      <div className={suggestion ? "-mx-3 rounded-sm bg-surface-muted px-3 py-7" : "py-7"}>
        <div className="grid grid-cols-[minmax(0,1fr)_auto] items-center gap-x-2 sm:grid-cols-[minmax(0,1fr)_auto_auto] sm:gap-x-4">
          <span className="text-base/[22px] font-semibold wrap-anywhere">{email}</span>
          <Select
            label={`Rol de ${email}`}
            options={roleNames}
            value={role}
            onChange={(event) => onRole(event.target.value as Role)}
            className="order-last col-span-full mt-2 w-37.5 sm:order-none sm:col-auto sm:mt-0"
          />
          <IconButton
            label={`Quitar ${email}`}
            title="Quitar"
            icon="close"
            onClick={onRemove}
            className="-mr-3 text-content-muted"
          />
          {suggestion && (
            <div className="col-span-full mb-2 flex flex-wrap items-center gap-x-4 sm:mb-0">
              <p className="mt-1 flex gap-2 text-sm/5 text-warning sm:mt-3">
                <Icon name="alert-warning" size={18} className="mt-px shrink-0" />
                <span className="min-w-0 wrap-anywhere">¿Quisiste decir {suggestion}?</span>
              </p>
              <Button
                variant="secondary"
                aria-label={`Corregir correo: ${email} por ${suggestion}`}
                onClick={() => onCorrect(suggestion)}
                className="mt-3 w-full sm:w-auto"
              >
                Corregir correo
              </Button>
            </div>
          )}
        </div>
      </div>
    </li>
  );
}

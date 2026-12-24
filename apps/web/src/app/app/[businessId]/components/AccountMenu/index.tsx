import { SignOutButton } from "@/app/login/components/SignOutButton";
import { Avatar } from "@/components/Avatar";
import { initialsOf } from "@/components/Avatar/initials";
import type { ProfileColor } from "@/components/Avatar/profileColors";

type AccountMenuProps = { firstName: string; lastName: string; profileColor: ProfileColor; email: string };

export function AccountMenu({ firstName, lastName, profileColor, email }: AccountMenuProps) {
  return (
    <>
      <button
        type="button"
        popoverTarget="account"
        className="flex size-12 shrink-0 cursor-pointer items-center justify-center rounded-sm hover:bg-surface-muted lg:-mr-1"
      >
        <Avatar initials={initialsOf(firstName, lastName)} color={profileColor} />
        <span className="sr-only">
          Cuenta de {firstName} {lastName}
        </span>
      </button>
      <div
        id="account"
        popover="auto"
        className="absolute inset-auto top-19 right-4 w-70 max-w-[calc(100vw-2rem)] rounded-sm border border-line bg-surface p-1.5 text-content shadow-[0_8px_24px_rgb(29_32_35/0.16)] lg:top-22 lg:right-12"
      >
        <p className="px-3 pt-3 text-base/[22px] font-semibold wrap-anywhere">
          {firstName} {lastName}
        </p>
        <p className="mt-1 mb-3 px-3 text-sm/5 wrap-anywhere text-content-muted">{email}</p>
        <SignOutButton />
      </div>
    </>
  );
}

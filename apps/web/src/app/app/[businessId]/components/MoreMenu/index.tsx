import Link from "next/link";
import { Icon } from "@/components/Icon";
import { sectionsOf } from "../AppNavigation/sections";
import { PageTitle } from "../PageTitle";

export function MoreMenu({ businessId }: { businessId: string }) {
  return (
    <>
      <PageTitle>Más</PageTitle>
      <ul className="mt-8 rounded-sm bg-surface-subtle p-2 lg:max-w-100">
        {sectionsOf(businessId)
          .filter(({ isInMore }) => isInMore)
          .map(({ href, label, icon }) => (
            <li key={href} className="bg-surface not-last:border-b not-last:border-line">
              <Link
                href={href}
                className="flex min-h-18 items-center gap-4 px-4 text-[1.0625rem]/6 font-semibold hover:bg-surface-muted active:bg-line"
              >
                <Icon name={icon} size={24} className="shrink-0" />
                <span className="flex-1">{label}</span>
                <Icon name="arrow-right" className="shrink-0" />
              </Link>
            </li>
          ))}
      </ul>
    </>
  );
}

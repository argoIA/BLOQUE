"use client";

import { usePathname } from "next/navigation";
import { Navigation, type NavigationItem } from "@/components/Navigation";
import { currentIndex } from "@/components/Navigation/currentIndex";
import { sectionsOf } from "./sections";

const hrefs = (items: NavigationItem[]) => items.map(({ href }) => href);

export function AppNavigation({ businessId }: { businessId: string }) {
  const pathname = usePathname();
  const all = sectionsOf(businessId);
  const inMore = all.filter(({ isInMore }) => isInMore);
  const more = { href: `/app/${businessId}/more`, label: "Más", icon: "more" as const };
  const main = [...all.filter(({ isInMore }) => !isInMore), more];
  const isMore = currentIndex(hrefs(inMore), pathname) >= 0;

  return (
    <>
      <div className="lg:hidden">
        <Navigation label="Principal" items={main} current={isMore ? main.length - 1 : currentIndex(hrefs(main), pathname)} />
      </div>
      <div className="max-lg:hidden">
        <Navigation label="Principal" items={all} current={currentIndex(hrefs(all), pathname)} />
      </div>
    </>
  );
}

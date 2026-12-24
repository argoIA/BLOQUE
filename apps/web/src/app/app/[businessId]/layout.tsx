import { Logo } from "@/components/Logo";
import { AccountMenu } from "./components/AccountMenu";
import { AppNavigation } from "./components/AppNavigation";
import { readMembership } from "./membership";

export default async function BusinessLayout({ children, params }: LayoutProps<"/app/[businessId]">) {
  const { businessId } = await params;
  const { email, profile, business } = await readMembership(businessId);

  return (
    <div className="min-h-dvh lg:grid lg:grid-cols-[13.75rem_minmax(0,1fr)] lg:grid-rows-[auto_1fr] lg:gap-x-14 lg:gap-y-16 lg:px-12 lg:pt-8 lg:pb-12">
      <header className="flex items-center gap-3 py-5 pr-4 pl-6 lg:col-span-full lg:gap-10 lg:p-0">
        <Logo />
        <p className="line-clamp-2 min-w-0 flex-1 text-[15px]/5 font-semibold wrap-anywhere lg:text-lg/6">
          {business.name}
        </p>
        <AccountMenu {...profile} email={email} />
      </header>
      <div>
        <AppNavigation businessId={business.id} />
      </div>
      <main className="min-w-0 px-6 pt-6 pb-28 lg:px-0 lg:pt-2 lg:pb-0">{children}</main>
    </div>
  );
}

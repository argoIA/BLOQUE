import { Logo } from "@/components/Logo";
import { AccountMenu } from "./components/AccountMenu";
import { AppNavigation } from "./components/AppNavigation";
import { NoticeProvider } from "./components/NoticeProvider";
import { readMembership } from "./membership";

export default async function BusinessLayout({ children, params }: LayoutProps<"/app/[businessId]">) {
  const { businessId } = await params;
  const { email, profile, business } = await readMembership(businessId);

  return (
    <div className="group flex min-h-dvh flex-col lg:grid lg:grid-cols-[13.75rem_minmax(0,1fr)] lg:grid-rows-[auto_1fr] lg:gap-x-14 lg:gap-y-16 lg:px-12 lg:pt-8 lg:pb-12">
      <header className="flex items-center gap-3 px-6 py-5 max-lg:group-has-data-inner:hidden lg:col-span-full lg:gap-10 lg:p-0">
        <Logo />
        <p className="line-clamp-2 min-w-0 flex-1 text-[15px]/5 font-semibold wrap-anywhere lg:text-lg/6">
          {business.name}
        </p>
        <AccountMenu {...profile} email={email} />
      </header>
      <div className="max-lg:group-has-data-inner:hidden">
        <AppNavigation businessId={business.id} />
      </div>
      <main className="min-w-0 px-6 pt-8 pb-30 max-lg:group-has-data-inner:flex max-lg:group-has-data-inner:grow max-lg:group-has-data-inner:flex-col max-lg:group-has-data-inner:pt-5 max-lg:group-has-data-inner:pb-0 lg:px-0 lg:pt-2 lg:pb-0">
        <NoticeProvider>{children}</NoticeProvider>
      </main>
    </div>
  );
}

import { cookies } from "next/headers";
import { Logo } from "@/components/Logo";
import { firstNameOf } from "@/lib/shortName";
import { AccountMenu } from "./components/AccountMenu";
import { AppNavigation } from "./components/AppNavigation";
import { NoticeProvider } from "./components/NoticeProvider";
import { OutboxProvider } from "./components/OutboxProvider";
import { ViewerProvider } from "./components/ViewerProvider";
import { Workspace } from "./components/Workspace";
import { readMembership } from "./membership";
import { toView, viewCookie } from "./products/productsView";
import { unsentCookie } from "./outbox/unsentCookie";

export default async function BusinessLayout({ children, params }: LayoutProps<"/app/[businessId]">) {
  const { businessId } = await params;
  const { userId, email, profile, business } = await readMembership(businessId);
  const saved = await cookies();

  const header = (
    <>
      <header className="flex items-center gap-3 px-6 py-5 max-lg:group-has-data-inner:hidden lg:col-span-full lg:gap-10 lg:p-0">
        <Logo />
        <p className="line-clamp-2 min-w-0 flex-1 text-[15px]/5 font-semibold wrap-anywhere lg:text-lg/6">
          {business.name}
        </p>
        <AccountMenu {...profile} email={email} userId={userId} />
      </header>
      <div className="max-lg:group-has-data-inner:hidden">
        <AppNavigation businessId={business.id} />
      </div>
    </>
  );

  return (
    <OutboxProvider
      key={`${userId}:${business.id}`}
      businessId={business.id}
      userId={userId}
      mayHaveUnsent={saved.has(unsentCookie)}
    >
      <NoticeProvider>
        <ViewerProvider
          firstName={firstNameOf(profile.firstName)}
          businessName={business.name}
          role={business.role}
          view={toView(saved.get(viewCookie)?.value)}
        >
          <Workspace header={header}>{children}</Workspace>
        </ViewerProvider>
      </NoticeProvider>
    </OutboxProvider>
  );
}

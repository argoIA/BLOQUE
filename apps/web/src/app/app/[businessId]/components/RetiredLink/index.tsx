import Link from "next/link";

export function RetiredLink({ href, children }: { href: string; children: string }) {
  return (
    <p className="mt-6">
      <Link
        href={href}
        className="-ml-3 inline-flex min-h-12 items-center rounded-sm px-3 text-base/[22px] font-medium underline underline-offset-4 hover:bg-surface-muted active:bg-line"
      >
        {children}
      </Link>
    </p>
  );
}

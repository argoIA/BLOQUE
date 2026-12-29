"use client";

import { usePathname } from "next/navigation";
import { useState, type ReactNode } from "react";
import type { Notice } from "../../notice";
import { NoticeContext } from "../../useNotice";

export function NoticeProvider({ children }: { children: ReactNode }) {
  const pathname = usePathname();
  const [notice, setNotice] = useState<Notice | null>(null);
  const [seenOn, setSeenOn] = useState<string | null>(null);

  if (notice && notice.path === pathname && seenOn !== pathname) setSeenOn(pathname);
  if (seenOn !== null && seenOn !== pathname) {
    setSeenOn(null);
    if (notice?.path === seenOn) setNotice(null);
  }

  return (
    <NoticeContext value={{ notice: notice?.path === pathname ? notice : null, show: setNotice }}>
      {children}
    </NoticeContext>
  );
}

import type { ReactNode } from "react";
import { Logo } from "@/components/Logo";
import { LoginArt } from "./components/LoginArt";

export default function LoginLayout({ children }: { children: ReactNode }) {
  return (
    <div className="relative flex min-h-dvh flex-col lg:flex-row">
      <Logo className="absolute top-9 left-6 z-10 lg:top-10 lg:left-12" />
      <main className="flex items-center justify-center px-6 pt-7 pb-8 lg:flex-[420] lg:px-12 lg:py-28">
        <div className="w-full max-w-100">{children}</div>
      </main>
      <LoginArt />
    </div>
  );
}

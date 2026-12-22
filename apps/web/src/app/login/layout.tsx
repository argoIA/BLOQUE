import Image from "next/image";
import type { ReactNode } from "react";
import { LoginArt } from "./components/LoginArt";

export default function LoginLayout({ children }: { children: ReactNode }) {
  return (
    <div className="relative flex min-h-dvh flex-col lg:flex-row">
      <Image
        src="/brand/logo.svg"
        alt="Bloque"
        width={126}
        height={24}
        loading="eager"
        className="absolute top-10 left-6 z-10 h-5 w-auto lg:left-12 lg:h-6"
      />
      <main className="flex items-center justify-center px-6 pt-7 pb-8 lg:flex-[420] lg:px-12 lg:py-28">
        <div className="w-full max-w-100">{children}</div>
      </main>
      <LoginArt />
    </div>
  );
}

import Image from "next/image";
import type { ReactNode } from "react";

type SplitScreenProps = {
  heading: ReactNode;
  art: string;
  artClassName?: string;
  message?: string;
  children: ReactNode;
};

export function SplitScreen({
  heading,
  art,
  artClassName = "h-33.5 lg:h-107.5",
  message,
  children,
}: SplitScreenProps) {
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
      <main className="flex justify-center px-6 pt-7 pb-6 lg:flex-[420] lg:items-center lg:px-12 lg:pt-24 lg:pb-10">
        <div className="w-full max-w-100">
          <div className="absolute top-18 left-6 flex h-24.5 max-w-[calc(100%-9.5rem)] items-end lg:static lg:mb-6 lg:h-auto lg:max-w-none">
            {heading}
          </div>
          {children}
        </div>
      </main>
      <div className="dot-grid order-first flex h-47.5 items-end justify-end pr-9 pb-5 lg:order-last lg:h-auto lg:flex-[520] lg:flex-col lg:items-stretch lg:justify-start lg:gap-10 lg:px-12 lg:py-10">
        <div className="flex items-center justify-center lg:flex-1">
          <Image src={art} alt="" width={256} height={430} loading="eager" className={`w-auto ${artClassName}`} />
        </div>
        {message && (
          <p className="hidden max-w-110 font-display text-[1.75rem]/[2.125rem] font-semibold tracking-[-0.012em] wrap-anywhere [font-stretch:106%] lg:block">
            {message}
          </p>
        )}
      </div>
    </div>
  );
}

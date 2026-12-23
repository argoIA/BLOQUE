import Image from "next/image";
import type { ReactNode } from "react";
import { OnboardingArt } from "../OnboardingArt";
import { SessionFooter } from "../SessionFooter";

type OnboardingScreenProps = {
  title: string;
  step: 1 | 2;
  question: string;
  email: string;
  message: string;
  back?: ReactNode;
  children: ReactNode;
};

export function OnboardingScreen({ title, step, question, email, message, back, children }: OnboardingScreenProps) {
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
          <h1 className="absolute top-32 left-6 font-display text-4xl/[2.625rem] font-semibold tracking-[-0.012em] [font-stretch:106%] lg:static lg:mb-6">
            {title}
          </h1>
          {back}
          <p className="mb-1 text-sm/5 text-content-muted">Paso {step} de 2</p>
          <h2 className="font-display text-[1.375rem]/7 font-semibold tracking-[-0.012em] [font-stretch:106%]">
            {question}
          </h2>
          {children}
          <SessionFooter email={email} />
        </div>
      </main>
      <OnboardingArt src={`/brand/onboarding-${step}.svg`} message={message} />
    </div>
  );
}

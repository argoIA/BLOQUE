import type { ReactNode } from "react";
import { SplitScreen } from "@/components/SplitScreen";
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
    <SplitScreen
      heading={
        <h1 className="font-display text-4xl/[2.625rem] font-semibold tracking-[-0.012em] [font-stretch:106%]">
          {title}
        </h1>
      }
      art={`/brand/onboarding-${step}.svg`}
      message={message}
    >
      {back}
      <p className="mb-1 text-sm/5 text-content-muted">Paso {step} de 2</p>
      <h2 className="font-display text-[1.375rem]/7 font-semibold tracking-[-0.012em] [font-stretch:106%]">
        {question}
      </h2>
      {children}
      <SessionFooter email={email} />
    </SplitScreen>
  );
}

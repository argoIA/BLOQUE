import type { ReactNode } from "react";
import { InlineMessage } from "@/components/InlineMessage";
import { BottomBar } from "../BottomBar";

type FormWithPanelProps = {
  summary: ReactNode;
  buttons: ReactNode;
  secondary?: ReactNode;
  problem: string | null;
  onSubmit: () => void;
  children: ReactNode;
};

export function FormWithPanel({ summary, buttons, secondary, problem, onSubmit, children }: FormWithPanelProps) {
  return (
    <form
      noValidate
      onSubmit={(event) => {
        event.preventDefault();
        onSubmit();
      }}
      className="flex grow flex-col lg:flex-row lg:flex-wrap lg:items-start lg:gap-x-12 lg:gap-y-8"
    >
      <div className="flex min-w-0 flex-col gap-7 pb-10 lg:max-w-100 lg:flex-[1_1_20rem] lg:pb-0">
        {children}
        <div aria-live="polite" className="rounded-sm bg-surface-subtle px-4 py-6 lg:hidden">
          {summary}
        </div>
        {secondary && <div className="lg:hidden">{secondary}</div>}
        {problem && <InlineMessage tone="error">{problem}</InlineMessage>}
      </div>
      <div className="hidden min-w-0 rounded-sm bg-surface-subtle px-6 py-8 lg:block lg:max-w-100 lg:flex-[1_1_17.5rem]">
        <div aria-live="polite">{summary}</div>
        <div className="mt-8 flex flex-col gap-4">
          {buttons}
          {secondary}
        </div>
      </div>
      <BottomBar>{buttons}</BottomBar>
    </form>
  );
}

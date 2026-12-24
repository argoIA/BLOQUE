import type { ReactNode } from "react";
import { SplitScreen } from "@/components/SplitScreen";

type InvitationScreenProps = { question: string; available?: boolean; children: ReactNode };

export function InvitationScreen({ question, available = true, children }: InvitationScreenProps) {
  return (
    <SplitScreen
      heading={
        <h1 className="font-display text-3xl/9 font-semibold tracking-[-0.012em] [font-stretch:106%] min-[23.5rem]:text-4xl/[2.625rem]">
          Tu invitación
        </h1>
      }
      art={available ? "/brand/invitation.svg" : "/brand/invitation-empty.svg"}
      artClassName="h-36.5 lg:h-117.5"
      message={available ? "Con tu bloque, el equipo crece." : undefined}
    >
      <h2 className="font-display text-[1.375rem]/7 font-semibold tracking-[-0.012em] wrap-anywhere [font-stretch:106%]">
        {question}
      </h2>
      {children}
    </SplitScreen>
  );
}

import type { ReactNode } from "react";
import { Button } from "@/components/Button";
import { BottomBar } from "../BottomBar";

type ReviewButtonsProps = {
  confirm: string;
  confirming: string;
  back: string;
  isSaving: boolean;
  onConfirm: () => void;
  onBack: () => void;
};

export function ReviewButtons({ confirm, confirming, back, isSaving, onConfirm, onBack }: ReviewButtonsProps) {
  const main = (className: string): ReactNode => (
    <Button loading={isSaving} onClick={onConfirm} className={className}>
      {isSaving ? confirming : confirm}
    </Button>
  );
  const other = (className: string): ReactNode => (
    <Button variant="secondary" size="lg" disabled={isSaving} onClick={onBack} className={className}>
      {back}
    </Button>
  );

  return (
    <>
      <div className="hidden justify-end gap-4 lg:flex">
        {other("lg:w-auto lg:px-7")}
        {main("lg:w-auto lg:px-7")}
      </div>
      <BottomBar>
        {main("")}
        {other("")}
      </BottomBar>
    </>
  );
}

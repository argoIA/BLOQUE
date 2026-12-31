import { Button } from "@/components/Button";
import { Dialog } from "@/components/Dialog";
import { InlineMessage } from "@/components/InlineMessage";
import { Lines } from "@/components/Lines";

type ConfirmDialogProps = {
  title: string;
  effect: string;
  rest: string;
  confirm: string;
  confirming: string;
  back: string;
  isDanger?: boolean;
  pending: boolean;
  problem: { title: string; text: string } | null;
  onConfirm: () => void;
  onClose: () => void;
};

export function ConfirmDialog(props: ConfirmDialogProps) {
  const { title, effect, rest, confirm, confirming, back, isDanger, pending, problem, onConfirm, onClose } = props;

  return (
    <Dialog
      title={title}
      onClose={onClose}
      busy={pending}
      alert={
        problem && (
          <InlineMessage tone="error" title={problem.title}>
            {problem.text}
          </InlineMessage>
        )
      }
      footer={
        <>
          <Button variant={isDanger ? "danger" : "primary"} loading={pending} onClick={onConfirm} className="sm:w-auto sm:px-6">
            {pending ? confirming : confirm}
          </Button>
          <Button variant="secondary" size="lg" disabled={pending} onClick={onClose} className="sm:w-auto sm:px-6">
            {back}
          </Button>
        </>
      }
    >
      {effect && <p className="mt-4 text-base/6 font-semibold"><Lines text={effect} /></p>}
      <p className={`${effect ? "mt-2" : "mt-4"} text-base/6 text-content-muted`}>{rest}</p>
    </Dialog>
  );
}

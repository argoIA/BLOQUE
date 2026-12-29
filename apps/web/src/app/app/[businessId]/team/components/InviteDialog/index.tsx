import { useRef, useState, type ClipboardEvent, type SubmitEvent } from "react";
import { Button } from "@/components/Button";
import { Dialog } from "@/components/Dialog";
import { Icon } from "@/components/Icon";
import { TextField } from "@/components/TextField";
import { readEmails, type EmailReading } from "../../readEmails";
import { invitationCount, plural, type NewInvitation, type SentInvitation, type TeamMember } from "../../team";
import { InviteItem } from "../InviteItem";

type InviteDialogProps = {
  members: TeamMember[];
  invitations: SentInvitation[];
  items: NewInvitation[];
  onItems: (items: NewInvitation[]) => void;
  returning: boolean;
  onReview: () => void;
  onClose: () => void;
};

const severalEmails = /@[\s\S]*[\s,;]/;

export function InviteDialog(props: InviteDialogProps) {
  const { members, invitations, items, onItems, returning, onReview, onClose } = props;
  const form = useRef<HTMLFormElement>(null);
  const [draft, setDraft] = useState("");
  const [problem, setProblem] = useState("");
  const [skipped, setSkipped] = useState<string[]>([]);

  const focusField = () => form.current?.querySelector("input")?.focus();

  function add(text: string): EmailReading {
    const reading = readEmails(text, items, { members, invitations }, () => crypto.randomUUID());
    onItems(reading.items);
    setDraft(reading.draft);
    setProblem(reading.problem);
    setSkipped(reading.skipped);
    return reading;
  }

  function handleSubmit(event: SubmitEvent<HTMLFormElement>) {
    event.preventDefault();
    if (draft.trim()) add(draft);
    else setProblem("Escribe un correo.");
    focusField();
  }

  function handlePaste(event: ClipboardEvent) {
    const text = event.clipboardData.getData("text");
    if (!severalEmails.test(text.trim())) return;
    event.preventDefault();
    add(`${draft} ${text}`);
  }

  function review() {
    const reading = draft.trim() ? add(draft) : null;
    if (reading?.problem || reading?.skipped.length) return focusField();
    onReview();
  }

  const change = (next: NewInvitation[]) => {
    onItems(next);
    focusField();
  };

  const correct = (item: NewInvitation, email: string) =>
    change(
      items.some((other) => other.email === email)
        ? items.filter((other) => other !== item)
        : items.map((other) => (other === item ? { ...item, id: crypto.randomUUID(), email } : other)),
    );

  return (
    <Dialog
      title="Invitar miembros"
      wide
      focusOn={returning ? "h2" : "input"}
      onClose={onClose}
      footer={
        items.length > 0 && (
          <Button onClick={review} className="sm:w-auto sm:px-7">
            Revisar {invitationCount(items.length)}
          </Button>
        )
      }
    >
      <form ref={form} noValidate onSubmit={handleSubmit} className="mt-5 flex flex-col gap-x-3 sm:flex-row">
        <div className="min-w-0 grow">
          <TextField
            label="Correo del invitado"
            name="emails"
            inputMode="email"
            autoComplete="off"
            autoCapitalize="none"
            spellCheck={false}
            enterKeyHint="done"
            placeholder="nombre@correo.com"
            value={draft}
            onChange={(event) => {
              setDraft(event.target.value);
              setProblem("");
              setSkipped([]);
            }}
            onPaste={handlePaste}
            hint="Añade uno por uno o pega varios a la vez."
            error={problem || undefined}
          />
          <div aria-live="polite" className="text-sm/5 text-content-muted">
            {skipped.length > 0 && (
              <ul className="mt-2 flex flex-col gap-1">
                {skipped.map((reason) => (
                  <li key={reason} className="flex gap-2">
                    <Icon name="alert-info" size={18} className="mt-px shrink-0" />
                    <span className="min-w-0 wrap-anywhere">{reason}</span>
                  </li>
                ))}
              </ul>
            )}
          </div>
        </div>
        <Button
          type="submit"
          variant={items.length > 0 ? "secondary" : "primary"}
          size="lg"
          icon="plus"
          className="mt-4 shrink-0 font-semibold sm:mt-7 sm:w-auto sm:self-start sm:px-7"
        >
          Añadir a la lista
        </Button>
      </form>
      {items.length > 0 && (
        <>
          <h3 className="mt-8 text-lg/[26px] font-semibold">
            Vas a invitar a {plural(items.length, "persona", "personas")}
          </h3>
          <ul className="mt-2">
            {items.map((item) => (
              <InviteItem
                key={item.id}
                item={item}
                onRole={(role) => onItems(items.map((other) => (other === item ? { ...item, role } : other)))}
                onRemove={() => change(items.filter((other) => other !== item))}
                onCorrect={(email) => correct(item, email)}
              />
            ))}
          </ul>
        </>
      )}
    </Dialog>
  );
}

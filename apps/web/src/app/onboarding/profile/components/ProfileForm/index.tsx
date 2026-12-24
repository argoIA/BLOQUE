"use client";

import { useRouter } from "next/navigation";
import { useState, useTransition, type SubmitEvent } from "react";
import { initialsOf } from "@/components/Avatar/initials";
import { AvatarColorPicker } from "@/components/AvatarColorPicker";
import { Button } from "@/components/Button";
import { InlineMessage } from "@/components/InlineMessage";
import { TextField } from "@/components/TextField";
import { saveProfile, type ProfileInput, type SaveResult } from "../../actions";

type ProfileFormProps = {
  initial: ProfileInput;
  submitLabel?: string;
  afterSave?: () => Promise<string>;
};

export function ProfileForm({ initial, submitLabel = "Continuar", afterSave }: ProfileFormProps) {
  const router = useRouter();
  const [profile, setProfile] = useState(initial);
  const [missing, setMissing] = useState({ firstName: false, lastName: false });
  const [status, setStatus] = useState<SaveResult | null>(null);
  const [pending, startTransition] = useTransition();

  const { firstName, lastName, profileColor } = profile;
  const failed = status === "failed";
  const saving = pending || (status !== null && !failed);

  function change(next: Partial<ProfileInput>) {
    if (saving) return;
    setProfile({ ...profile, ...next });
    setStatus(null);
  }

  function handleSubmit(event: SubmitEvent<HTMLFormElement>) {
    event.preventDefault();
    if (saving) return;

    const empty = { firstName: firstName.trim() === "", lastName: lastName.trim() === "" };
    setMissing(empty);
    if (empty.firstName || empty.lastName) {
      const field = empty.firstName ? "firstName" : "lastName";
      event.currentTarget.querySelector<HTMLInputElement>(`[name=${field}]`)?.focus();
      return;
    }

    setStatus(null);
    startTransition(async () => {
      try {
        const result = await saveProfile(profile);
        const next = result === "saved" && afterSave ? await afterSave() : "/onboarding";
        setStatus(result);
        if (result === "saved") router.push(next);
        if (result === "signed-out") router.replace("/login");
      } catch {
        setStatus("failed");
      }
    });
  }

  return (
    <form method="post" noValidate onSubmit={handleSubmit} className="mt-6 flex flex-col">
      <div className="grid gap-x-4 gap-y-5 lg:grid-cols-2">
        <TextField
          label="Nombre (requerido)"
          name="firstName"
          autoComplete="given-name"
          autoCapitalize="words"
          spellCheck={false}
          required
          readOnly={saving}
          value={firstName}
          onChange={(event) => {
            change({ firstName: event.target.value });
            setMissing({ ...missing, firstName: false });
          }}
          error={missing.firstName ? "Escribe tu nombre." : undefined}
        />
        <TextField
          label="Apellido (requerido)"
          name="lastName"
          autoComplete="family-name"
          autoCapitalize="words"
          spellCheck={false}
          required
          readOnly={saving}
          value={lastName}
          onChange={(event) => {
            change({ lastName: event.target.value });
            setMissing({ ...missing, lastName: false });
          }}
          error={missing.lastName ? "Escribe tu apellido." : undefined}
        />
      </div>
      <div className="mt-6 mb-7 flex flex-col gap-6">
        <AvatarColorPicker
          label="Tu color de perfil"
          hint="Así te verá tu equipo."
          name="profileColor"
          displayName={`${firstName.trim()} ${lastName.trim()}`.trim()}
          initials={initialsOf(firstName, lastName)}
          value={profileColor}
          onChange={(color) => change({ profileColor: color })}
        />
        {failed && (
          <InlineMessage tone="error" title="No pudimos guardar tu perfil.">
            Revisa tu conexión e inténtalo otra vez.
          </InlineMessage>
        )}
      </div>
      <Button type="submit" loading={saving}>
        {saving ? "Guardando…" : failed ? "Reintentar" : submitLabel}
      </Button>
    </form>
  );
}

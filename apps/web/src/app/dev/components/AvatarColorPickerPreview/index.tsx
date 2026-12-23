"use client";

import { useState } from "react";
import { AvatarColorPicker } from "@/components/AvatarColorPicker";
import { initialsOf } from "@/components/Avatar/initials";
import type { ProfileColor } from "@/components/Avatar/profileColors";
import { TextField } from "@/components/TextField";
import { State } from "../State";

function LivePicker({ first, last, initial }: { first: string; last: string; initial: ProfileColor }) {
  const [firstName, setFirstName] = useState(first);
  const [lastName, setLastName] = useState(last);
  const [color, setColor] = useState(initial);

  return (
    <div className="flex max-w-100 flex-col gap-5">
      <TextField label="Nombre" value={firstName} onChange={(event) => setFirstName(event.target.value)} />
      <TextField label="Apellido" value={lastName} onChange={(event) => setLastName(event.target.value)} />
      <AvatarColorPicker
        label="Tu color de perfil"
        hint="Así te verá tu equipo."
        name={`color-${initial}`}
        displayName={`${firstName} ${lastName}`.trim()}
        initials={initialsOf(firstName, lastName)}
        value={color}
        onChange={setColor}
      />
    </div>
  );
}

export function AvatarColorPickerPreview() {
  return (
    <div className="grid gap-10 sm:grid-cols-2">
      <State name="en vivo">
        <LivePicker first="María" last="López" initial="violet" />
      </State>
      <State name="empty">
        <LivePicker first="" last="" initial="orange" />
      </State>
    </div>
  );
}

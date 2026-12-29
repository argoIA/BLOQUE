"use client";

import { useState } from "react";
import { TextField } from "@/components/TextField";
import { State } from "../State";

const hint = "Debe verse así: nombre@gmail.com";
const emailPattern = /^[^\s@]+@[^\s@]+\.[^\s@]{2,}$/;

function LiveField() {
  const [value, setValue] = useState("");
  const [touched, setTouched] = useState(false);
  const valid = emailPattern.test(value.trim());
  const error = touched && !valid ? `Revisa tu correo. ${hint}` : undefined;

  return (
    <TextField
      label="Correo"
      type="email"
      inputMode="email"
      autoComplete="email"
      placeholder="nombre@gmail.com"
      value={value}
      hint={hint}
      error={error}
      success={valid ? "Correo con formato correcto" : undefined}
      onChange={(event) => setValue(event.target.value)}
      onBlur={() => setTouched(value.trim() !== "")}
    />
  );
}

export function TextFieldPreview() {
  return (
    <div className="grid gap-8 sm:grid-cols-3">
      <State name="en vivo">
        <LiveField />
      </State>
      <State name="default">
        <TextField label="Correo" placeholder="nombre@gmail.com" hint={hint} />
      </State>
      <State name="valid · solo el lector de pantalla recibe el texto">
        <TextField label="Correo" defaultValue="luis@distcaracas.com" success="Correo con formato correcto" />
      </State>
      <State name="invalid">
        <TextField label="Correo" defaultValue="luis@distcaracas" error={`Revisa tu correo. ${hint}`} />
      </State>
      <State name="disabled">
        <TextField label="Correo" defaultValue="luis@distcaracas.com" disabled />
      </State>
    </div>
  );
}

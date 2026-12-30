"use client";

import type { ComponentProps } from "react";
import { TextField } from "@/components/TextField";
import { onlyNumbers } from "@/lib/onlyNumbers";

type DecimalFieldProps = Omit<ComponentProps<typeof TextField>, "type" | "inputMode" | "success" | "ref">;

export function DecimalField(props: DecimalFieldProps) {
  return <TextField type="text" inputMode="decimal" autoComplete="off" {...props} ref={onlyNumbers} />;
}

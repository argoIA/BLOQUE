import type { ComponentProps } from "react";
import { TextField } from "@/components/TextField";

type DecimalFieldProps = Omit<ComponentProps<typeof TextField>, "type" | "inputMode" | "success"> & {
  sign?: string;
  unit?: string;
};

export function DecimalField(props: DecimalFieldProps) {
  return <TextField type="text" inputMode="decimal" autoComplete="off" {...props} />;
}

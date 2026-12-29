import type { ComponentProps } from "react";
import { TextField } from "@/components/TextField";

type DateFieldProps = Omit<ComponentProps<typeof TextField>, "type" | "success" | "placeholder">;

export function DateField(props: DateFieldProps) {
  return <TextField type="date" {...props} />;
}

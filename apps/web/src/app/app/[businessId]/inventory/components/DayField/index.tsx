import { useEffect, useRef, useState } from "react";
import { Button } from "@/components/Button";
import { DateField } from "@/components/DateField";
import { dayName, shortDay } from "@/lib/days";

type DayFieldProps = {
  label: string;
  day: string;
  today: string;
  error: string | undefined;
  onChange: (day: string) => void;
};

export function DayField({ label, day, today, error, onChange }: DayFieldProps) {
  const [isOpen, setIsOpen] = useState(false);
  const box = useRef<HTMLDivElement>(null);

  useEffect(() => {
    if (isOpen) box.current?.querySelector("input")?.focus();
  }, [isOpen]);

  if (isOpen || error) {
    return (
      <div ref={box}>
        <DateField label={label} max={today} value={day} error={error} onChange={(event) => onChange(event.target.value)} />
      </div>
    );
  }

  return (
    <div className="flex items-center justify-between gap-4">
      <p className="text-lg/[26px]">
        <span className="block text-[15px]/5 font-medium">{label}</span>
        {day === today ? `Hoy, ${shortDay(day, today)}` : dayName(day, today)}
      </p>
      <Button variant="secondary" aria-label={`Cambiar la ${label.toLowerCase()}`} onClick={() => setIsOpen(true)}>
        Cambiar
      </Button>
    </div>
  );
}

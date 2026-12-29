import { Button } from "@/components/Button";
import { Icon } from "@/components/Icon";

type EmailSuggestionProps = { suggestion: string | null; disabled: boolean; onCorrect: (email: string) => void };

export function EmailSuggestion({ suggestion, disabled, onCorrect }: EmailSuggestionProps) {
  return (
    <div className="flex flex-col">
      <p aria-live="polite" className="text-sm/5 text-warning">
        {suggestion && (
          <span className="mt-2 flex gap-2">
            <Icon name="alert-warning" size={18} className="mt-px shrink-0" />
            <span className="min-w-0 wrap-anywhere">
              ¿Quisiste decir <strong className="font-semibold">{suggestion}</strong>?
            </span>
          </span>
        )}
      </p>
      {suggestion && (
        <Button
          variant="secondary"
          disabled={disabled}
          onClick={() => onCorrect(suggestion)}
          className="mt-3 w-full sm:w-auto sm:self-start"
        >
          Corregir correo
        </Button>
      )}
    </div>
  );
}

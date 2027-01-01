type FilterSwitchProps<Value extends string> = {
  label: string;
  isLabelHidden?: boolean;
  options: { value: Value; label: string }[];
  value: Value;
  onChange: (value: Value) => void;
};

const button = "min-h-11 cursor-pointer rounded-sm px-3.5 text-base/[22px] font-medium focus-visible:outline-offset-2";

export function FilterSwitch<Value extends string>({
  label,
  isLabelHidden = false,
  options,
  value,
  onChange,
}: FilterSwitchProps<Value>) {
  return (
    <div>
      {!isLabelHidden && (
        <p aria-hidden className="mb-2 text-[15px]/5 font-medium">
          {label}:
        </p>
      )}
      <div
        role="group"
        aria-label={label}
        className="inline-flex max-w-full flex-wrap gap-1 rounded-sm bg-surface-subtle p-1.5"
      >
        {options.map((option) => (
          <button
            key={option.value}
            type="button"
            aria-pressed={option.value === value}
            onClick={() => onChange(option.value)}
            className={`${button} ${option.value === value ? "bg-action text-on-action forced-colors:border-3 forced-colors:border-[Highlight]" : "hover:bg-content/8"}`}
          >
            {option.label}
          </button>
        ))}
      </div>
    </div>
  );
}

export function focusInvalid() {
  const invalid = document.querySelectorAll<HTMLElement>(
    'main [aria-invalid="true"], main [data-invalid] input:checked, main [data-invalid] input:first-of-type',
  );
  [...invalid].find((field) => field.offsetParent !== null)?.focus();
}

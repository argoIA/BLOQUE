const allowed = /^[\d.,]*$/;
const firstNumber = /(?:^[.,])?\d[\d.,]*(?:\s\d{3}(?!\d)[\d.,]*)*/;

export const numberIn = (text: string) =>
  (firstNumber.exec(text.trim())?.[0] ?? "").replace(/\s/g, "").replace(/[.,]+$/, "");

export function onlyNumbers(input: HTMLInputElement | null) {
  if (!input) return;
  const field = input;
  const listening = new AbortController();
  const { signal } = listening;
  const describe = Object.getOwnPropertyDescriptor(HTMLInputElement.prototype, "value");
  let valid = numberIn(field.value);

  function insert(text: string) {
    if (document.execCommand("insertText", false, text)) return;
    field.setRangeText(text, field.selectionStart ?? 0, field.selectionEnd ?? 0, "end");
    field.dispatchEvent(new InputEvent("input", { bubbles: true, data: text, inputType: "insertText" }));
  }

  function clean() {
    if (!allowed.test(field.value)) describe?.set?.call(field, numberIn(field.value) || valid);
    valid = field.value;
  }

  function check(event: InputEvent) {
    const text = event.data ?? event.dataTransfer?.getData("text/plain") ?? "";
    if (event.isComposing || allowed.test(text)) return;
    event.preventDefault();
    const number = numberIn(text);
    if (number) insert(number);
  }

  field.addEventListener("beforeinput", check, { signal });
  field.addEventListener("focus", () => (valid = numberIn(field.value)), { signal });
  field.addEventListener("input", (event) => !(event as InputEvent).isComposing && clean(), { signal });
  field.addEventListener(
    "compositionend",
    () => {
      if (allowed.test(field.value)) return;
      clean();
      field.dispatchEvent(new InputEvent("input", { bubbles: true }));
    },
    { signal },
  );

  return () => listening.abort();
}

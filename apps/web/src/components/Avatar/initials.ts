const firstLetter = (text: string) => (Array.from(text.trim())[0] ?? "").toLocaleUpperCase("es");

export function initialsOf(firstName: string, lastName: string) {
  return firstLetter(firstName) + firstLetter(lastName);
}

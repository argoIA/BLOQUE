const particles = new Set(["da", "de", "del", "della", "di", "do", "dos", "el", "la", "las", "los", "san", "santa", "van", "von"]);

const wordsOf = (text: string) => text.trim().split(/\s+/);

function firstSurname(lastName: string) {
  const words = wordsOf(lastName);
  const end = words.findIndex((word) => !particles.has(word.toLocaleLowerCase("es")));
  return end === -1 ? words.join(" ") : words.slice(0, end + 1).join(" ");
}

export function shortName(firstName: string, lastName: string) {
  return `${wordsOf(firstName)[0]} ${firstSurname(lastName)}`.trim();
}

export const plain = (text: string) =>
  text
    .trim()
    .toLowerCase()
    .normalize("NFD")
    .replace(/[\u0300-\u036f]/g, "")
    .replace(/\s+/g, " ");

export const sameName = (one: string, other: string) => plain(one) === plain(other);

export const lowerFirst = (text: string) => text.charAt(0).toLowerCase() + text.slice(1);

export const listed = (items: string[]) =>
  items.length < 2 ? items.join("") : `${items.slice(0, -1).join(", ")} y ${items[items.length - 1]}`;

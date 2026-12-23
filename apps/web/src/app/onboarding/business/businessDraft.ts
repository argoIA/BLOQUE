export type BusinessDraft = {
  id: string;
  name: string;
  legalName: string;
  taxId: string;
  fiscalAddress: string;
};

export function parseDraft(saved: string | null, newId: string): BusinessDraft {
  const empty = { id: newId, name: "", legalName: "", taxId: "", fiscalAddress: "" };
  try {
    const draft: unknown = JSON.parse(saved ?? "null");
    if (typeof draft !== "object" || draft === null) return empty;
    const texts = Object.entries(draft).filter(([key, value]) => key in empty && typeof value === "string");
    return { ...empty, ...Object.fromEntries(texts) };
  } catch {
    return empty;
  }
}

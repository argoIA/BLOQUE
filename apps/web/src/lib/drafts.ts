const prefix = "bloque-draft:";

export function readDraft(key: string) {
  try {
    return localStorage.getItem(prefix + key);
  } catch {
    return null;
  }
}

export function saveDraft(key: string, value: unknown) {
  try {
    localStorage.setItem(prefix + key, JSON.stringify(value));
  } catch {
    return;
  }
}

export function removeDraft(key: string) {
  try {
    localStorage.removeItem(prefix + key);
  } catch {
    return;
  }
}

export function clearDrafts() {
  try {
    Object.keys(localStorage)
      .filter((key) => key.startsWith(prefix))
      .forEach((key) => localStorage.removeItem(key));
  } catch {
    return;
  }
}

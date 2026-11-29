export interface EmptySearchEntry {
  q: string;
  at: string;
}

const STORAGE_KEY = "multividastore:empty-searches";
const MAX_ENTRIES = 50;
const DEDUPE_WINDOW_MS = 10_000;

export function trackEmptySearch(query: string): void {
  if (typeof window === "undefined") return;
  const q = query.trim();
  if (!q) return;

  try {
    const entries = readEmptySearches();
    const last = entries[0];
    if (
      last &&
      last.q === q &&
      Date.now() - Date.parse(last.at) < DEDUPE_WINDOW_MS
    ) {
      return;
    }

    entries.unshift({ q, at: new Date().toISOString() });
    window.localStorage.setItem(
      STORAGE_KEY,
      JSON.stringify(entries.slice(0, MAX_ENTRIES))
    );
  } catch {
    // Ignoramos errores de almacenamiento (modo privado, cuota, etc.).
  }
}

export function readEmptySearches(): EmptySearchEntry[] {
  if (typeof window === "undefined") return [];

  try {
    const raw = window.localStorage.getItem(STORAGE_KEY);
    if (!raw) return [];
    const parsed = JSON.parse(raw);
    if (!Array.isArray(parsed)) return [];
    return parsed.filter(
      (entry): entry is EmptySearchEntry =>
        entry != null &&
        typeof entry === "object" &&
        typeof (entry as EmptySearchEntry).q === "string" &&
        typeof (entry as EmptySearchEntry).at === "string"
    );
  } catch {
    return [];
  }
}

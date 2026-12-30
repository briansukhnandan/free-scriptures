import { findWork, type Place } from "./catalog";

const progressKey = "sacred-places";
const legacyKey = "sacred-place";

function isPlace(value: unknown): value is Place {
  if (!value || typeof value !== "object") return false;
  const place = value as Partial<Place>;
  return (
    typeof place.id === "string" &&
    !!findWork(place.id)?.editions.some(
      (edition) => edition.id === place.edition,
    ) &&
    typeof place.book === "number" &&
    Number.isSafeInteger(place.book) &&
    place.book > 0 &&
    typeof place.chapter === "number" &&
    Number.isSafeInteger(place.chapter) &&
    place.chapter > 0 &&
    typeof place.verse === "string" &&
    /^\d+$/.test(place.verse) &&
    typeof place.label === "string"
  );
}

export function readProgress(): Place[] {
  try {
    const stored = localStorage.getItem(progressKey);
    if (stored !== null) {
      const entries: unknown = JSON.parse(stored);
      return Array.isArray(entries) ? entries.filter(isPlace) : [];
    }
    const legacy: unknown = JSON.parse(
      localStorage.getItem(legacyKey) ?? "null",
    );
    if (!isPlace(legacy)) return [];
    const parts = legacy.label.split(" · ");
    if (parts.at(-1) === legacy.verse) parts.pop();
    if (parts[0] === findWork(legacy.id)?.title) parts.shift();
    const label = parts.join(" · ");
    return [
      {
        ...legacy,
        label:
          legacy.id === "tao"
            ? label
            : `${label} · ${legacy.id === "quran" ? "Ayah" : "Verse"} ${legacy.verse}`,
      },
    ];
  } catch {
    return [];
  }
}

function writeProgress(places: Place[]) {
  localStorage.setItem(progressKey, JSON.stringify(places));
  localStorage.removeItem(legacyKey);
}

export function saveProgress(place: Place) {
  writeProgress([
    place,
    ...readProgress().filter((entry) => entry.id !== place.id),
  ]);
}

export function forgetProgress(id: string): Place[] {
  const remaining = readProgress().filter((place) => place.id !== id);
  writeProgress(remaining);
  return remaining;
}

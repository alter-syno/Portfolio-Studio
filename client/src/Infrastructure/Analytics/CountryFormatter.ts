let cachedDisplayNames: Intl.DisplayNames | null = null;

function getDisplayNames(): Intl.DisplayNames | null {
  if (cachedDisplayNames) return cachedDisplayNames;
  try {
    if (
      typeof Intl !== "undefined" &&
      typeof Intl.DisplayNames === "function"
    ) {
      cachedDisplayNames = new Intl.DisplayNames(["en"], { type: "region" });
      return cachedDisplayNames;
    }
  } catch {
    return null;
  }
  return null;
}

export function formatCountryName(code: string): string {
  const trimmed = code.trim();
  if (!trimmed) return "Unknown";
  if (
    trimmed.toLowerCase() === "unknown" ||
    trimmed.toLowerCase() === "local" ||
    trimmed.toUpperCase() === "ZZ"
  ) {
    return trimmed === "ZZ" ? "Unknown" : trimmed;
  }
  if (/^[A-Za-z]{2}$/.test(trimmed)) {
    const upper = trimmed.toUpperCase();
    const displayNames = getDisplayNames();
    if (displayNames) {
      try {
        const resolved = displayNames.of(upper);
        if (resolved && resolved !== upper) return resolved;
      } catch {
        return upper;
      }
    }
    return upper;
  }
  return trimmed;
}

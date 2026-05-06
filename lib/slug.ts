const arabicDiacritics = /[\u064B-\u065F\u0670]/g;

export function slugifyArabic(input: string) {
  const slug = input
    .normalize("NFKD")
    .replace(arabicDiacritics, "")
    .replace(/[إأآا]/g, "ا")
    .replace(/ى/g, "ي")
    .replace(/ؤ/g, "و")
    .replace(/ئ/g, "ي")
    .replace(/ة/g, "ه")
    .toLowerCase()
    .replace(/[^a-z0-9\u0600-\u06ff]+/g, "-")
    .replace(/^-+|-+$/g, "")
    .replace(/-{2,}/g, "-");

  return slug || "article";
}

export function normalizeRouteSlug(input: string) {
  try {
    return decodeURIComponent(input);
  } catch {
    return input;
  }
}

/**
 * Reusable SEO Focus Keyword Normalization Utility (Admin Frontend)
 *
 * Enforces the 10-rule normalization pipeline:
 * 1. Trim leading and trailing spaces
 * 2. Collapse repeated internal spaces
 * 3. Preserve valid multi-word phrases
 * 4. Normalize Unicode text (NFC)
 * 5. Case-insensitive duplicate detection (preserving original casing of first occurrence)
 * 6. Reject empty tags
 * 7. Reject tags containing only punctuation or symbols
 * 8. Strip invalid leading/trailing separators (commas, semicolons, pipes)
 * 9. Preserve valid technical terms (model numbers, hyphenated terms, alphanumeric codes)
 * 10. Store clean structured values
 */

export function normalizeSingleKeyword(raw: string): string | null {
  if (typeof raw !== "string") return null;

  let cleaned = raw.normalize("NFC");
  cleaned = cleaned.replace(/^[,;|،؛\s]+|[,;|،؛\s]+$/g, "");
  cleaned = cleaned.trim().replace(/\s+/g, " ");

  if (!cleaned) return null;

  const hasLetterOrDigit = /[\p{L}\p{N}]/u.test(cleaned);
  if (!hasLetterOrDigit) return null;

  return cleaned;
}

export function normalizeKeywordList(
  inputs: Array<string | null | undefined> | string | null | undefined
): string[] {
  if (!inputs) return [];

  const rawItems: string[] = [];

  if (typeof inputs === "string") {
    const trimmed = inputs.trim();
    if (trimmed.startsWith("[") && trimmed.endsWith("]")) {
      try {
        const parsed = JSON.parse(trimmed);
        if (Array.isArray(parsed)) {
          parsed.forEach((item) => {
            if (typeof item === "string") rawItems.push(item);
          });
        }
      } catch {
        rawItems.push(...trimmed.split(/[,;\n|،؛]+/));
      }
    } else {
      rawItems.push(...trimmed.split(/[,;\n|،؛]+/));
    }
  } else if (Array.isArray(inputs)) {
    for (const item of inputs) {
      if (typeof item === "string") {
        if (/[,;\n|،؛]/.test(item)) {
          rawItems.push(...item.split(/[,;\n|،؛]+/));
        } else {
          rawItems.push(item);
        }
      }
    }
  }

  const seenLower = new Set<string>();
  const result: string[] = [];

  for (const raw of rawItems) {
    const normalized = normalizeSingleKeyword(raw);
    if (!normalized) continue;

    const canonicalKey = normalized.toLocaleLowerCase();
    if (seenLower.has(canonicalKey)) continue;

    seenLower.add(canonicalKey);
    result.push(normalized);
  }

  return result;
}

export function serializeKeywords(keywords: string[]): string {
  return normalizeKeywordList(keywords).join(", ");
}


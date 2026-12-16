export const UNITS = [1, 2, 3, 4, 5];

/**
 * Resolve a single unit number (1-5) for a resource, or null for all-unit resources.
 * Explicit `unit: null` always stays unassigned; legacy records without `unit`
 * only infer a unit from single-unit titles, not multi-unit or all-unit labels.
 */
export function getResourceUnit(resource) {
  if (!resource || resource.unit === null) return null;
  const unitNumber = Number(resource.unit);
  if (Number.isInteger(unitNumber) && unitNumber >= 1 && unitNumber <= 5) return unitNumber;
  if (resource.unit !== undefined && resource.unit !== "") return null;

  const title = String(resource.title || "");
  if (/\b(?:all\s*units?|complete\s*notes|units?\s*\d+\s*[,&\-–/]\s*\d+)\b/i.test(title)) {
    return null;
  }
  const match = title.match(/\bunit\s*(\d+)\b/i);
  const unit = match ? Number(match[1]) : null;
  return unit >= 1 && unit <= 5 ? unit : null;
}

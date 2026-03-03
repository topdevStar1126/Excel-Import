import { TARGET_FIELDS, type MappedRow } from "./store";

const fieldMap = Object.fromEntries(TARGET_FIELDS.map((f) => [f.key, f]));
const requiredKeys = TARGET_FIELDS.filter((f) => f.required).map((f) => f.key);
const uniqueKeyFields = TARGET_FIELDS.filter((f) => f.uniqueKey).map((f) => f.key);

/**
 * Apply column mapping to raw rows, validate, detect duplicates.
 */
export function validateAndMap(
  rows: Record<string, string>[],
  mapping: Record<string, string>
): MappedRow[] {
  const result: MappedRow[] = [];
  const seenKeys = new Map<string, number>(); // compositeKey -> first rowNumber

  for (let i = 0; i < rows.length; i++) {
    const raw = rows[i];
    const mapped: Record<string, string> = {};
    const errors: string[] = [];

    // Apply mapping
    for (const [sourceCol, targetField] of Object.entries(mapping)) {
      if (targetField && raw[sourceCol] !== undefined) {
        mapped[targetField] = raw[sourceCol];
      }
    }

    // Normalize dates
    if (mapped.record_date) {
      const normalized = normalizeDate(mapped.record_date);
      if (normalized) {
        mapped.record_date = normalized;
      } else {
        errors.push(`Invalid date: "${mapped.record_date}"`);
      }
    }

    // Required field check
    for (const key of requiredKeys) {
      if (!mapped[key] || mapped[key].trim() === "") {
        errors.push(`Missing required: ${fieldMap[key].label}`);
      }
    }

    // Type validation
    for (const [key, value] of Object.entries(mapped)) {
      if (!value || !fieldMap[key]) continue;
      if (fieldMap[key].type === "decimal" && isNaN(Number(value))) {
        errors.push(`"${fieldMap[key].label}" must be a number, got "${value}"`);
      }
    }

    // Duplicate detection
    let status: MappedRow["status"] = errors.length > 0 ? "error" : "valid";
    const compositeKey = uniqueKeyFields.map((k) => mapped[k] || "").join("|");

    if (status === "valid" && compositeKey) {
      if (seenKeys.has(compositeKey)) {
        status = "duplicate";
        errors.push(`Duplicate of row ${seenKeys.get(compositeKey)! + 2}`);
      } else {
        seenKeys.set(compositeKey, i);
      }
    }

    result.push({
      rowNumber: i + 2, // +2 because row 1 is headers, data starts at 2
      raw,
      mapped,
      status,
      errors,
    });
  }

  return result;
}

function normalizeDate(value: string): string | null {
  if (!value) return null;

  // Excel serial number
  const num = Number(value);
  if (!isNaN(num) && num > 30000 && num < 100000) {
    const date = new Date((num - 25569) * 86400 * 1000);
    return date.toISOString().split("T")[0];
  }

  // Try parsing common formats
  const d = new Date(value);
  if (!isNaN(d.getTime())) {
    return d.toISOString().split("T")[0];
  }

  return null;
}

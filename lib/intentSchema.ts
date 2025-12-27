export const INTENT_CATEGORIES = [
  "math",
  "logic",
  "coding",
  "creative",
  "vision",
  "speed",
  "costSensitivity",
] as const;

export type IntentCategory = (typeof INTENT_CATEGORIES)[number];

export type IntentWeights = Record<IntentCategory, number>;

export function assertIntentWeights(value: unknown): asserts value is IntentWeights {
  if (typeof value !== "object" || value === null || Array.isArray(value)) {
    throw new Error("Intent validation failed: expected an object");
  }

  const obj = value as Record<string, unknown>;

  for (const key of INTENT_CATEGORIES) {
    if (!(key in obj)) {
      throw new Error(`Intent validation failed: missing key '${key}'`);
    }

    const v = obj[key];
    if (typeof v !== "number" || !Number.isFinite(v)) {
      throw new Error(`Intent validation failed: key '${key}' must be a finite number`);
    }

    if (v < 0 || v > 1) {
      throw new Error(`Intent validation failed: key '${key}' must be in [0, 1]`);
    }
  }

  const allowed = new Set<string>(INTENT_CATEGORIES);
  for (const extraKey of Object.keys(obj)) {
    if (!allowed.has(extraKey)) {
      throw new Error(`Intent validation failed: unexpected key '${extraKey}'`);
    }
  }
}

export function parseIntentWeightsJson(json: string): IntentWeights {
  const parsed: unknown = JSON.parse(json);
  assertIntentWeights(parsed);
  return parsed;
}

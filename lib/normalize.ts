import type { IntentCategory, IntentWeights } from "./intentSchema";
import { INTENT_CATEGORIES } from "./intentSchema";
import type { ModelSpec } from "./modelRegistry";

export type NormalizedScoringVector = Record<IntentCategory, number>;

export function clamp01(n: number): number {
  if (n <= 0) return 0;
  if (n >= 1) return 1;
  return n;
}

export function normalizeBoundedScore(raw: number | undefined, max = 100): number {
  if (typeof raw !== "number" || !Number.isFinite(raw)) return 0;
  if (max <= 0) return 0;
  return clamp01(raw / max);
}

export function normalizeToUnitInterval(
  value: number,
  min: number,
  max: number,
): number {
  if (!Number.isFinite(value) || !Number.isFinite(min) || !Number.isFinite(max)) {
    return 0;
  }
  if (max === min) return 1;
  return clamp01((value - min) / (max - min));
}

export function normalizeModelsForScoring(models: ModelSpec[]):
  | { model: ModelSpec; scores: NormalizedScoringVector }[]
  | never {
  const costs = models.map((m) => m.benchmarks.cost);
  const minCost = Math.min(...costs);
  const maxCost = Math.max(...costs);

  const maxSpeed = models.reduce((acc, m) => {
    const s = m.benchmarks.speed;
    if (typeof s !== "number" || !Number.isFinite(s)) return acc;
    return Math.max(acc, s);
  }, 0);

  return models.map((model) => {
    const b = model.benchmarks;

    const invertedCost =
      maxCost === minCost
        ? 1
        : clamp01(1 - normalizeToUnitInterval(b.cost, minCost, maxCost));

    const normalizedSpeed =
      typeof b.speed === "number" && Number.isFinite(b.speed) && maxSpeed > 0
        ? clamp01(b.speed / maxSpeed)
        : 0;

    const scores: NormalizedScoringVector = {
      math: normalizeBoundedScore(b.math),
      logic: normalizeBoundedScore(b.logic),
      coding: normalizeBoundedScore(b.coding),
      creative: normalizeBoundedScore(b.creative),
      vision: normalizeBoundedScore(b.vision),
      speed: normalizedSpeed,
      costSensitivity: invertedCost,
    };

    for (const k of INTENT_CATEGORIES) {
      if (typeof scores[k] !== "number" || !Number.isFinite(scores[k])) {
        scores[k] = 0;
      }
      scores[k] = clamp01(scores[k]);
    }

    return { model, scores };
  });
}

export function scoreModel(intent: IntentWeights, scores: NormalizedScoringVector): {
  finalScore: number;
  contributions: Record<IntentCategory, number>;
} {
  let finalScore = 0;
  const contributions = {} as Record<IntentCategory, number>;

  for (const k of INTENT_CATEGORIES) {
    const c = intent[k] * scores[k];
    contributions[k] = c;
    finalScore += c;
  }

  return { finalScore, contributions };
}

import type { IntentCategory, IntentWeights } from "./intentSchema";
import { INTENT_CATEGORIES } from "./intentSchema";
import { MODEL_REGISTRY } from "./modelRegistry";
import { normalizeModelsForScoring, scoreModel } from "./normalize";

export type RankedModel = {
  name: string;
  finalScore: number;
  topFactor: IntentCategory;
};

export function calculateTopModels(intent: IntentWeights): RankedModel[] {
  const normalized = normalizeModelsForScoring(MODEL_REGISTRY);

  const ranked: RankedModel[] = normalized.map(({ model, scores }) => {
    const { finalScore, contributions } = scoreModel(intent, scores);

    let topFactor: IntentCategory = INTENT_CATEGORIES[0];
    let best = contributions[topFactor];

    for (const k of INTENT_CATEGORIES) {
      const v = contributions[k];
      if (v > best) {
        best = v;
        topFactor = k;
      }
    }

    return {
      name: model.name,
      finalScore,
      topFactor,
    };
  });

  ranked.sort((a, b) => {
    const d = b.finalScore - a.finalScore;
    if (d !== 0) return d;
    return a.name.localeCompare(b.name);
  });

  return ranked.slice(0, 3);
}

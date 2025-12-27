"use server";

import { calculateTopModels } from "../lib/recommendationEngine";
import type { RankedModel } from "../lib/recommendationEngine";
import type { IntentWeights } from "../lib/intentSchema";
import { classifyIntentWeights, fallbackIntentWeights } from "../lib/semanticIntentClassifier";

export type RouteModelsState = {
  query: string;
  intent: IntentWeights | null;
  intentSource: "llm" | "fallback" | null;
  ranked: RankedModel[];
  error: string | null;
};

export async function routeModelsAction(
  _prevState: RouteModelsState,
  formData: FormData,
): Promise<RouteModelsState> {
  const queryRaw = formData.get("query");
  const query = typeof queryRaw === "string" ? queryRaw : "";

  try {
    const intent = await classifyIntentWeights(query);
    const ranked = calculateTopModels(intent);

    return {
      query,
      intent,
      intentSource: "llm",
      ranked,
      error: null,
    };
  } catch (e) {
    const message = e instanceof Error ? e.message : "Unknown error";

    const shouldFallback =
      message.includes("insufficient_quota") || message.includes("Missing OPENAI_API_KEY");

    if (shouldFallback) {
      const intent = fallbackIntentWeights();
      const ranked = calculateTopModels(intent);

      return {
        query,
        intent,
        intentSource: "fallback",
        ranked,
        error: null,
      };
    }

    return {
      query,
      intent: null,
      intentSource: null,
      ranked: [],
      error: message,
    };
  }
}

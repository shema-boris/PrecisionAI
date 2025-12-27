import type { IntentWeights } from "./intentSchema";
import { assertIntentWeights } from "./intentSchema";

// Boundary: LLM is used ONLY to extract semantic intent weights.
// No model selection, ranking, or scoring is allowed here.

export function fallbackIntentWeights(): IntentWeights {
  const intent: IntentWeights = {
    math: 0.5,
    logic: 0.5,
    coding: 0.5,
    creative: 0.3,
    vision: 0.3,
    speed: 0.5,
    costSensitivity: 0.4,
  };
  assertIntentWeights(intent);
  return intent;
}

function extractJsonObject(text: string): string {
  const start = text.indexOf("{");
  const end = text.lastIndexOf("}");
  if (start === -1 || end === -1 || end <= start) {
    throw new Error("Intent classifier returned non-JSON output");
  }
  return text.slice(start, end + 1);
}

export async function classifyIntentWeights(query: string): Promise<IntentWeights> {
  const apiKey = process.env.OPENAI_API_KEY;
  if (!apiKey) {
    throw new Error("Missing OPENAI_API_KEY in environment");
  }

  const trimmed = query.trim();
  if (!trimmed) {
    throw new Error("Query must be a non-empty string");
  }

  const model = process.env.OPENAI_MODEL ?? "gpt-4o-mini";

  const system =
    "You are a semantic intent classifier. Return JSON only. Do not recommend models. Do not include benchmarks. Do not explain. Output must match this exact schema with all keys present and numeric values in [0,1]: {\"math\":number,\"logic\":number,\"coding\":number,\"creative\":number,\"vision\":number,\"speed\":number,\"costSensitivity\":number}. Weights represent importance, not confidence.";

  const endpoint = "https://api.openai.com/v1/chat/completions";

  const basePayload = {
    model,
    temperature: 0,
    max_tokens: 220,
    messages: [
      { role: "system", content: system },
      { role: "user", content: trimmed },
    ],
  };

  const headers = {
    "Content-Type": "application/json",
    Authorization: `Bearer ${apiKey}`,
  };

  let res = await fetch(endpoint, {
    method: "POST",
    headers,
    body: JSON.stringify({
      ...basePayload,
      response_format: { type: "json_object" },
    }),
  });

  if (!res.ok && res.status === 400) {
    res = await fetch(endpoint, {
      method: "POST",
      headers,
      body: JSON.stringify(basePayload),
    });
  }

  if (!res.ok) {
    const body = await res.text().catch(() => "");
    throw new Error(`Intent classifier request failed: ${res.status} ${res.statusText}${body ? ` - ${body}` : ""}`);
  }

  const data: unknown = await res.json();
  const content = (data as any)?.choices?.[0]?.message?.content;
  if (typeof content !== "string") {
    throw new Error("Intent classifier response missing content");
  }

  const jsonText = extractJsonObject(content);
  const parsed: unknown = JSON.parse(jsonText);
  assertIntentWeights(parsed);
  return parsed;
}

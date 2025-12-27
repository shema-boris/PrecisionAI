"use client";

import { useActionState, useMemo } from "react";

import type { RouteModelsState } from "../app/actions";
import { routeModelsAction } from "../app/actions";
import { INTENT_CATEGORIES } from "../lib/intentSchema";
import type { IntentCategory, IntentWeights } from "../lib/intentSchema";
import { ModelCard } from "./ModelCard";

const INITIAL_STATE: RouteModelsState = {
  query: "",
  intent: null,
  intentSource: null,
  ranked: [],
  error: null,
};

function labelForCategory(category: IntentCategory): string {
  switch (category) {
    case "math":
      return "Math";
    case "logic":
      return "Logic";
    case "coding":
      return "Coding";
    case "creative":
      return "Creative";
    case "vision":
      return "Vision";
    case "speed":
      return "Speed";
    case "costSensitivity":
      return "Cost";
  }
}

function topIntentLabels(intent: IntentWeights): string {
  const sorted = [...INTENT_CATEGORIES]
    .map((k) => ({ k, v: intent[k] }))
    .sort((a, b) => b.v - a.v)
    .filter((x) => x.v > 0);

  const top = sorted.slice(0, 2).map((x) => labelForCategory(x.k));
  return top.length ? top.join(" + ") : "Low weighting";
}

export function RouterConsole() {
  const [state, action, isPending] = useActionState(routeModelsAction, INITIAL_STATE);

  const explanation = useMemo(() => {
    if (!state.intent) return null;
    return topIntentLabels(state.intent);
  }, [state.intent]);

  return (
    <div className="container">
      <header className="header">
        <div className="titleRow">
          <h1 className="title">AI Engine Router</h1>
          <div className="subtitle">Semantic Intent → Deterministic Scoring</div>
        </div>
      </header>

      <section className="panel">
        <form action={action} className="commandForm">
          <div className="commandBox">
            <div className="promptGlyph">&gt;</div>
            <input
              name="query"
              className="commandInput"
              placeholder="Describe your task intent (math, coding, vision, speed, cost…)"
              defaultValue={state.query}
              autoComplete="off"
              spellCheck={false}
            />
            <button className="commandButton" type="submit" disabled={isPending}>
              {isPending ? "Routing…" : "Route"}
            </button>
          </div>
        </form>

        {state.intentSource === "fallback" ? (
          <div className="fallbackBanner">
            Intent source: deterministic fallback (LLM unavailable). Rankings remain deterministic.
          </div>
        ) : null}

        {state.error ? <div className="error">{state.error}</div> : null}
      </section>

      {state.intent ? (
        <section className="grid">
          <div className="intentPanel">
            <div className="sectionTitle">Parsed Intent Weights</div>
            <div className="intentList">
              {INTENT_CATEGORIES.map((k) => {
                const v = state.intent![k];
                const emphasis = v >= 0.65;
                return (
                  <div key={k} className={emphasis ? "intentRow intentRowHot" : "intentRow"}>
                    <div className="intentLabel">{labelForCategory(k)}</div>
                    <div className="intentBar">
                      <div className="intentFill" style={{ width: `${Math.round(v * 100)}%` }} />
                    </div>
                    <div className="intentValue">{v.toFixed(2)}</div>
                  </div>
                );
              })}
            </div>
          </div>

          <div className="leaderboard">
            <div className="sectionTitle">Leaderboard</div>
            <div className="cards">
              {state.ranked.map((m, idx) => (
                <ModelCard
                  key={m.name}
                  rank={idx + 1}
                  model={m}
                  explanation={
                    explanation
                      ? `Ranked #${idx + 1} due to high ${explanation} weighting`
                      : `Ranked #${idx + 1} due to intent weighting`
                  }
                />
              ))}
            </div>
          </div>
        </section>
      ) : (
        <section className="hint">
          Enter a query to classify semantic intent weights, then the deterministic engine will rank models.
        </section>
      )}

      <footer className="footer">
        <div className="footerNote">
          LLMs interpret intent only. Rankings are deterministic code.
        </div>
      </footer>
    </div>
  );
}

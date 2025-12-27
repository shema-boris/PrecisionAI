import type { RankedModel } from "../lib/recommendationEngine";

export function ModelCard({
  rank,
  model,
  explanation,
}: {
  rank: number;
  model: RankedModel;
  explanation: string;
}) {
  const isTop = rank === 1;

  return (
    <div className={isTop ? "card cardTop" : "card"}>
      <div className="cardHeader">
        <div className={isTop ? "rank rankTop" : "rank"}>#{rank}</div>
        <div className="modelName">{model.name}</div>
        <div className={isTop ? "badge badgeTop" : "badge"}>{model.topFactor}</div>
      </div>

      <div className="scoreRow">
        <div className="scoreLabel">Final Score</div>
        <div className={isTop ? "scoreValue scoreValueTop" : "scoreValue"}>
          {model.finalScore.toFixed(3)}
        </div>
      </div>

      <div className="explanation">{explanation}</div>
    </div>
  );
}

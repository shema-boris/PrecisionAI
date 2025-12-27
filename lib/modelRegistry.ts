export type ModelBenchmarksRaw = {
  math?: number;
  logic?: number;
  coding?: number;
  creative?: number;
  vision?: number;
  speed?: number;
  cost: number;
};

export type ModelSpec = {
  name: string;
  benchmarks: ModelBenchmarksRaw;
};

export const MODEL_REGISTRY: ModelSpec[] = [
  {
    name: "GPT-5.2 Thinking",
    benchmarks: {
      math: 100,
      logic: 54.2,
      coding: 80,
      cost: 1.75,
    },
  },
  {
    name: "Claude 4.5 Sonnet",
    benchmarks: {
      math: 91,
      logic: 32,
      coding: 82,
      cost: 3.0,
    },
  },
  {
    name: "Gemini 3 Pro",
    benchmarks: {
      math: 100,
      logic: 54,
      coding: 76.2,
      vision: 95,
      cost: 1.25,
    },
  },
  {
    name: "Llama 4 Scout",
    benchmarks: {
      math: 85,
      logic: 28,
      coding: 70,
      speed: 2600,
      cost: 0.15,
    },
  },
];

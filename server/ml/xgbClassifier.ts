/**
 * Pure TypeScript XGBoost-style Regularized Gradient Boosted Decision Tree Classifier
 *
 * Implements multi-class softmax cross-entropy boosting with:
 * - Second-order Taylor expansion gradients (g = p - y) and diagonal Hessians (h = 2p(1-p))
 * - L2-regularized optimal leaf weights: w = -sum(g) / (sum(h) + lambda)
 * - Exact XGBoost split gain with minimum split loss penalty (gamma)
 * - Shrinkage learning rate (eta) and depth-limited regression trees
 */

export type VerdictLabel = 'Good' | 'Average' | 'Bad';
export const VERDICT_CLASSES: readonly VerdictLabel[] = ['Good', 'Average', 'Bad'] as const;

export interface MovieSentimentFeatures {
  posRatio: number; // [0, 1]
  negRatio: number; // [0, 1]
  netSentiment: number; // posRatio - negRatio in [-1, 1]
  sentencePolarityMean: number; // mean compound score from lexicon sentence analyzer [-1, 1]
  praiseCriticismBalance: number; // (posSentences - negSentences) / total [-1, 1]
  ratingConsensus: number; // 1 - normalized entropy in [0, 1]
}

interface TreeNode {
  leafValue?: number;
  featureIndex?: number;
  threshold?: number;
  left?: TreeNode;
  right?: TreeNode;
}

interface TrainingSample {
  x: number[];
  label: number; // 0 = Good, 1 = Average, 2 = Bad
}

const FEATURE_NAMES: ReadonlyArray<keyof MovieSentimentFeatures> = [
  'posRatio',
  'negRatio',
  'netSentiment',
  'sentencePolarityMean',
  'praiseCriticismBalance',
  'ratingConsensus',
];

const XGB_PARAMS = {
  nEstimators: 32,
  learningRate: 0.24,
  maxDepth: 2,
  regLambda: 1.5,
  gamma: 0.04,
  minChildWeight: 1.0,
} as const;

function vectorize(f: MovieSentimentFeatures): number[] {
  return [
    f.posRatio,
    f.negRatio,
    f.netSentiment,
    f.sentencePolarityMean,
    f.praiseCriticismBalance,
    f.ratingConsensus,
  ];
}

export function computeConsensus(posPct: number, neuPct: number, negPct: number): number {
  const total = Math.max(posPct + neuPct + negPct, 1);
  const probs = [posPct / total, neuPct / total, negPct / total];
  let entropy = 0;
  for (const p of probs) {
    if (p > 1e-9) {
      entropy -= p * Math.log(p);
    }
  }
  const normalized = entropy / Math.log(3);
  return Number(Math.max(0, Math.min(1, 1 - normalized)).toFixed(4));
}

function buildTrainingSet(): TrainingSample[] {
  // Representative labeled audience-reception feature records across 3 classes:
  // [pos, neu, neg, sentencePolarity, praiseCriticismBalance]
  const raw: Array<[number, number, number, number, number, number]> = [
    // Class 0: Good (broadly positive audience reception)
    [92, 5, 3, 0.62, 0.72, 0],
    [88, 8, 4, 0.54, 0.58, 0],
    [84, 11, 5, 0.45, 0.50, 0],
    [81, 13, 6, 0.42, 0.44, 0],
    [79, 13, 8, 0.38, 0.40, 0],
    [76, 15, 9, 0.35, 0.36, 0],
    [74, 16, 10, 0.29, 0.32, 0],
    [71, 18, 11, 0.24, 0.28, 0],
    [68, 20, 12, 0.20, 0.22, 0],
    [66, 20, 14, 0.16, 0.18, 0],
    [64, 22, 14, 0.18, 0.15, 0],
    [72, 14, 14, 0.22, 0.20, 0],
    [86, 9, 5, 0.51, 0.60, 0],
    [69, 22, 9, 0.28, 0.30, 0],

    // Class 1: Average (mixed, polarized, or lukewarm audience reception)
    [58, 24, 18, 0.08, 0.08, 1],
    [55, 25, 20, 0.05, 0.05, 1],
    [52, 26, 22, 0.04, 0.00, 1],
    [50, 26, 24, 0.01, -0.02, 1],
    [48, 28, 24, -0.02, 0.00, 1],
    [46, 28, 26, -0.04, -0.05, 1],
    [44, 30, 26, -0.03, -0.04, 1],
    [42, 28, 30, -0.08, -0.10, 1],
    [40, 26, 34, -0.10, -0.12, 1],
    [38, 32, 30, -0.05, -0.08, 1],
    [54, 18, 28, 0.02, 0.00, 1],
    [49, 20, 31, -0.05, -0.06, 1],
    [45, 34, 21, 0.03, 0.04, 1],
    [36, 30, 34, -0.12, -0.14, 1],

    // Class 2: Bad (broadly negative audience reception)
    [31, 24, 45, -0.22, -0.32, 2],
    [28, 25, 47, -0.26, -0.38, 2],
    [25, 23, 52, -0.31, -0.45, 2],
    [22, 22, 56, -0.36, -0.50, 2],
    [19, 21, 60, -0.40, -0.55, 2],
    [16, 18, 66, -0.46, -0.60, 2],
    [14, 19, 67, -0.48, -0.62, 2],
    [12, 15, 73, -0.55, -0.72, 2],
    [9, 13, 78, -0.62, -0.80, 2],
    [24, 20, 56, -0.34, -0.48, 2],
    [20, 18, 62, -0.44, -0.58, 2],
    [33, 21, 46, -0.24, -0.35, 2],
  ];

  return raw.map(([pos, neu, neg, sentPol, balance, label]) => ({
    x: vectorize({
      posRatio: pos / 100,
      negRatio: neg / 100,
      netSentiment: (pos - neg) / 100,
      sentencePolarityMean: sentPol,
      praiseCriticismBalance: balance,
      ratingConsensus: computeConsensus(pos, neu, neg),
    }),
    label,
  }));
}

function softmax(logits: number[]): number[] {
  const maxLogit = Math.max(...logits);
  const exps = logits.map((v) => Math.exp(v - maxLogit));
  const sum = exps.reduce((a, b) => a + b, 0);
  return exps.map((e) => e / sum);
}

function leafWeight(sumG: number, sumH: number, lambda: number): number {
  return -sumG / (sumH + lambda);
}

function buildTree(
  X: number[][],
  g: number[],
  h: number[],
  indices: number[],
  depth: number
): TreeNode {
  let sumG = 0;
  let sumH = 0;
  for (const i of indices) {
    sumG += g[i];
    sumH += h[i];
  }

  if (depth >= XGB_PARAMS.maxDepth || indices.length < 4 || sumH < XGB_PARAMS.minChildWeight * 2) {
    return { leafValue: leafWeight(sumG, sumH, XGB_PARAMS.regLambda) };
  }

  const baseScore = (sumG * sumG) / (sumH + XGB_PARAMS.regLambda);
  let bestGain = 0;
  let bestFeature = -1;
  let bestThreshold = 0;
  let bestLeft: number[] = [];
  let bestRight: number[] = [];

  for (let feat = 0; feat < FEATURE_NAMES.length; feat++) {
    const sorted = [...indices].sort((a, b) => X[a][feat] - X[b][feat]);
    let leftG = 0;
    let leftH = 0;

    for (let k = 0; k < sorted.length - 1; k++) {
      const idx = sorted[k];
      const nextIdx = sorted[k + 1];
      leftG += g[idx];
      leftH += h[idx];

      if (X[idx][feat] === X[nextIdx][feat]) continue;
      const rightG = sumG - leftG;
      const rightH = sumH - leftH;

      if (leftH < XGB_PARAMS.minChildWeight || rightH < XGB_PARAMS.minChildWeight) continue;

      const gain =
        0.5 *
          ((leftG * leftG) / (leftH + XGB_PARAMS.regLambda) +
            (rightG * rightG) / (rightH + XGB_PARAMS.regLambda) -
            baseScore) -
        XGB_PARAMS.gamma;

      if (gain > bestGain) {
        bestGain = gain;
        bestFeature = feat;
        bestThreshold = 0.5 * (X[idx][feat] + X[nextIdx][feat]);
        bestLeft = sorted.slice(0, k + 1);
        bestRight = sorted.slice(k + 1);
      }
    }
  }

  if (bestFeature === -1 || bestLeft.length === 0 || bestRight.length === 0) {
    return { leafValue: leafWeight(sumG, sumH, XGB_PARAMS.regLambda) };
  }

  return {
    featureIndex: bestFeature,
    threshold: bestThreshold,
    left: buildTree(X, g, h, bestLeft, depth + 1),
    right: buildTree(X, g, h, bestRight, depth + 1),
  };
}

function predictTree(node: TreeNode, x: number[]): number {
  if (node.leafValue !== undefined) {
    return node.leafValue;
  }
  const fi = node.featureIndex ?? 0;
  const thr = node.threshold ?? 0;
  if (x[fi] <= thr) {
    return node.left ? predictTree(node.left, x) : 0;
  }
  return node.right ? predictTree(node.right, x) : 0;
}

class XGBoostSoftmaxModel {
  private readonly trees: TreeNode[][]; // [round][class]
  private readonly baseScores = [0, 0, 0];

  constructor() {
    const samples = buildTrainingSet();
    const X = samples.map((s) => s.x);
    const y = samples.map((s) => s.label);
    const n = samples.length;
    const K = VERDICT_CLASSES.length;
    const allIndices = Array.from({ length: n }, (_, i) => i);

    const logits: number[][] = Array.from({ length: n }, () => [...this.baseScores]);
    this.trees = [];

    for (let round = 0; round < XGB_PARAMS.nEstimators; round++) {
      const probs = logits.map(softmax);
      const roundTrees: TreeNode[] = [];

      for (let k = 0; k < K; k++) {
        const g: number[] = new Array(n);
        const h: number[] = new Array(n);
        for (let i = 0; i < n; i++) {
          const p = probs[i][k];
          g[i] = p - (y[i] === k ? 1 : 0);
          // Multiclass softmax diagonal Hessian upper bound used by XGBoost
          h[i] = Math.max(2 * p * (1 - p), 1e-4);
        }

        const tree = buildTree(X, g, h, allIndices, 0);
        roundTrees.push(tree);

        for (let i = 0; i < n; i++) {
          logits[i][k] += XGB_PARAMS.learningRate * predictTree(tree, X[i]);
        }
      }

      this.trees.push(roundTrees);
    }
  }

  predict(features: MovieSentimentFeatures): {
    verdict: VerdictLabel;
    probabilities: Record<VerdictLabel, number>;
    confidence: number;
    modelName: string;
    features: MovieSentimentFeatures;
  } {
    const x = vectorize(features);
    const logits = [...this.baseScores];

    for (const roundTrees of this.trees) {
      for (let k = 0; k < VERDICT_CLASSES.length; k++) {
        logits[k] += XGB_PARAMS.learningRate * predictTree(roundTrees[k], x);
      }
    }

    const probs = softmax(logits);
    let bestIdx = 0;
    for (let k = 1; k < probs.length; k++) {
      if (probs[k] > probs[bestIdx]) bestIdx = k;
    }

    const pGood = Math.round(probs[0] * 100);
    const pAvg = Math.round(probs[1] * 100);
    const pBad = Math.max(0, 100 - pGood - pAvg);

    const probabilities: Record<VerdictLabel, number> = {
      Good: pGood,
      Average: pAvg,
      Bad: pBad,
    };

    return {
      verdict: VERDICT_CLASSES[bestIdx],
      probabilities,
      confidence: probabilities[VERDICT_CLASSES[bestIdx]],
      modelName: 'XGBoost GBDT · Lexicon Sentiment',
      features,
    };
  }
}

let cachedModel: XGBoostSoftmaxModel | null = null;

export function getXGBClassifier(): XGBoostSoftmaxModel {
  if (!cachedModel) {
    cachedModel = new XGBoostSoftmaxModel();
  }
  return cachedModel;
}

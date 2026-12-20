/**
 * Fast lexicon + rule-based movie-review sentence sentiment analyzer (VADER/AFINN-style).
 * Handles negations, intensifiers/downtoners, and contrast clauses ("but", "however", "though").
 */

const MOVIE_LEXICON: Record<string, number> = {
  // Strong positive (+2.5 to +3.5)
  masterpiece: 3.4,
  extraordinary: 3.2,
  breathtaking: 3.2,
  stunning: 3.0,
  brilliant: 3.0,
  unforgettable: 3.0,
  triumph: 3.0,
  phenomenal: 3.1,
  magnificent: 3.0,
  captivating: 2.8,
  devastating: 2.0, // in cinema praise context, paired with emotional resonance
  mesmerizing: 2.9,
  riveting: 2.8,
  gripped: 2.6,
  commanding: 2.6,
  superb: 2.9,
  outstanding: 2.9,
  exquisite: 2.8,
  remarkable: 2.7,
  towering: 2.5,
  monumental: 2.5,
  luminous: 2.5,
  resonant: 2.4,
  resonate: 2.3,
  resonates: 2.3,
  loved: 2.8,
  love: 2.6,

  // Moderate positive (+1.2 to +2.4)
  great: 2.2,
  excellent: 2.4,
  beautiful: 2.2,
  moving: 2.1,
  honest: 1.9,
  authentic: 2.0,
  understated: 1.5,
  restraint: 1.6,
  chemistry: 1.8,
  poise: 1.8,
  wit: 1.7,
  sharp: 1.7,
  razor: 1.5,
  amplifies: 1.4,
  visceral: 1.9,
  spectacle: 1.8,
  charm: 1.9,
  charming: 2.0,
  compelling: 2.1,
  impressive: 2.0,
  praised: 2.1,
  celebrated: 2.2,
  admired: 1.9,
  strong: 1.7,
  solid: 1.5,
  smart: 1.6,
  clever: 1.7,
  tense: 1.2,
  tension: 1.2,
  anchored: 1.5,
  anchors: 1.5,
  carries: 1.5,
  enjoyed: 1.8,
  good: 1.7,
  well: 1.2,
  wonderful: 2.4,
  terrific: 2.3,
  nuanced: 1.9,
  heartfelt: 2.2,
  thoughtful: 1.8,
  engaging: 2.0,
  haunting: 1.8,
  memorable: 2.0,
  vivid: 1.7,
  intimate: 1.6,
  nostalgic: 1.1,
  rare: 1.2,
  best: 2.4,
  fantastic: 2.5,
  fresh: 1.5,
  funny: 1.8,
  humour: 1.4,
  humor: 1.4,
  hilarious: 2.3,
  rewarding: 2.0,
  satisfying: 2.1,
  depth: 1.5,
  rich: 1.6,
  tactile: 1.5,
  lively: 1.4,

  // Mild positive (+0.5 to +1.1)
  interesting: 1.0,
  intriguing: 1.1,
  decent: 0.9,
  watchable: 0.8,
  enjoyable: 1.4,
  fine: 0.6,
  dry: 0.4,
  ambiguous: 0.1,

  // Mild negative (-0.5 to -1.2)
  slow: -1.1,
  unhurried: -0.4,
  long: -0.6,
  rushed: -1.2,
  uneven: -1.2,
  minimal: -0.8,
  lightly: -0.7,
  sketched: -0.9,
  predictable: -1.1,
  familiar: -0.6,
  slight: -0.5,
  thin: -1.2,
  underexplained: -1.4,
  mixed: -0.6,
  divided: -0.7,
  ambitious: 0.6,
  campy: -0.4,
  accidental: -0.8,
  unintentional: -1.0,

  // Moderate negative (-1.3 to -2.4)
  choppy: -1.8,
  disjointed: -2.2,
  distracting: -1.8,
  clunky: -1.9,
  flat: -1.8,
  flattened: -1.9,
  bland: -1.8,
  boring: -2.3,
  bored: -2.1,
  dull: -2.1,
  tedious: -2.2,
  weak: -1.9,
  shallow: -1.9,
  hollow: -2.0,
  frustrated: -2.0,
  frustrating: -2.1,
  disappointing: -2.2,
  disappointed: -2.1,
  confusing: -1.7,
  muddled: -1.9,
  messy: -2.0,
  clashed: -1.3,
  compresses: -0.9,
  breaks: -1.5,
  hard: -1.0,
  forgot: -1.5,
  forgettable: -2.2,
  forgettable_: -2.2,
  overstuffed: -1.6,
  drag: -1.7,
  drags: -1.8,
  dragging: -1.8,
  sluggish: -1.8,
  wooden: -2.0,
  stiff: -1.7,
  cringey: -2.2,
  cringe: -2.1,
  cheesy: -1.5,
  generic: -1.6,
  uninspired: -2.0,
  mediocre: -1.8,
  flawed: -1.4,
  criticized: -1.8,
  disliked: -2.2,
  wished: -0.9,
  missing: -1.1,
  underdeveloped: -1.8,
  contrived: -1.9,
  repetitive: -1.6,
  poor: -2.0,
  poorly: -2.1,
  bad: -2.4,
  lazy: -2.0,
  awkward: -1.5,
  unconvincing: -2.0,
  dubbed: -1.1,
  immersion: 0.4,
  melodrama: -1.2,
  avoids: 0.9,

  // Strong negative (-2.5 to -3.5)
  terrible: -3.2,
  awful: -3.2,
  horrible: -3.2,
  unwatchable: -3.4,
  atrocious: -3.4,
  disaster: -3.1,
  catastrophic: -3.1,
  abysmal: -3.3,
  garbage: -3.3,
  trash: -3.0,
  pathetic: -3.0,
  incoherent: -2.8,
  painful: -2.7,
  lifeless: -2.6,
  soulless: -2.7,
  worst: -3.3,
  hate: -3.0,
  hated: -3.1,
  waste: -2.8,
  bafflingly: -2.1,
};

const NEGATIONS = new Set([
  'not',
  'no',
  'never',
  'neither',
  'nor',
  'without',
  'hardly',
  'barely',
  'scarcely',
  'lack',
  'lacks',
  'lacking',
  'fails',
  'failed',
  'refuses',
  'dont',
  "don't",
  'doesnt',
  "doesn't",
  'didnt',
  "didn't",
  'isnt',
  "isn't",
  'wasnt',
  "wasn't",
  'werent',
  "weren't",
  'cant',
  "can't",
  'couldnt',
  "couldn't",
  'wouldnt',
  "wouldn't",
]);

const INTENSIFIERS: Record<string, number> = {
  very: 0.35,
  really: 0.35,
  extremely: 0.5,
  incredibly: 0.5,
  remarkably: 0.4,
  deeply: 0.4,
  utterly: 0.5,
  completely: 0.4,
  totally: 0.35,
  genuinely: 0.35,
  noticeably: 0.3,
  especially: 0.3,
  truly: 0.4,
  quite: 0.2,
  slightly: -0.35,
  somewhat: -0.3,
  barely: -0.45,
  mostly: -0.1,
  fairly: -0.15,
};

const CONTRAST_WORDS = new Set(['but', 'however', 'although', 'though', 'yet', 'except']);

export interface SentenceScore {
  text: string;
  compound: number; // [-1, 1]
  label: 'positive' | 'neutral' | 'negative';
  matchedTerms: number;
}

function tokenize(sentence: string): string[] {
  return sentence
    .toLowerCase()
    .replace(/[’‘]/g, "'")
    .replace(/[^a-z0-9'\s-]/g, ' ')
    .split(/\s+/)
    .filter(Boolean);
}

function normalizeCompound(rawScore: number): number {
  if (rawScore === 0) return 0;
  const alpha = 15;
  const compound = rawScore / Math.sqrt(rawScore * rawScore + alpha);
  return Math.max(-1, Math.min(1, Number(compound.toFixed(4))));
}

export function scoreSentence(text: string): SentenceScore {
  const tokens = tokenize(text);
  let total = 0;
  let matchedTerms = 0;
  let afterContrast = false;

  for (let i = 0; i < tokens.length; i++) {
    const token = tokens[i];
    if (CONTRAST_WORDS.has(token)) {
      // Slightly dampen pre-contrast sentiment so the clause after "but"/"however" carries more weight
      total *= 0.65;
      afterContrast = true;
      continue;
    }

    const baseVal = MOVIE_LEXICON[token];
    if (baseVal === undefined) continue;

    matchedTerms += 1;
    let val = baseVal;

    // Look back up to 2 tokens for degree modifier
    if (i >= 1 && INTENSIFIERS[tokens[i - 1]] !== undefined) {
      const mod = INTENSIFIERS[tokens[i - 1]];
      val += val >= 0 ? mod : -mod;
    }

    // Look back up to 3 tokens for negation
    const lookbackStart = Math.max(0, i - 3);
    let negated = false;
    for (let j = lookbackStart; j < i; j++) {
      if (NEGATIONS.has(tokens[j])) {
        negated = true;
        break;
      }
    }
    if (negated) {
      val *= -0.74;
    }

    if (afterContrast) {
      val *= 1.15;
    }

    total += val;
  }

  const compound = normalizeCompound(total);
  const label: SentenceScore['label'] =
    compound >= 0.08 ? 'positive' : compound <= -0.08 ? 'negative' : 'neutral';

  return { text: text.trim(), compound, label, matchedTerms };
}

export function analyzeSentences(sentences: string[]): {
  scored: SentenceScore[];
  meanCompound: number;
  positiveShare: number;
  negativeShare: number;
  loved: string[];
  disliked: string[];
} {
  const unique = Array.from(
    new Set(sentences.map((s) => s.trim()).filter((s) => s.length >= 8))
  );
  const scored = unique.map(scoreSentence);

  const meanCompound =
    scored.length > 0
      ? Number(
          (scored.reduce((acc, s) => acc + s.compound, 0) / scored.length).toFixed(4)
        )
      : 0;

  const posCount = scored.filter((s) => s.label === 'positive').length;
  const negCount = scored.filter((s) => s.label === 'negative').length;
  const denom = Math.max(scored.length, 1);

  const loved = scored
    .filter((s) => s.compound >= 0.05)
    .sort((a, b) => b.compound - a.compound)
    .slice(0, 3)
    .map((s) => s.text);

  const disliked = scored
    .filter((s) => s.compound <= -0.05)
    .sort((a, b) => a.compound - b.compound)
    .slice(0, 3)
    .map((s) => s.text);

  return {
    scored,
    meanCompound,
    positiveShare: Number((posCount / denom).toFixed(4)),
    negativeShare: Number((negCount / denom).toFixed(4)),
    loved,
    disliked,
  };
}

export function rankOpinions(rawLoved: string[], rawDisliked: string[]): {
  meanCompound: number;
  loved: string[];
  disliked: string[];
} {
  const lovedScores = Array.from(new Set(rawLoved.map((s) => s.trim()).filter((s) => s.length >= 8)))
    .map(scoreSentence)
    .sort((a, b) => b.compound - a.compound);

  const seenLoved = new Set(lovedScores.map((s) => s.text.toLowerCase()));

  const dislikedScores = Array.from(
    new Set(rawDisliked.map((s) => s.trim()).filter((s) => s.length >= 8))
  )
    .filter((s) => !seenLoved.has(s.toLowerCase()))
    .map(scoreSentence)
    .sort((a, b) => a.compound - b.compound);

  const all = [...lovedScores, ...dislikedScores];
  const meanCompound =
    all.length > 0
      ? Number((all.reduce((acc, s) => acc + s.compound, 0) / all.length).toFixed(4))
      : 0;

  return {
    meanCompound,
    loved: lovedScores.slice(0, 3).map((s) => s.text),
    disliked: dislikedScores.slice(0, 3).map((s) => s.text),
  };
}

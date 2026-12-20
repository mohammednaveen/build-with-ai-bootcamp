export type VerdictType = 'Good' | 'Average' | 'Bad';

export interface GroundedSource {
  url: string;
  title?: string;
}

export interface AnalysisMeta {
  classifierModel: string;
  confidence: number;
  probabilities: Record<VerdictType, number>;
  sentencePolarity: number;
}

export interface MovieRecord {
  id: string;
  title: string;
  year: string;
  director: string;
  runtime: string;
  genre: string;
  studio?: string;
  poster?: string;
  imdbId?: string;
  imdbUrl?: string;
  status: 'complete' | 'insufficient';
  verdict?: VerdictType;
  summary?: string;
  pos?: number;
  neu?: number;
  neg?: number;
  sampleCount: string;
  sampleCountNumber: number;
  updatedLabel: string;
  sources: string[];
  groundedLinks?: GroundedSource[];
  loved?: string[];
  disliked?: string[];
  analysisMeta?: AnalysisMeta;
  origin: 'index' | 'live';
}

export type AppView =
  | { kind: 'home' }
  | { kind: 'loading'; label: string; isLive: boolean }
  | { kind: 'result'; movie: MovieRecord }
  | { kind: 'insufficient'; movie: MovieRecord }
  | { kind: 'error'; query: string; reason: 'not_found' | 'api_error'; message: string };

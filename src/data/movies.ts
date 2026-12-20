import type { MovieRecord } from '../types.ts';

export const INDEXED_MOVIES: MovieRecord[] = [
  {
    id: 'past-lives',
    title: 'Past Lives',
    year: '2023',
    director: 'Celine Song',
    runtime: '106 min',
    genre: 'Drama · Romance',
    studio: 'A24',
    imdbId: 'tt13238346',
    imdbUrl: 'https://www.imdb.com/title/tt13238346/',
    poster:
      'https://m.media-amazon.com/images/M/MV5BYjQyMTNhNjUtN2VmYy00NWRhLTkwOTctMGVmNTBmNDIxYjZhXkEyXkFqcGc@._V1_UX600_.jpg',
    status: 'complete',
    verdict: 'Good',
    summary:
      'Viewers praised the quiet emotional restraint and lived-in performances, while a smaller group wished for a brisker middle act.',
    pos: 84,
    neu: 11,
    neg: 5,
    sampleCount: '1,420',
    sampleCountNumber: 1420,
    updatedLabel: 'UPDATED DEC 2026',
    sources: ['Letterboxd', 'Rotten Tomatoes Audience', 'Metacritic User'],
    loved: [
      "Greta Lee and Teo Yoo's understated chemistry carries every scene.",
      'A rare romantic drama that avoids melodrama in favour of honest longing.',
      'The final five minutes resonate long after the credits roll.',
    ],
    disliked: [
      'Deliberate, unhurried pacing feels slow to viewers expecting big plot turns.',
      "Arthur's perspective remains lightly sketched compared to Nora and Hae Sung.",
    ],
    analysisMeta: {
      classifierModel: 'XGBoost GBDT · Lexicon Sentiment',
      confidence: 97,
      probabilities: { Good: 97, Average: 2, Bad: 1 },
      sentencePolarity: 0.2046,
    },
    origin: 'index',
  },
  {
    id: 'dune-part-two',
    title: 'Dune: Part Two',
    year: '2024',
    director: 'Denis Villeneuve',
    runtime: '166 min',
    genre: 'Sci-Fi · Epic',
    studio: 'Warner Bros.',
    imdbId: 'tt15239678',
    imdbUrl: 'https://www.imdb.com/title/tt15239678/',
    poster:
      'https://m.media-amazon.com/images/M/MV5BNTc0YmQxMjEtODI5MC00NjFiLTlkMWUtOGQ5NjFmYWUyZGJhXkEyXkFqcGc@._V1_UX600_.jpg',
    status: 'complete',
    verdict: 'Good',
    summary:
      "Audiences celebrated the towering scale and tactile sound design, though some noted the rapid third-act shift in Paul's arc.",
    pos: 88,
    neu: 8,
    neg: 4,
    sampleCount: '3,840',
    sampleCountNumber: 3840,
    updatedLabel: 'UPDATED DEC 2026',
    sources: ['Letterboxd', 'Rotten Tomatoes Audience', 'IMDb User'],
    loved: [
      'Monumental theatrical cinematography and sandworm sequences built for big screens.',
      "Austin Butler's Feyd-Rautha brings menacing physicality to the second half.",
      "Hans Zimmer's score amplifies tension without drowning out dialogue.",
    ],
    disliked: [
      'Nearly three-hour runtime compresses late political alliances.',
      'Several supporting book characters receive minimal screen time.',
    ],
    analysisMeta: {
      classifierModel: 'XGBoost GBDT · Lexicon Sentiment',
      confidence: 97,
      probabilities: { Good: 97, Average: 2, Bad: 1 },
      sentencePolarity: 0.1342,
    },
    origin: 'index',
  },
  {
    id: 'anatomy-of-a-fall',
    title: 'Anatomy of a Fall',
    year: '2023',
    director: 'Justine Triet',
    runtime: '151 min',
    genre: 'Drama · Mystery',
    studio: 'Neon',
    imdbId: 'tt17009710',
    imdbUrl: 'https://www.imdb.com/title/tt17009710/',
    poster:
      'https://m.media-amazon.com/images/M/MV5BYTk3MjFkZmQtMThiYi00N2JhLTk2YzItZTE5ZGUxZTIyZDVkXkEyXkFqcGc@._V1_UX600_.jpg',
    status: 'complete',
    verdict: 'Good',
    summary:
      "Viewers were gripped by Sandra Hüller's razor-sharp performance and the courtroom tension, even as the ambiguous ending divided some.",
    pos: 81,
    neu: 13,
    neg: 6,
    sampleCount: '1,190',
    sampleCountNumber: 1190,
    updatedLabel: 'UPDATED DEC 2026',
    sources: ['Letterboxd', 'Metacritic User', 'Rotten Tomatoes Audience'],
    loved: [
      "Sandra Hüller's commanding, opaque performance anchors the entire trial.",
      'Dialogue-driven courtroom scenes feel authentic rather than theatrical.',
      'Refuses easy answers, sparking lively post-film debate.',
    ],
    disliked: [
      'Heavy reliance on courtroom testimony slows momentum in the second hour.',
      'Ambiguous resolution frustrated viewers wanting a definitive whodunit.',
    ],
    analysisMeta: {
      classifierModel: 'XGBoost GBDT · Lexicon Sentiment',
      confidence: 97,
      probabilities: { Good: 97, Average: 2, Bad: 1 },
      sentencePolarity: 0.2171,
    },
    origin: 'index',
  },
  {
    id: 'napoleon',
    title: 'Napoleon',
    year: '2023',
    director: 'Ridley Scott',
    runtime: '158 min',
    genre: 'History · Drama',
    studio: 'Apple Original',
    imdbId: 'tt13287846',
    imdbUrl: 'https://www.imdb.com/title/tt13287846/',
    poster:
      'https://m.media-amazon.com/images/M/MV5BZGQ1NGUxNDUtNjg3Yi00ZTZjLWIwOTUtNDBjYWY5ZjVmZGI4XkEyXkFqcGc@._V1_UX600_.jpg',
    status: 'complete',
    verdict: 'Average',
    summary:
      'Viewers admired the grand battle set pieces and dry humour, but felt the rushed biographical structure flattened its central characters.',
    pos: 46,
    neu: 28,
    neg: 26,
    sampleCount: '1,650',
    sampleCountNumber: 1650,
    updatedLabel: 'UPDATED DEC 2026',
    sources: ['Letterboxd', 'IMDb User', 'Metacritic User'],
    loved: [
      'Austerlitz and Waterloo battle sequences deliver visceral historical spectacle.',
      'Vanessa Kirby brings sharp wit and poise to Josephine.',
    ],
    disliked: [
      'Skips rapidly between decades, leaving political motivations underexplained.',
      "Joaquin Phoenix's deadpan portrayal clashed with expectations of a fiery tactician.",
    ],
    analysisMeta: {
      classifierModel: 'XGBoost GBDT · Lexicon Sentiment',
      confidence: 96,
      probabilities: { Good: 2, Average: 96, Bad: 2 },
      sentencePolarity: 0.2086,
    },
    origin: 'index',
  },
  {
    id: 'madame-web',
    title: 'Madame Web',
    year: '2024',
    director: 'S. J. Clarkson',
    runtime: '116 min',
    genre: 'Action · Sci-Fi',
    studio: 'Columbia',
    imdbId: 'tt11057302',
    imdbUrl: 'https://www.imdb.com/title/tt11057302/',
    poster:
      'https://m.media-amazon.com/images/M/MV5BODViOTZiOTQtOTc4ZC00ZjUxLWEzMjItY2ExMmNlNDliNjE4XkEyXkFqcGc@._V1_UX600_.jpg',
    status: 'complete',
    verdict: 'Bad',
    summary:
      'Audiences found the screenplay disjointed and the ADR dialogue distracting, though a handful enjoyed its campy, unintentional humour.',
    pos: 14,
    neu: 19,
    neg: 67,
    sampleCount: '2,110',
    sampleCountNumber: 2110,
    updatedLabel: 'UPDATED DEC 2026',
    sources: ['Rotten Tomatoes Audience', 'Letterboxd', 'IMDb User'],
    loved: [
      "Dakota Johnson's dry, deadpan delivery gives certain scenes accidental charm.",
      'A nostalgic early-2000s aesthetic that some viewers enjoyed as midnight-movie camp.',
    ],
    disliked: [
      'Noticeably re-dubbed villain dialogue breaks immersion throughout.',
      'Promised superhero suits appear only in brief flash-forwards.',
      'Choppy editing makes action sequences hard to follow.',
    ],
    analysisMeta: {
      classifierModel: 'XGBoost GBDT · Lexicon Sentiment',
      confidence: 97,
      probabilities: { Good: 1, Average: 2, Bad: 97 },
      sentencePolarity: 0.0203,
    },
    origin: 'index',
  },
  {
    id: 'the-quiet-archive',
    title: 'The Quiet Archive',
    year: '2025',
    director: 'M. Alvarez',
    runtime: '94 min',
    genre: 'Documentary',
    studio: 'Independent',
    status: 'insufficient',
    sampleCount: '11',
    sampleCountNumber: 11,
    updatedLabel: 'UPDATED DEC 2026',
    sources: ['Letterboxd'],
    origin: 'index',
  },
];

export const HOME_SUGGESTION_IDS = [
  'past-lives',
  'dune-part-two',
  'anatomy-of-a-fall',
  'madame-web',
] as const;

export const RESULT_SWITCHER_IDS = ['past-lives', 'napoleon', 'madame-web'] as const;

export function findIndexedMovie(query: string): MovieRecord | undefined {
  const normalized = query.trim().toLowerCase();
  if (!normalized) return undefined;
  return (
    INDEXED_MOVIES.find((m) => m.id === normalized) ||
    INDEXED_MOVIES.find((m) => m.title.toLowerCase() === normalized) ||
    INDEXED_MOVIES.find((m) => `${m.title.toLowerCase()} (${m.year})` === normalized)
  );
}

export function slugifyTitle(title: string): string {
  return title
    .toLowerCase()
    .replace(/[^a-z0-9]+/g, '-')
    .replace(/^-+|-+$/g, '')
    .slice(0, 64);
}

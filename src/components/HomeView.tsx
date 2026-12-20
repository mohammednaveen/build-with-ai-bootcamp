import { BookOpen } from 'lucide-react';
import { HOME_SUGGESTION_IDS, INDEXED_MOVIES } from '../data/movies.ts';
import type { MovieRecord } from '../types.ts';
import { SearchBar } from './SearchBar.tsx';

interface HomeViewProps {
  onSubmitQuery: (query: string) => void;
  onSelectMovie: (movie: MovieRecord) => void;
  recentMovies: MovieRecord[];
}

const CHIP_STYLES: Record<string, string> = {
  'past-lives': 'bg-primary-sage text-on-primary-sage hover:bg-muted-sage',
  'dune-part-two': 'bg-butter-yellow text-on-butter-yellow hover:bg-muted-sage',
  'anatomy-of-a-fall': 'bg-powder-blue text-on-powder-blue hover:bg-muted-sage',
  'madame-web': 'bg-soft-blush text-on-soft-blush hover:bg-muted-sage',
};

const HOW_IT_WORKS_STEPS = [
  {
    code: '01 · SEARCH',
    title: 'Find the film',
    mobileTitle: 'Find the film',
    desc: 'Enter any theatrical or streaming release.',
  },
  {
    code: '02 · IDENTIFY',
    title: 'Match the edition',
    mobileTitle: 'Match edition',
    desc: 'Verify year and director before sampling.',
  },
  {
    code: '03 · ANALYSE',
    title: 'Weigh sentiment',
    mobileTitle: 'Weigh reviews',
    desc: 'Distill themes across verified public reviews.',
  },
  {
    code: '04 · UNDERSTAND',
    title: 'Read the verdict',
    mobileTitle: 'Read verdict',
    desc: 'See the consensus and sample limits clearly.',
  },
];

export function HomeView({ onSubmitQuery, onSelectMovie, recentMovies }: HomeViewProps) {
  const suggestedMovies = HOME_SUGGESTION_IDS.map((id) =>
    INDEXED_MOVIES.find((m) => m.id === id)
  ).filter((m): m is MovieRecord => Boolean(m));

  return (
    <section className="max-w-4xl mx-auto px-4 md:px-8 py-6 sm:py-12 md:py-16 flex flex-col gap-6 sm:gap-8">
      <div className="flex flex-col gap-3 sm:gap-4 max-w-3xl">
        <div className="inline-flex items-center gap-2 self-start px-3.5 sm:px-4 py-1 sm:py-1.5 rounded-full bg-powder-blue border border-border">
          <BookOpen className="w-4 h-4 text-on-powder-blue shrink-0" aria-hidden="true" />
          <span className="font-mono text-xs text-on-powder-blue">
            <span className="hidden sm:inline">AUDIENCE PERCEPTION DIGEST</span>
            <span className="sm:hidden">AUDIENCE DIGEST</span>
          </span>
        </div>

        <h1 className="font-display font-bold text-[32px] leading-[38px] tracking-[-0.75px] sm:text-[52px] sm:leading-[56px] md:text-[64px] md:leading-[68px] md:tracking-[-1.5px] text-primary-text text-balance">
          Know how audiences actually felt about a film.
        </h1>

        <p className="font-body text-base sm:text-lg leading-6 sm:leading-7 text-primary-text max-w-prose text-pretty">
          Search any movie to turn thousands of scattered public reviews into one clear verdict, a
          single-sentence summary, and what viewers genuinely loved or disliked.
        </p>
      </div>

      <div id="search-section" className="flex flex-col gap-4">
        <SearchBar onSubmitQuery={onSubmitQuery} onSelectMovie={onSelectMovie} variant="hero" />

        <div className="flex flex-col sm:flex-row sm:flex-wrap sm:items-center gap-2 pt-1">
          <span className="font-mono text-xs text-on-background sm:mr-1">
            <span className="hidden sm:inline">TRY:</span>
            <span className="sm:hidden">SUGGESTED SEARCHES</span>
          </span>
          <div className="flex flex-wrap items-center gap-2">
            {suggestedMovies.map((movie) => (
              <button
                key={movie.id}
                type="button"
                onClick={() => onSelectMovie(movie)}
                className={`px-4 py-1.5 rounded-full border border-border font-label text-[13px] font-medium focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-primary-text transition-colors duration-150 whitespace-nowrap shrink-0 cursor-pointer ${
                  CHIP_STYLES[movie.id] || 'bg-primary-sage text-on-primary-sage'
                }`}
              >
                {movie.title}
              </button>
            ))}
          </div>
        </div>

        {recentMovies.length > 0 && (
          <div className="flex flex-wrap items-center gap-x-3 gap-y-1 text-xs text-secondary-text pt-1">
            <span className="font-mono uppercase tracking-wider">Recent:</span>
            {recentMovies.map((movie, idx) => (
              <span key={movie.id} className="inline-flex items-center gap-3">
                {idx > 0 && <span aria-hidden="true">·</span>}
                <button
                  type="button"
                  onClick={() => onSelectMovie(movie)}
                  className="font-body text-sm text-primary-text hover:underline underline-offset-4 cursor-pointer"
                >
                  {movie.title} ({movie.year})
                </button>
              </span>
            ))}
          </div>
        )}
      </div>

      <div
        id="how-it-works"
        className="grid grid-cols-2 lg:grid-cols-4 gap-2 sm:gap-4 pt-5 sm:pt-6 border-t border-border"
      >
        {HOW_IT_WORKS_STEPS.map((step) => (
          <div
            key={step.code}
            className="bg-surface border border-border rounded-lg p-4 flex flex-col gap-1"
          >
            <span className="font-mono text-xs text-secondary-text tabular-nums">{step.code}</span>
            <p className="font-headline font-semibold text-[15px] sm:text-xl leading-6 sm:leading-7 tracking-[-0.2px] text-primary-text">
              <span className="hidden sm:inline">{step.title}</span>
              <span className="sm:hidden">{step.mobileTitle}</span>
            </p>
            <p className="hidden sm:block font-body text-sm text-secondary-text">{step.desc}</p>
          </div>
        ))}
      </div>
    </section>
  );
}

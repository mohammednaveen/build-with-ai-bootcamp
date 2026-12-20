import { AlertCircle, ShieldCheck } from 'lucide-react';
import { HOME_SUGGESTION_IDS, INDEXED_MOVIES } from '../data/movies.ts';
import type { MovieRecord } from '../types.ts';
import { SearchBar } from './SearchBar.tsx';

interface ErrorOrInsufficientViewProps {
  mode: 'insufficient' | 'error';
  movie?: MovieRecord;
  errorQuery?: string;
  errorReason?: 'not_found' | 'api_error';
  errorMessage?: string;
  onSubmitQuery: (query: string) => void;
  onSelectMovie: (movie: MovieRecord) => void;
}

export function ErrorOrInsufficientView({
  mode,
  movie,
  errorQuery,
  errorReason = 'not_found',
  errorMessage,
  onSubmitQuery,
  onSelectMovie,
}: ErrorOrInsufficientViewProps) {
  const recoveryMovies = HOME_SUGGESTION_IDS.slice(0, 3)
    .map((id) => INDEXED_MOVIES.find((m) => m.id === id))
    .filter((m): m is MovieRecord => Boolean(m));

  return (
    <section className="w-full max-w-3xl mx-auto px-4 md:px-8 py-6 sm:py-12 flex flex-col gap-6 sm:gap-8">
      {mode === 'insufficient' && movie ? (
        <div
          role="alert"
          className="bg-powder-blue border border-border rounded-xl p-6 md:p-8 flex flex-col gap-4 md:gap-6"
        >
          <div className="flex flex-wrap items-center justify-between gap-2">
            <span className="inline-flex items-center px-3 sm:px-4 py-1 rounded-full bg-surface border border-border font-mono text-xs text-primary-text whitespace-nowrap">
              <span className="hidden sm:inline">INSUFFICIENT REVIEW SAMPLE</span>
              <span className="sm:hidden">INSUFFICIENT SAMPLE</span>
            </span>
            <span className="font-mono text-xs text-on-powder-blue tabular-nums whitespace-nowrap">
              <span className="hidden sm:inline">{movie.sampleCount} OF 25 REQUIRED</span>
              <span className="sm:hidden">{movie.sampleCount} / 25</span>
            </span>
          </div>

          <div className="flex flex-col gap-2">
            <h1 className="font-display font-semibold text-[26px] leading-8 md:text-[36px] md:leading-[42px] tracking-[-0.6px] text-on-powder-blue">
              {movie.title} ({movie.year})
            </h1>
            <p className="font-body text-base sm:text-lg leading-6 sm:leading-7 text-on-powder-blue max-w-prose text-pretty">
              Only {movie.sampleCount} verified public reviews are available right now. Cinemood
              does not issue a Good, Average, or Bad verdict until at least 25 reviews are
              collected.
            </p>
          </div>

          <div className="bg-surface border border-border rounded-lg p-4 flex items-start gap-2.5">
            <ShieldCheck
              className="w-5 h-5 text-primary-text shrink-0 mt-0.5"
              aria-hidden="true"
            />
            <p className="font-body text-sm text-secondary-text text-pretty">
              Product integrity guarantee: we never extrapolate sentiment percentages or invent
              audience insights from small samples.
            </p>
          </div>
        </div>
      ) : (
        <div
          role="alert"
          className="bg-verdict-bad border border-border rounded-xl p-6 md:p-8 flex flex-col gap-4 md:gap-6"
        >
          <div className="flex items-center gap-2">
            <AlertCircle
              className="w-5 h-5 sm:w-6 sm:h-6 text-on-verdict-bad shrink-0"
              aria-hidden="true"
            />
            <span className="font-mono text-xs text-on-verdict-bad">
              {errorReason === 'api_error'
                ? 'ANALYSIS UNAVAILABLE'
                : 'SEARCH ERROR · NO MATCH'}
            </span>
          </div>

          <div className="flex flex-col gap-2">
            <h1 className="font-display font-semibold text-[26px] leading-8 md:text-[36px] md:leading-[42px] tracking-[-0.6px] text-on-verdict-bad">
              {errorReason === 'api_error'
                ? 'We could not complete this analysis.'
                : "We couldn't find that movie."}
            </h1>
            <p className="font-body text-base sm:text-lg leading-6 sm:leading-7 text-on-verdict-bad max-w-prose text-pretty">
              {errorMessage ||
                `We couldn't match "${errorQuery || 'that title'}". Check the title spelling, include the release year if it's a remake, or try one of the indexed films below.`}
            </p>
          </div>
        </div>
      )}

      <div className="bg-surface border border-border rounded-xl p-6 flex flex-col gap-4">
        <h2 className="font-headline font-semibold text-xl leading-[26px] tracking-[-0.2px] text-primary-text">
          Search another movie
        </h2>
        <SearchBar
          variant="compact"
          buttonLabel="Analyse movie"
          placeholder="Search Past Lives, Dune: Part Two, Anatomy of a Fall..."
          onSubmitQuery={onSubmitQuery}
          onSelectMovie={onSelectMovie}
        />
        <div className="flex flex-wrap items-center gap-2 pt-1">
          <span className="font-mono text-xs text-secondary-text mr-1">INDEXED:</span>
          {recoveryMovies.map((m) => (
            <button
              key={m.id}
              type="button"
              onClick={() => onSelectMovie(m)}
              className="px-3.5 py-1 rounded-full bg-background border border-border font-label text-[13px] font-medium text-primary-text hover:bg-primary-sage transition-colors duration-150 whitespace-nowrap cursor-pointer"
            >
              {m.title}
            </button>
          ))}
        </div>
      </div>
    </section>
  );
}

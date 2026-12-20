import { Clapperboard, Search } from 'lucide-react';
import { INDEXED_MOVIES, RESULT_SWITCHER_IDS } from '../data/movies.ts';
import type { AppView, MovieRecord } from '../types.ts';

interface HeaderProps {
  view: AppView;
  onGoHome: () => void;
  onScrollToHowItWorks: () => void;
  onSelectMovie: (movie: MovieRecord) => void;
}

export function Header({
  view,
  onGoHome,
  onScrollToHowItWorks,
  onSelectMovie,
}: HeaderProps) {
  const isResults = view.kind === 'result';
  const activeMovieId = view.kind === 'result' ? view.movie.id : null;
  const switcherMovies = RESULT_SWITCHER_IDS.map((id) =>
    INDEXED_MOVIES.find((m) => m.id === id)
  ).filter((m): m is MovieRecord => Boolean(m));

  return (
    <header className="w-full border-b border-border bg-background">
      <div className="max-w-6xl mx-auto px-4 md:px-8 py-3.5 md:py-4 flex items-center justify-between gap-4">
        <button
          type="button"
          onClick={onGoHome}
          className="inline-flex items-center gap-2 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-primary-text rounded-sm whitespace-nowrap shrink-0 cursor-pointer"
        >
          <span className="inline-flex items-center justify-center w-8 h-8 rounded-md bg-primary-sage border border-border text-primary-text">
            <Clapperboard className="w-4 h-4" strokeWidth={2} aria-hidden="true" />
          </span>
          <span className="font-display text-xl font-semibold text-primary-text tracking-tight">
            Cinemood
          </span>
        </button>

        {isResults ? (
          <>
            <nav
              aria-label="Sample films"
              className="hidden sm:flex items-center gap-2 overflow-x-auto"
            >
              <span className="font-mono text-xs tracking-wider text-on-background hidden md:inline whitespace-nowrap shrink-0 mr-1">
                SAMPLE FILMS:
              </span>
              {switcherMovies.map((movie) => {
                const active = activeMovieId === movie.id;
                const hoverTint =
                  movie.verdict === 'Average'
                    ? 'hover:bg-butter-yellow'
                    : movie.verdict === 'Bad'
                      ? 'hover:bg-soft-blush'
                      : 'hover:bg-primary-sage';
                return (
                  <button
                    key={movie.id}
                    type="button"
                    onClick={() => onSelectMovie(movie)}
                    className={`px-4 py-1.5 rounded-full font-label text-[13px] font-medium whitespace-nowrap shrink-0 transition-colors duration-150 cursor-pointer ${
                      active
                        ? 'bg-primary-text text-white'
                        : `bg-surface border border-border text-primary-text ${hoverTint}`
                    }`}
                  >
                    {movie.title}
                  </button>
                );
              })}
            </nav>

            <button
              type="button"
              onClick={onGoHome}
              className="sm:hidden inline-flex items-center gap-1.5 px-3.5 py-1.5 rounded-full bg-surface border border-border font-label text-[13px] font-medium text-primary-text whitespace-nowrap shrink-0"
            >
              <Search className="w-3.5 h-3.5" aria-hidden="true" />
              <span>New search</span>
            </button>
          </>
        ) : (
          <nav aria-label="Primary navigation" className="flex items-center gap-4 md:gap-6">
            <button
              type="button"
              onClick={onGoHome}
              className="hidden sm:inline font-label text-[13px] font-medium text-primary-text hover:underline underline-offset-4 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-primary-text rounded-sm whitespace-nowrap shrink-0 cursor-pointer"
            >
              Search
            </button>
            <button
              type="button"
              onClick={onScrollToHowItWorks}
              className="hidden sm:inline font-label text-[13px] font-medium text-primary-text hover:underline underline-offset-4 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-primary-text rounded-sm whitespace-nowrap shrink-0 cursor-pointer"
            >
              How it works
            </button>
            <span className="inline-flex items-center px-2.5 py-1 rounded-full bg-butter-yellow border border-border font-mono text-xs text-on-butter-yellow whitespace-nowrap shrink-0 tabular-nums">
              INDEX · 2026
            </span>
          </nav>
        )}
      </div>
    </header>
  );
}

import { useState } from 'react';
import {
  Copy,
  ExternalLink,
  Frown,
  Meh,
  RefreshCw,
  Search,
  Share2,
  Smile,
  ThumbsDown,
  ThumbsUp,
} from 'lucide-react';
import type { MovieRecord } from '../types.ts';
import { EditorialPoster } from './EditorialPoster.tsx';
import { SearchBar } from './SearchBar.tsx';

interface ResultsViewProps {
  movie: MovieRecord;
  onSubmitQuery: (query: string) => void;
  onSelectMovie: (movie: MovieRecord) => void;
  onRefreshLive: (movie: MovieRecord) => void;
  onCopySummary: (movie: MovieRecord) => void;
  onShareResults: (movie: MovieRecord) => void;
}

export function ResultsView({
  movie,
  onSubmitQuery,
  onSelectMovie,
  onRefreshLive,
  onCopySummary,
  onShareResults,
}: ResultsViewProps) {
  const [quickSearchOpen, setQuickSearchOpen] = useState(false);

  const verdict = movie.verdict || 'Average';
  const pos = movie.pos ?? 50;
  const neu = movie.neu ?? 25;
  const neg = movie.neg ?? 25;

  const verdictStyles =
    verdict === 'Good'
      ? 'bg-verdict-good text-on-verdict-good'
      : verdict === 'Average'
        ? 'bg-verdict-average text-on-verdict-average'
        : 'bg-verdict-bad text-on-verdict-bad';

  const VerdictIcon = verdict === 'Good' ? Smile : verdict === 'Average' ? Meh : Frown;

  const metaLine = `${movie.year} · ${movie.director.toUpperCase()} · ${movie.runtime.toUpperCase()}`;
  const genreLine = movie.studio ? `${movie.genre} · ${movie.studio}` : movie.genre;

  return (
    <section className="w-full max-w-6xl mx-auto px-4 md:px-8 py-6 md:py-8">
      <div className="grid grid-cols-1 lg:grid-cols-12 gap-4 lg:gap-8 items-start">
        {/* Desktop Left Rail: Poster, Metadata & Review Source Transparency */}
        <aside className="hidden lg:flex lg:col-span-4 flex-col gap-6">
          <article className="bg-surface border border-border rounded-xl p-4 flex flex-col gap-4">
            <EditorialPoster movie={movie} />
            <div className="flex flex-col gap-1">
              <h1 className="font-headline font-semibold text-2xl leading-[30px] tracking-[-0.3px] text-primary-text">
                {movie.title}
              </h1>
              <p className="font-mono text-xs text-secondary-text">{metaLine}</p>
              <div className="flex items-center justify-between gap-2">
                <p className="font-body text-sm text-secondary-text">{genreLine}</p>
                {movie.imdbUrl && (
                  <a
                    href={movie.imdbUrl}
                    target="_blank"
                    rel="noopener noreferrer"
                    className="inline-flex items-center gap-1 font-mono text-xs text-primary-text hover:underline underline-offset-2 shrink-0 whitespace-nowrap"
                  >
                    <span>IMDb</span>
                    <ExternalLink className="w-3 h-3" aria-hidden="true" />
                  </a>
                )}
              </div>
            </div>
          </article>

          <article className="bg-butter-yellow border border-border rounded-xl p-6 flex flex-col gap-2">
            <div className="flex items-center justify-between gap-2">
              <span className="font-mono text-xs text-on-butter-yellow">REVIEW SAMPLE</span>
              <span className="font-mono text-xs text-on-butter-yellow tabular-nums">
                N = {movie.sampleCount}
              </span>
            </div>
            <p className="font-body text-sm text-on-butter-yellow text-pretty">
              Aggregated from {movie.sampleCount} verified public reviews across{' '}
              {movie.sources.join(', ')}.
            </p>
            <p className="font-body text-sm text-on-butter-yellow text-pretty pt-2 border-t border-border">
              This reflects the collected review sample, not the opinion of every moviegoer.
            </p>

            {movie.groundedLinks && movie.groundedLinks.length > 0 && (
              <div className="pt-2 border-t border-border flex flex-col gap-1.5">
                <span className="font-mono text-xs text-on-butter-yellow">SOURCES CONSULTED</span>
                <ul className="flex flex-col gap-1">
                  {movie.groundedLinks.map((src) => {
                    let hostname = src.url;
                    try {
                      hostname = new URL(src.url).hostname.replace(/^www\./, '');
                    } catch {
                      hostname = src.url;
                    }
                    return (
                      <li key={src.url}>
                        <a
                          href={src.url}
                          target="_blank"
                          rel="noopener noreferrer"
                          className="inline-flex items-center gap-1.5 font-body text-xs text-on-butter-yellow underline underline-offset-2 hover:opacity-75 max-w-full"
                        >
                          <ExternalLink className="w-3 h-3 shrink-0" aria-hidden="true" />
                          <span className="truncate">{src.title || hostname}</span>
                        </a>
                      </li>
                    );
                  })}
                </ul>
              </div>
            )}
          </article>
        </aside>

        {/* Mobile Compact Identity Row */}
        <article className="lg:hidden flex items-center gap-4 bg-surface border border-border rounded-xl p-4">
          <EditorialPoster movie={movie} compact />
          <div className="flex flex-col gap-1 min-w-0">
            <h1 className="font-display font-semibold text-[26px] leading-8 tracking-[-0.4px] text-primary-text">
              {movie.title}
            </h1>
            <p className="font-mono text-xs text-secondary-text truncate">
              {movie.year} · {movie.director.toUpperCase()}
            </p>
            <div className="flex items-center gap-2 min-w-0">
              <p className="font-body text-sm text-secondary-text truncate">
                {movie.genre.split('·')[0].trim()} · {movie.runtime}
              </p>
              {movie.imdbUrl && (
                <a
                  href={movie.imdbUrl}
                  target="_blank"
                  rel="noopener noreferrer"
                  className="inline-flex items-center gap-0.5 font-mono text-xs text-primary-text underline underline-offset-2 shrink-0 whitespace-nowrap"
                >
                  <span>IMDb</span>
                  <ExternalLink className="w-3 h-3" aria-hidden="true" />
                </a>
              )}
            </div>
          </div>
        </article>

        {/* Primary Right Column */}
        <div className="lg:col-span-8 flex flex-col gap-4 lg:gap-6">
          {/* Verdict & One-Sentence Summary Card */}
          <article
            aria-label="Audience verdict and summary"
            className="bg-surface border border-border rounded-xl p-6 md:p-8 flex flex-col gap-4"
          >
            <div className="flex flex-wrap items-center justify-between gap-3">
              <div className="flex items-center gap-4">
                <span
                  role="status"
                  className={`inline-flex items-center gap-2 px-4 sm:px-6 py-1.5 sm:py-2 rounded-full border border-border ${verdictStyles}`}
                >
                  <VerdictIcon className="w-5 h-5 sm:w-6 sm:h-6 shrink-0" aria-hidden="true" />
                  <span className="font-display font-semibold text-[26px] leading-8 md:text-[36px] md:leading-[42px] tracking-[-0.6px]">
                    {verdict}
                  </span>
                </span>
                <span className="hidden sm:inline font-mono text-xs text-secondary-text">
                  AUDIENCE VERDICT
                </span>
              </div>
              <span className="font-mono text-xs text-secondary-text tabular-nums">
                <span className="hidden sm:inline">{movie.updatedLabel}</span>
                <span className="sm:hidden">{movie.sampleCount} REVIEWS</span>
              </span>
            </div>

            <p className="font-body text-base sm:text-lg leading-6 sm:leading-7 text-primary-text max-w-prose text-pretty">
              {movie.summary}
            </p>

            {/* Desktop Action Row */}
            <div className="hidden sm:flex flex-wrap items-center gap-2 pt-1">
              <button
                type="button"
                onClick={() => onCopySummary(movie)}
                className="inline-flex items-center gap-1.5 px-4 py-2 rounded-full bg-surface border border-border font-label text-[13px] font-medium text-primary-text hover:bg-butter-yellow focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-primary-text transition-colors duration-150 whitespace-nowrap cursor-pointer"
              >
                <Copy className="w-4 h-4" aria-hidden="true" />
                <span>Copy summary</span>
              </button>
              <button
                type="button"
                onClick={() => onShareResults(movie)}
                className="inline-flex items-center gap-1.5 px-4 py-2 rounded-full bg-surface border border-border font-label text-[13px] font-medium text-primary-text hover:bg-powder-blue focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-primary-text transition-colors duration-150 whitespace-nowrap cursor-pointer"
              >
                <Share2 className="w-4 h-4" aria-hidden="true" />
                <span>Share results</span>
              </button>
              <button
                type="button"
                onClick={() => setQuickSearchOpen((prev) => !prev)}
                className="inline-flex items-center gap-1.5 px-4 py-2 rounded-full bg-primary-sage border border-border font-label text-[13px] font-medium text-on-primary-sage hover:bg-muted-sage focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-primary-text transition-colors duration-150 whitespace-nowrap cursor-pointer"
              >
                <Search className="w-4 h-4" aria-hidden="true" />
                <span>Search another movie</span>
              </button>
              {movie.origin === 'index' && (
                <button
                  type="button"
                  onClick={() => onRefreshLive(movie)}
                  className="inline-flex items-center gap-1.5 px-4 py-2 rounded-full bg-background border border-border font-label text-[13px] font-medium text-secondary-text hover:text-primary-text hover:bg-powder-blue focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-primary-text transition-colors duration-150 whitespace-nowrap cursor-pointer"
                >
                  <RefreshCw className="w-3.5 h-3.5" aria-hidden="true" />
                  <span>Live web check</span>
                </button>
              )}
            </div>

            {/* Mobile Action Row */}
            <div className="sm:hidden grid grid-cols-2 gap-2 pt-1">
              <button
                type="button"
                onClick={() => onCopySummary(movie)}
                className="inline-flex items-center justify-center gap-1.5 px-4 py-2.5 rounded-full bg-surface border border-border font-label text-[13px] font-medium text-primary-text"
              >
                <Copy className="w-4 h-4" aria-hidden="true" />
                <span>Copy summary</span>
              </button>
              <button
                type="button"
                onClick={() => onShareResults(movie)}
                className="inline-flex items-center justify-center gap-1.5 px-4 py-2.5 rounded-full bg-primary-sage border border-border font-label text-[13px] font-medium text-on-primary-sage"
              >
                <Share2 className="w-4 h-4" aria-hidden="true" />
                <span>Share</span>
              </button>
            </div>

            {quickSearchOpen && (
              <div className="pt-4 border-t border-border">
                <SearchBar
                  variant="compact"
                  autoFocus
                  buttonLabel="Analyse"
                  placeholder="Try Dune: Part Two, Oppenheimer, Parasite..."
                  onSubmitQuery={(q) => {
                    setQuickSearchOpen(false);
                    onSubmitQuery(q);
                  }}
                  onSelectMovie={(m) => {
                    setQuickSearchOpen(false);
                    onSelectMovie(m);
                  }}
                />
              </div>
            )}
          </article>

          {/* Sentiment Distribution Card */}
          <article
            aria-label="Sentiment distribution"
            className="bg-surface border border-border rounded-xl p-4 sm:p-6 flex flex-col gap-3 sm:gap-4"
          >
            <div className="flex items-center justify-between gap-2">
              <h2 className="font-headline font-semibold text-xl leading-[26px] tracking-[-0.2px] text-primary-text">
                Sentiment distribution
              </h2>
              <span className="hidden sm:inline font-mono text-xs text-secondary-text tabular-nums">
                {movie.sampleCount} REVIEWS
              </span>
            </div>

            <div className="w-full h-4 sm:h-5 rounded-full overflow-hidden flex border border-border bg-background">
              <div
                style={{ width: `${pos}%` }}
                className="bg-muted-sage h-full transition-all duration-300"
                aria-label={`Positive sentiment ${pos}%`}
              />
              <div
                style={{ width: `${neu}%` }}
                className="bg-butter-yellow h-full transition-all duration-300"
                aria-label={`Neutral sentiment ${neu}%`}
              />
              <div
                style={{ width: `${neg}%` }}
                className="bg-soft-blush h-full transition-all duration-300"
                aria-label={`Negative sentiment ${neg}%`}
              />
            </div>

            <div className="grid grid-cols-3 gap-2">
              <div className="flex items-center gap-1.5">
                <span className="hidden sm:block w-3 h-3 rounded-full bg-muted-sage border border-border shrink-0" />
                <span className="font-mono text-xs text-primary-text tabular-nums whitespace-nowrap">
                  <span className="hidden sm:inline">POSITIVE · {pos}%</span>
                  <span className="sm:hidden">POS {pos}%</span>
                </span>
              </div>
              <div className="flex items-center justify-center gap-1.5">
                <span className="hidden sm:block w-3 h-3 rounded-full bg-butter-yellow border border-border shrink-0" />
                <span className="font-mono text-xs text-secondary-text tabular-nums whitespace-nowrap">
                  <span className="hidden sm:inline">NEUTRAL · {neu}%</span>
                  <span className="sm:hidden">NEU {neu}%</span>
                </span>
              </div>
              <div className="flex items-center justify-end gap-1.5">
                <span className="hidden sm:block w-3 h-3 rounded-full bg-soft-blush border border-border shrink-0" />
                <span className="font-mono text-xs text-primary-text tabular-nums whitespace-nowrap">
                  <span className="hidden sm:inline">NEGATIVE · {neg}%</span>
                  <span className="sm:hidden">NEG {neg}%</span>
                </span>
              </div>
            </div>

            {movie.analysisMeta && (
              <div className="pt-3 border-t border-border flex flex-wrap items-center justify-between gap-2 text-xs text-secondary-text font-mono tabular-nums">
                <span>
                  {movie.analysisMeta.classifierModel} ({movie.analysisMeta.confidence}% conf.)
                </span>
                <span>
                  G {movie.analysisMeta.probabilities.Good}% · A{' '}
                  {movie.analysisMeta.probabilities.Average}% · B{' '}
                  {movie.analysisMeta.probabilities.Bad}% · POL{' '}
                  {movie.analysisMeta.sentencePolarity >= 0 ? '+' : ''}
                  {movie.analysisMeta.sentencePolarity.toFixed(2)}
                </span>
              </div>
            )}
          </article>

          {/* Positive & Negative Audience Insights */}
          <div
            aria-label="Audience insights"
            className="grid grid-cols-1 md:grid-cols-2 gap-4 lg:gap-6 items-stretch"
          >
            <article className="bg-primary-sage border border-border rounded-xl p-6 flex flex-col gap-3 sm:gap-4 h-full">
              <div className="flex items-center gap-2">
                <ThumbsUp className="w-5 h-5 text-on-verdict-good shrink-0" aria-hidden="true" />
                <h2 className="font-headline font-semibold text-xl leading-[26px] tracking-[-0.2px] text-on-primary-sage">
                  What viewers loved
                </h2>
              </div>
              <ul className="flex flex-col gap-2 list-disc pl-5 font-body text-sm sm:text-base leading-5 sm:leading-6 text-on-primary-sage text-pretty">
                {(movie.loved ?? []).map((point, idx) => (
                  <li key={idx}>{point}</li>
                ))}
              </ul>
            </article>

            <article className="bg-soft-blush border border-border rounded-xl p-6 flex flex-col gap-3 sm:gap-4 h-full">
              <div className="flex items-center gap-2">
                <ThumbsDown className="w-5 h-5 text-on-verdict-bad shrink-0" aria-hidden="true" />
                <h2 className="font-headline font-semibold text-xl leading-[26px] tracking-[-0.2px] text-on-soft-blush">
                  What viewers disliked
                </h2>
              </div>
              <ul className="flex flex-col gap-2 list-disc pl-5 font-body text-sm sm:text-base leading-5 sm:leading-6 text-on-soft-blush text-pretty">
                {(movie.disliked ?? []).map((point, idx) => (
                  <li key={idx}>{point}</li>
                ))}
              </ul>
            </article>
          </div>

          {/* Mobile Sample Transparency Card */}
          <article className="lg:hidden bg-butter-yellow border border-border rounded-xl p-4 flex flex-col gap-1.5">
            <span className="font-mono text-xs text-on-butter-yellow tabular-nums">
              REVIEW SAMPLE · {movie.sampleCount} REVIEWS
            </span>
            <p className="font-body text-sm text-on-butter-yellow text-pretty">
              {movie.sources.join(', ')}. Reflects this sample, not the entire movie audience.
            </p>
            {movie.groundedLinks && movie.groundedLinks.length > 0 && (
              <div className="pt-2 mt-1 border-t border-border flex flex-wrap gap-x-3 gap-y-1">
                {movie.groundedLinks.map((src) => {
                  let hostname = src.url;
                  try {
                    hostname = new URL(src.url).hostname.replace(/^www\./, '');
                  } catch {
                    hostname = src.url;
                  }
                  return (
                    <a
                      key={src.url}
                      href={src.url}
                      target="_blank"
                      rel="noopener noreferrer"
                      className="inline-flex items-center gap-1 font-body text-xs text-on-butter-yellow underline underline-offset-2"
                    >
                      <ExternalLink className="w-3 h-3 shrink-0" aria-hidden="true" />
                      <span>{src.title || hostname}</span>
                    </a>
                  );
                })}
              </div>
            )}
          </article>
        </div>
      </div>
    </section>
  );
}

import { useCallback, useEffect, useRef, useState } from 'react';
import { CheckCircle2 } from 'lucide-react';
import { ErrorOrInsufficientView } from './components/ErrorOrInsufficientView.tsx';
import { Footer } from './components/Footer.tsx';
import { Header } from './components/Header.tsx';
import { HomeView } from './components/HomeView.tsx';
import { LoadingView } from './components/LoadingView.tsx';
import { ResultsView } from './components/ResultsView.tsx';
import { findIndexedMovie, slugifyTitle } from './data/movies.ts';
import type { AppView, MovieRecord } from './types.ts';

const RECENT_STORAGE_KEY = 'cinemood_recent_movies_v1';
const MAX_RECENT = 4;

function loadRecentMovies(): MovieRecord[] {
  try {
    const raw = window.localStorage.getItem(RECENT_STORAGE_KEY);
    if (!raw) return [];
    const parsed = JSON.parse(raw);
    if (!Array.isArray(parsed)) return [];
    return parsed.slice(0, MAX_RECENT) as MovieRecord[];
  } catch {
    return [];
  }
}

function saveRecentMovies(list: MovieRecord[]) {
  try {
    window.localStorage.setItem(RECENT_STORAGE_KEY, JSON.stringify(list.slice(0, MAX_RECENT)));
  } catch {
    // Ignore storage quota errors
  }
}

function prefersReducedMotion(): boolean {
  return (
    typeof window !== 'undefined' &&
    window.matchMedia &&
    window.matchMedia('(prefers-reduced-motion: reduce)').matches
  );
}

export default function App() {
  const [view, setView] = useState<AppView>({ kind: 'home' });
  const [stageIndex, setStageIndex] = useState(0);
  const [recentMovies, setRecentMovies] = useState<MovieRecord[]>(() => loadRecentMovies());
  const [toastMessage, setToastMessage] = useState<string | null>(null);

  const stageTimerRef = useRef<number | null>(null);
  const toastTimerRef = useRef<number | null>(null);
  const abortControllerRef = useRef<AbortController | null>(null);
  const pendingScrollRef = useRef(false);

  const clearTimers = useCallback(() => {
    if (stageTimerRef.current !== null) {
      window.clearInterval(stageTimerRef.current);
      stageTimerRef.current = null;
    }
    if (abortControllerRef.current) {
      abortControllerRef.current.abort();
      abortControllerRef.current = null;
    }
  }, []);

  useEffect(() => {
    return () => {
      clearTimers();
      if (toastTimerRef.current !== null) {
        window.clearTimeout(toastTimerRef.current);
      }
    };
  }, [clearTimers]);

  const showToast = useCallback((msg: string) => {
    setToastMessage(msg);
    if (toastTimerRef.current !== null) {
      window.clearTimeout(toastTimerRef.current);
    }
    toastTimerRef.current = window.setTimeout(() => {
      setToastMessage(null);
      toastTimerRef.current = null;
    }, 2600);
  }, []);

  const recordRecent = useCallback((movie: MovieRecord) => {
    setRecentMovies((prev) => {
      const next = [movie, ...prev.filter((m) => m.id !== movie.id)].slice(0, MAX_RECENT);
      saveRecentMovies(next);
      return next;
    });
  }, []);

  const updateUrlMovieParam = useCallback((movieId: string | null) => {
    try {
      const url = new URL(window.location.href);
      if (movieId) {
        url.searchParams.set('movie', movieId);
      } else {
        url.searchParams.delete('movie');
      }
      window.history.replaceState({}, '', url.toString());
    } catch {
      // Ignore history API restrictions in sandboxed iframes
    }
  }, []);

  const presentMovie = useCallback(
    (movie: MovieRecord) => {
      recordRecent(movie);
      updateUrlMovieParam(movie.id || slugifyTitle(movie.title));
      if (movie.status === 'insufficient') {
        setView({ kind: 'insufficient', movie });
      } else {
        setView({ kind: 'result', movie });
      }
      window.scrollTo({ top: 0, behavior: prefersReducedMotion() ? 'auto' : 'smooth' });
    },
    [recordRecent, updateUrlMovieParam]
  );

  const runStagedIndexedAnalysis = useCallback(
    (movie: MovieRecord) => {
      clearTimers();
      setStageIndex(0);
      setView({
        kind: 'loading',
        label: `${movie.title} (${movie.year})`,
        isLive: false,
      });

      const stepMs = prefersReducedMotion() ? 90 : 320;
      let step = 0;

      stageTimerRef.current = window.setInterval(() => {
        step += 1;
        if (step < 4) {
          setStageIndex(step);
        } else {
          if (stageTimerRef.current !== null) {
            window.clearInterval(stageTimerRef.current);
            stageTimerRef.current = null;
          }
          presentMovie(movie);
        }
      }, stepMs);
    },
    [clearTimers, presentMovie]
  );

  const runLiveAnalysis = useCallback(
    async (query: string) => {
      clearTimers();
      setStageIndex(0);
      setView({
        kind: 'loading',
        label: `"${query}"`,
        isLive: true,
      });

      const controller = new AbortController();
      abortControllerRef.current = controller;

      // Smoothly progress through stages 0..2 while awaiting live search response
      let currentStage = 0;
      stageTimerRef.current = window.setInterval(() => {
        if (currentStage < 2) {
          currentStage += 1;
          setStageIndex(currentStage);
        }
      }, 950);

      try {
        const res = await fetch('/api/analyze', {
          method: 'POST',
          headers: { 'Content-Type': 'application/json' },
          body: JSON.stringify({ query }),
          signal: controller.signal,
        });

        const data = await res.json().catch(() => null);

        if (stageTimerRef.current !== null) {
          window.clearInterval(stageTimerRef.current);
          stageTimerRef.current = null;
        }
        abortControllerRef.current = null;

        if (!res.ok) {
          updateUrlMovieParam(null);
          setView({
            kind: 'error',
            query,
            reason: 'api_error',
            message:
              typeof data?.message === 'string' && data.message.trim()
                ? data.message
                : 'Unable to analyse audience reviews right now. Please try again shortly.',
          });
          return;
        }

        if (data?.status === 'not_found') {
          updateUrlMovieParam(null);
          setView({
            kind: 'error',
            query,
            reason: 'not_found',
            message: `We couldn't find "${query}" in public film records. Check the title spelling, include the release year if it's a remake, or try one of the indexed films below.`,
          });
          return;
        }

        if (data?.movie) {
          setStageIndex(3);
          const delay = prefersReducedMotion() ? 60 : 240;
          window.setTimeout(() => {
            presentMovie(data.movie as MovieRecord);
          }, delay);
          return;
        }

        updateUrlMovieParam(null);
        setView({
          kind: 'error',
          query,
          reason: 'api_error',
          message: 'Received an unexpected response while analysing reviews. Please try again.',
        });
      } catch (err) {
        if (err instanceof DOMException && err.name === 'AbortError') {
          return;
        }
        if (stageTimerRef.current !== null) {
          window.clearInterval(stageTimerRef.current);
          stageTimerRef.current = null;
        }
        abortControllerRef.current = null;
        updateUrlMovieParam(null);
        setView({
          kind: 'error',
          query,
          reason: 'api_error',
          message: 'Network error while reaching the review analyser. Please check your connection and try again.',
        });
      }
    },
    [clearTimers, presentMovie, updateUrlMovieParam]
  );

  const handleSelectMovie = useCallback(
    (movie: MovieRecord) => {
      runStagedIndexedAnalysis(movie);
    },
    [runStagedIndexedAnalysis]
  );

  const handleSubmitQuery = useCallback(
    (rawQuery: string) => {
      const trimmed = rawQuery.trim();
      if (!trimmed) return;
      const indexed = findIndexedMovie(trimmed);
      if (indexed) {
        runStagedIndexedAnalysis(indexed);
      } else {
        void runLiveAnalysis(trimmed);
      }
    },
    [runLiveAnalysis, runStagedIndexedAnalysis]
  );

  const handleRefreshLive = useCallback(
    (movie: MovieRecord) => {
      void runLiveAnalysis(`${movie.title} ${movie.year}`);
    },
    [runLiveAnalysis]
  );

  const handleGoHome = useCallback(() => {
    clearTimers();
    updateUrlMovieParam(null);
    setView({ kind: 'home' });
    window.scrollTo({ top: 0, behavior: prefersReducedMotion() ? 'auto' : 'smooth' });
  }, [clearTimers, updateUrlMovieParam]);

  const handleScrollToHowItWorks = useCallback(() => {
    if (view.kind !== 'home') {
      pendingScrollRef.current = true;
      handleGoHome();
      return;
    }
    document.getElementById('how-it-works')?.scrollIntoView({
      behavior: prefersReducedMotion() ? 'auto' : 'smooth',
    });
  }, [view.kind, handleGoHome]);

  useEffect(() => {
    if (view.kind === 'home' && pendingScrollRef.current) {
      pendingScrollRef.current = false;
      window.setTimeout(() => {
        document.getElementById('how-it-works')?.scrollIntoView({
          behavior: prefersReducedMotion() ? 'auto' : 'smooth',
        });
      }, 60);
    }
  }, [view.kind]);

  // Honor deep-linked ?movie=<slug> on initial page load
  useEffect(() => {
    try {
      const params = new URLSearchParams(window.location.search);
      const movieParam = params.get('movie');
      if (!movieParam) return;
      const indexed = findIndexedMovie(movieParam);
      if (indexed) {
        presentMovie(indexed);
        return;
      }
      const saved = loadRecentMovies().find((m) => m.id === movieParam);
      if (saved) {
        presentMovie(saved);
      }
    } catch {
      // Ignore URL parsing issues
    }
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, []);

  const handleCopySummary = useCallback(
    (movie: MovieRecord) => {
      const text = `${movie.title} (${movie.year}) — Cinemood Verdict: ${movie.verdict}. ${movie.summary}`;
      if (navigator.clipboard && navigator.clipboard.writeText) {
        navigator.clipboard.writeText(text).catch(() => {});
      }
      showToast('Summary copied to clipboard');
    },
    [showToast]
  );

  const handleShareResults = useCallback(
    (movie: MovieRecord) => {
      const slug = movie.id || slugifyTitle(movie.title);
      let shareUrl = window.location.href;
      try {
        const url = new URL(window.location.href);
        url.searchParams.set('movie', slug);
        shareUrl = url.toString();
      } catch {
        // Fallback to current href
      }
      if (navigator.clipboard && navigator.clipboard.writeText) {
        navigator.clipboard.writeText(shareUrl).catch(() => {});
      }
      showToast('Shareable results link copied');
    },
    [showToast]
  );

  return (
    <div className="min-h-screen flex flex-col justify-between bg-background text-on-background">
      <Header
        view={view}
        onGoHome={handleGoHome}
        onScrollToHowItWorks={handleScrollToHowItWorks}
        onSelectMovie={handleSelectMovie}
      />

      <main className="flex-1 w-full">
        {view.kind === 'home' && (
          <HomeView
            onSubmitQuery={handleSubmitQuery}
            onSelectMovie={handleSelectMovie}
            recentMovies={recentMovies}
          />
        )}

        {view.kind === 'loading' && (
          <LoadingView
            label={view.label}
            stageIndex={stageIndex}
            isLive={view.isLive}
            onCancel={handleGoHome}
          />
        )}

        {view.kind === 'result' && (
          <ResultsView
            movie={view.movie}
            onSubmitQuery={handleSubmitQuery}
            onSelectMovie={handleSelectMovie}
            onRefreshLive={handleRefreshLive}
            onCopySummary={handleCopySummary}
            onShareResults={handleShareResults}
          />
        )}

        {view.kind === 'insufficient' && (
          <ErrorOrInsufficientView
            mode="insufficient"
            movie={view.movie}
            onSubmitQuery={handleSubmitQuery}
            onSelectMovie={handleSelectMovie}
          />
        )}

        {view.kind === 'error' && (
          <ErrorOrInsufficientView
            mode="error"
            errorQuery={view.query}
            errorReason={view.reason}
            errorMessage={view.message}
            onSubmitQuery={handleSubmitQuery}
            onSelectMovie={handleSelectMovie}
          />
        )}
      </main>

      <Footer />

      {toastMessage && (
        <div
          role="status"
          className="fixed bottom-4 left-4 right-4 sm:left-auto sm:bottom-6 sm:right-6 z-50 bg-primary-text text-white px-5 py-2.5 sm:py-3 rounded-full flex items-center justify-center sm:justify-start gap-2 border border-border"
        >
          <CheckCircle2 className="w-4 h-4 shrink-0" aria-hidden="true" />
          <span className="font-label text-[13px] font-medium">{toastMessage}</span>
        </div>
      )}
    </div>
  );
}

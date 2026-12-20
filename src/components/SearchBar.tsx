import { useEffect, useId, useMemo, useRef, useState, type FormEvent, type KeyboardEvent } from 'react';
import { Globe, Search } from 'lucide-react';
import { INDEXED_MOVIES } from '../data/movies.ts';
import type { MovieRecord } from '../types.ts';

interface SearchBarProps {
  onSubmitQuery: (query: string) => void;
  onSelectMovie: (movie: MovieRecord) => void;
  placeholder?: string;
  buttonLabel?: string;
  autoFocus?: boolean;
  variant?: 'hero' | 'compact';
  initialQuery?: string;
}

type OptionItem =
  | { type: 'movie'; movie: MovieRecord }
  | { type: 'live'; query: string };

export function SearchBar({
  onSubmitQuery,
  onSelectMovie,
  placeholder = 'Search a movie title — e.g. Past Lives, Dune: Part Two...',
  buttonLabel = 'Analyse movie',
  autoFocus = false,
  variant = 'hero',
  initialQuery = '',
}: SearchBarProps) {
  const [query, setQuery] = useState(initialQuery);
  const [isOpen, setIsOpen] = useState(false);
  const [activeIndex, setActiveIndex] = useState(-1);
  const inputRef = useRef<HTMLInputElement>(null);
  const containerRef = useRef<HTMLDivElement>(null);
  const listboxId = useId();

  useEffect(() => {
    if (autoFocus && inputRef.current) {
      inputRef.current.focus();
    }
  }, [autoFocus]);

  useEffect(() => {
    const handleClickOutside = (e: MouseEvent) => {
      if (containerRef.current && !containerRef.current.contains(e.target as Node)) {
        setIsOpen(false);
        setActiveIndex(-1);
      }
    };
    document.addEventListener('mousedown', handleClickOutside);
    return () => document.removeEventListener('mousedown', handleClickOutside);
  }, []);

  const options = useMemo<OptionItem[]>(() => {
    const q = query.trim().toLowerCase();
    if (!q) return [];
    const matches = INDEXED_MOVIES.filter(
      (m) =>
        m.title.toLowerCase().includes(q) ||
        m.director.toLowerCase().includes(q) ||
        m.year.includes(q)
    ).map((movie): OptionItem => ({ type: 'movie', movie }));

    const exactMatch = INDEXED_MOVIES.some((m) => m.title.toLowerCase() === q);
    if (!exactMatch && query.trim().length >= 2) {
      matches.push({ type: 'live', query: query.trim() });
    }
    return matches;
  }, [query]);

  const showDropdown = isOpen && options.length > 0;

  const handleSubmit = (e: FormEvent) => {
    e.preventDefault();
    const trimmed = query.trim();
    if (!trimmed) {
      inputRef.current?.focus();
      return;
    }
    setIsOpen(false);
    setActiveIndex(-1);
    onSubmitQuery(trimmed);
  };

  const handlePick = (opt: OptionItem) => {
    setIsOpen(false);
    setActiveIndex(-1);
    if (opt.type === 'movie') {
      setQuery(opt.movie.title);
      onSelectMovie(opt.movie);
    } else {
      onSubmitQuery(opt.query);
    }
  };

  const handleKeyDown = (e: KeyboardEvent<HTMLInputElement>) => {
    if (!showDropdown) return;
    if (e.key === 'ArrowDown') {
      e.preventDefault();
      setActiveIndex((prev) => (prev + 1) % options.length);
    } else if (e.key === 'ArrowUp') {
      e.preventDefault();
      setActiveIndex((prev) => (prev - 1 + options.length) % options.length);
    } else if (e.key === 'Escape') {
      setIsOpen(false);
      setActiveIndex(-1);
    } else if (e.key === 'Enter' && activeIndex >= 0 && options[activeIndex]) {
      e.preventDefault();
      handlePick(options[activeIndex]);
    }
  };

  const isHero = variant === 'hero';

  return (
    <div ref={containerRef} className="relative w-full">
      <form
        onSubmit={handleSubmit}
        role="search"
        noValidate
        className={isHero ? 'flex flex-col sm:block gap-2' : 'w-full'}
      >
        <div
          className={
            isHero
              ? 'flex flex-col sm:flex-row sm:items-center gap-2 sm:gap-4 bg-surface border border-border rounded-xl p-2 sm:px-6 sm:py-3 focus-within:border-primary-text focus-within:ring-2 focus-within:ring-primary-sage transition-colors duration-150'
              : 'flex flex-col sm:flex-row sm:items-center gap-2 bg-background border border-border rounded-xl sm:rounded-full p-2 sm:px-4 sm:py-2 focus-within:border-primary-text focus-within:ring-2 focus-within:ring-primary-sage transition-colors duration-150'
          }
        >
          <div className={`flex items-center flex-1 min-w-0 ${isHero ? 'gap-3 sm:gap-4 px-2 py-1.5 sm:p-0' : 'gap-2.5 px-2 py-1 sm:p-0'}`}>
            <Search
              className={`text-secondary-text shrink-0 ${isHero ? 'w-5 h-5 sm:w-6 sm:h-6' : 'w-4 h-4 sm:w-5 sm:h-5'}`}
              aria-hidden="true"
            />
            <input
              ref={inputRef}
              type="search"
              value={query}
              onChange={(e) => {
                setQuery(e.target.value);
                setIsOpen(true);
                setActiveIndex(-1);
              }}
              onFocus={() => {
                if (query.trim()) setIsOpen(true);
              }}
              onKeyDown={handleKeyDown}
              autoComplete="off"
              aria-label="Search for a movie title"
              placeholder={placeholder}
              role="combobox"
              aria-expanded={showDropdown}
              aria-autocomplete="list"
              aria-controls={listboxId}
              className={`w-full border-0 bg-transparent p-0 font-body text-primary-text placeholder:text-secondary-text focus:outline-none focus:ring-0 ${
                isHero ? 'text-base sm:text-lg' : 'text-base'
              }`}
            />
          </div>

          <button
            type="submit"
            className={
              isHero
                ? 'inline-flex items-center justify-center px-6 py-3 rounded-full bg-primary-text text-white font-label text-[15px] font-semibold hover:bg-on-verdict-good focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-muted-sage active:scale-[0.98] transition-all duration-150 whitespace-nowrap shrink-0 cursor-pointer'
                : 'inline-flex items-center justify-center px-5 py-2 rounded-full bg-primary-text text-white font-label text-[13px] font-semibold hover:bg-on-verdict-good focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-muted-sage transition-colors duration-150 whitespace-nowrap shrink-0 cursor-pointer'
            }
          >
            {buttonLabel}
          </button>
        </div>

        {showDropdown && (
          <ul
            id={listboxId}
            role="listbox"
            aria-label="Matching movies"
            className="absolute left-0 right-0 z-30 mt-2 bg-surface border border-border rounded-lg overflow-hidden divide-y divide-border shadow-sm"
          >
            {options.map((opt, idx) => {
              const selected = idx === activeIndex;
              if (opt.type === 'movie') {
                return (
                  <li
                    key={opt.movie.id}
                    role="option"
                    aria-selected={selected}
                    onMouseDown={(e) => {
                      e.preventDefault();
                      handlePick(opt);
                    }}
                    onMouseEnter={() => setActiveIndex(idx)}
                    className={`flex items-center justify-between gap-3 px-4 sm:px-6 py-3 cursor-pointer transition-colors duration-120 ${
                      selected ? 'bg-primary-sage' : 'hover:bg-primary-sage'
                    }`}
                  >
                    <span className="font-body text-base font-medium text-primary-text truncate">
                      {opt.movie.title}
                    </span>
                    <span className="font-mono text-xs text-secondary-text shrink-0 whitespace-nowrap tabular-nums">
                      {opt.movie.year} · {opt.movie.director}
                    </span>
                  </li>
                );
              }
              return (
                <li
                  key="__live__"
                  role="option"
                  aria-selected={selected}
                  onMouseDown={(e) => {
                    e.preventDefault();
                    handlePick(opt);
                  }}
                  onMouseEnter={() => setActiveIndex(idx)}
                  className={`flex items-center justify-between gap-3 px-4 sm:px-6 py-3 cursor-pointer transition-colors duration-120 ${
                    selected ? 'bg-powder-blue' : 'hover:bg-powder-blue'
                  }`}
                >
                  <span className="inline-flex items-center gap-2 font-body text-base font-medium text-primary-text min-w-0">
                    <Globe className="w-4 h-4 text-secondary-text shrink-0" aria-hidden="true" />
                    <span className="truncate">Search reviews for &ldquo;{opt.query}&rdquo;</span>
                  </span>
                  <span className="font-mono text-xs text-secondary-text shrink-0 whitespace-nowrap">
                    LIVE WEB
                  </span>
                </li>
              );
            })}
          </ul>
        )}
      </form>
    </div>
  );
}

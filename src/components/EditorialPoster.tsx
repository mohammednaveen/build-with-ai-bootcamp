import { useEffect, useState } from 'react';
import { Film } from 'lucide-react';
import type { MovieRecord } from '../types.ts';

interface EditorialPosterProps {
  movie: MovieRecord;
  compact?: boolean;
}

export function EditorialPoster({ movie, compact = false }: EditorialPosterProps) {
  const [imgFailed, setImgFailed] = useState(false);

  useEffect(() => {
    setImgFailed(false);
  }, [movie.poster]);

  const showImage = Boolean(movie.poster) && !imgFailed;

  const paletteClass =
    movie.status === 'insufficient'
      ? 'bg-powder-blue text-on-powder-blue'
      : movie.verdict === 'Good'
        ? 'bg-primary-sage text-on-primary-sage'
        : movie.verdict === 'Average'
          ? 'bg-butter-yellow text-on-butter-yellow'
          : 'bg-soft-blush text-on-soft-blush';

  if (showImage) {
    return (
      <img
        src={movie.poster}
        alt={`Editorial poster for ${movie.title}`}
        referrerPolicy="no-referrer"
        onError={() => setImgFailed(true)}
        className={
          compact
            ? 'w-20 h-28 object-cover rounded-lg border border-border shrink-0'
            : 'w-full aspect-[2/3] object-cover rounded-lg border border-border bg-primary-sage'
        }
      />
    );
  }

  if (compact) {
    return (
      <div
        aria-label={`Poster placeholder for ${movie.title}`}
        className={`w-20 h-28 rounded-lg border border-border shrink-0 p-2 flex flex-col justify-between ${paletteClass}`}
      >
        <div className="flex items-center justify-between opacity-75">
          <span className="font-mono text-[10px] tracking-wider tabular-nums">{movie.year}</span>
          <Film className="w-3.5 h-3.5" aria-hidden="true" />
        </div>
        <span className="font-display text-xs font-bold leading-tight line-clamp-3">
          {movie.title}
        </span>
      </div>
    );
  }

  return (
    <div
      aria-label={`Editorial poster for ${movie.title}`}
      className={`relative w-full aspect-[2/3] rounded-lg border border-border overflow-hidden p-6 flex flex-col justify-between ${paletteClass}`}
    >
      <div className="flex items-center justify-between gap-2 pb-4 border-b border-primary-text/15">
        <span className="font-mono text-xs tracking-wider uppercase tabular-nums">
          {movie.year}
        </span>
        <span className="font-mono text-xs tracking-wider uppercase">
          {movie.studio || movie.genre.split('·')[0].trim()}
        </span>
      </div>

      <div className="my-auto flex flex-col items-center text-center gap-4">
        <svg
          width="56"
          height="56"
          viewBox="0 0 56 56"
          fill="none"
          aria-hidden="true"
          className="opacity-70"
        >
          <circle cx="28" cy="28" r="26" stroke="currentColor" strokeWidth="1.25" />
          <circle cx="28" cy="28" r="14" stroke="currentColor" strokeWidth="1.25" />
          <line x1="28" y1="2" x2="28" y2="54" stroke="currentColor" strokeWidth="1" strokeDasharray="3 3" />
          <line x1="2" y1="28" x2="54" y2="28" stroke="currentColor" strokeWidth="1" strokeDasharray="3 3" />
        </svg>
        <h2 className="font-display text-3xl font-bold leading-[1.08] tracking-tight text-balance">
          {movie.title}
        </h2>
        <p className="font-body text-sm opacity-80">{movie.genre}</p>
      </div>

      <div className="pt-4 border-t border-primary-text/15 flex items-center justify-between gap-2">
        <span className="font-mono text-xs uppercase truncate">{movie.director}</span>
        <span className="font-mono text-xs tabular-nums shrink-0">{movie.runtime}</span>
      </div>
    </div>
  );
}

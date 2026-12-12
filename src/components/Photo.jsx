import { useEffect, useMemo, useState } from 'react';

const EXTS = ['jpg', 'JPG', 'jpeg', 'JPEG', 'png', 'PNG', 'webp', 'WEBP', 'gif'];
const BASE = import.meta.env.BASE_URL;
const HUES = [340, 355, 14, 318, 268, 6, 332, 28];

export function photoCandidates(day) {
  const padded = String(day).padStart(2, '0');
  return EXTS.flatMap((ext) => [
    `${BASE}fotos/${padded}.${ext}`,
    `${BASE}fotos/${day}.${ext}`,
  ]);
}

export function PhotoPlaceholder({ day, compact = false, className = '' }) {
  return (
    <div
      className={`photo-placeholder${compact ? ' is-compact' : ''} ${className}`}
      style={{ '--h': HUES[day % HUES.length] }}
      role="img"
      aria-label="Un espacio reservado para una foto de Lousiana Angheli Inga Santana"
    >
      <span className="pp-ring" aria-hidden="true" />
      <span className="pp-glow" aria-hidden="true" />
      <svg className="pp-heart" viewBox="0 0 24 24" aria-hidden="true">
        <path d="M20.84 4.61a5.5 5.5 0 0 0-7.78 0L12 5.67l-1.06-1.06a5.5 5.5 0 0 0-7.78 7.78l1.06 1.06L12 21.23l7.78-7.78 1.06-1.06a5.5 5.5 0 0 0 0-7.78z" />
      </svg>
      {!compact && (
        <>
          <span className="pp-day">{String(day).padStart(2, '0')}</span>
          <span className="pp-text">un recuerdo para nosotros</span>
        </>
      )}
    </div>
  );
}

export default function Photo({
  day,
  alt,
  className = '',
  eager = false,
  compact = false,
}) {
  const candidates = useMemo(() => photoCandidates(day), [day]);
  const [attempt, setAttempt] = useState(0);

  useEffect(() => {
    setAttempt(0);
  }, [day]);

  if (attempt >= candidates.length) {
    return (
      <PhotoPlaceholder day={day} compact={compact} className={className} />
    );
  }

  return (
    <img
      key={candidates[attempt]}
      src={candidates[attempt]}
      alt={alt}
      className={className}
      loading={eager ? 'eager' : 'lazy'}
      decoding="async"
      draggable="false"
      onError={() => setAttempt((value) => value + 1)}
    />
  );
}

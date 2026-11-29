import { useState } from 'react';

interface BookCoverProps {
  src: string;
  title: string;
  author: string;
  genre?: string;
  accentColor?: string;
  className?: string;
}

export function BookCover({
  src,
  title,
  author,
  genre,
  accentColor = '#d97706',
  className = ''
}: BookCoverProps) {
  const [failed, setFailed] = useState(false);
  const [loaded, setLoaded] = useState(false);

  return (
    <div
      className={`relative overflow-hidden rounded-lg select-none ${className}`}
      style={{
        background: `linear-gradient(145deg, ${accentColor}28 0%, #14110f 55%, ${accentColor}18 100%)`,
        border: '1px solid rgba(255,255,255,0.08)'
      }}
    >
      {/* Editorial Fallback Artwork (always beneath or shown on error) */}
      <div
        className={`absolute inset-0 flex flex-col justify-between p-4 transition-opacity duration-300 ${
          loaded && !failed ? 'opacity-0' : 'opacity-100'
        }`}
        style={{
          background: `radial-gradient(circle at 20% 20%, ${accentColor}38, transparent 60%), linear-gradient(160deg, #1b1714 0%, #0d0b0a 100%)`
        }}
      >
        {/* Book spine highlight */}
        <div
          className="absolute inset-y-0 left-0 w-2.5 opacity-70"
          style={{
            background: `linear-gradient(90deg, rgba(255,255,255,0.22), transparent)`,
            borderRight: '1px solid rgba(0,0,0,0.45)'
          }}
        />
        <div className="pl-2 flex items-center justify-between gap-2">
          <span
            className="text-[10px] uppercase tracking-[0.2em] font-semibold px-2 py-0.5 rounded-full"
            style={{
              backgroundColor: `${accentColor}25`,
              color: '#fde68a',
              border: `1px solid ${accentColor}50`
            }}
          >
            {genre || 'Edición'}
          </span>
        </div>

        <div className="pl-2 my-auto">
          <h4 className="font-editorial text-base sm:text-lg font-semibold leading-snug text-[#f7f3eb] line-clamp-4">
            {title}
          </h4>
          <div className="mt-2 h-0.5 w-8 rounded-full" style={{ backgroundColor: accentColor }} />
        </div>

        <div className="pl-2">
          <p className="text-xs tracking-wide text-[#c8bfb0] truncate">{author}</p>
        </div>
      </div>

      {/* Real Cover Image */}
      {!failed && src && (
        <img
          src={src}
          alt={`Portada de ${title}`}
          loading="lazy"
          onLoad={() => setLoaded(true)}
          onError={() => setFailed(true)}
          className={`relative z-10 h-full w-full object-cover transition-opacity duration-500 ${
            loaded ? 'opacity-100' : 'opacity-0'
          }`}
        />
      )}

      {/* Subtle spine sheen overlay */}
      <div className="pointer-events-none absolute inset-y-0 left-0 z-20 w-2 bg-gradient-to-r from-black/35 to-transparent" />
    </div>
  );
}

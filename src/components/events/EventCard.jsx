import React, { memo, useCallback, useEffect, useRef, useState } from 'react';
import { formatStatusBadge } from '../../utils/eventUtils';

const EventCard = memo(function EventCard({
  event,
  index,
  saved,
  clashes = [],
  onToggleSave,
  onSelect,
}) {
  const isEager = index < 8;
  const [imgFailed, setImgFailed] = useState(false);

  const shellRef = useRef(null);
  const boundsRef = useRef(null);
  const rafRef = useRef(0);

  const statusInfo = formatStatusBadge(event.status);
  const staggerIndex = Math.min(index, 10);
  const isWorkshop = event.type === 'workshop';

  useEffect(() => {
    return () => {
      if (rafRef.current) cancelAnimationFrame(rafRef.current);
    };
  }, []);

  const handlePointerEnter = useCallback((e) => {
    if (e.pointerType !== 'mouse' || !shellRef.current) return;
    boundsRef.current = shellRef.current.getBoundingClientRect();
    shellRef.current.classList.add('is-tilting');
  }, []);

  const handlePointerMove = useCallback((e) => {
    if (e.pointerType !== 'mouse' || !boundsRef.current || !shellRef.current) {
      return;
    }

    const rect = boundsRef.current;
    const nx = Math.max(
      -0.5,
      Math.min(0.5, (e.clientX - rect.left) / rect.width - 0.5)
    );
    const ny = Math.max(
      -0.5,
      Math.min(0.5, (e.clientY - rect.top) / rect.height - 0.5)
    );

    if (rafRef.current) cancelAnimationFrame(rafRef.current);

    rafRef.current = requestAnimationFrame(() => {
      const el = shellRef.current;
      if (!el) return;
      el.style.setProperty('--rx', `${(-ny * 9).toFixed(2)}deg`);
      el.style.setProperty('--ry', `${(nx * 11).toFixed(2)}deg`);
      el.style.setProperty('--px', `${((nx + 0.5) * 100).toFixed(1)}%`);
      el.style.setProperty('--py', `${((ny + 0.5) * 100).toFixed(1)}%`);
    });
  }, []);

  const handlePointerLeave = useCallback(() => {
    if (rafRef.current) cancelAnimationFrame(rafRef.current);
    boundsRef.current = null;
    const el = shellRef.current;
    if (!el) return;
    el.classList.remove('is-tilting');
    el.style.setProperty('--rx', '0deg');
    el.style.setProperty('--ry', '0deg');
    el.style.setProperty('--px', '50%');
    el.style.setProperty('--py', '50%');
  }, []);

  return (
    <article
      ref={shellRef}
      className="px-card-shell"
      style={{ '--i': staggerIndex }}
      onPointerEnter={handlePointerEnter}
      onPointerMove={handlePointerMove}
      onPointerLeave={handlePointerLeave}
    >
      <div className="px-card-3d">
        {/* Independent Bookmark Control */}
        <button
          type="button"
          className={`px-card__bookmark ${saved ? 'is-saved' : ''}`}
          aria-pressed={saved}
          aria-label={
            saved
              ? `Remove ${event.title} from My List`
              : `Save ${event.title} to My List`
          }
          onClick={(e) => {
            e.stopPropagation();
            onToggleSave(event.id);
          }}
          title={saved ? 'Saved to My List' : 'Save to My List'}
        >
          {saved ? '★' : '☆'}
        </button>

        {/* Full-Card Interactive Trigger */}
        <button
          type="button"
          className="px-card"
          onClick={() => onSelect(event)}
        >
          {/* Specular Cursor Glare */}
          <div className="px-card__glare" aria-hidden="true" />

          {/* Poster / Checkerboard Dither Slot */}
          <div className="px-card__stage">
            {/* Top-Left Inset Pill (Matches DAY 1 • LAB 01 / PRIZE POOL • ₹1,50,000) */}
            <div className="px-card__hud-top">
              <span className="px-card__hud-pill">
                {isWorkshop
                  ? `${event.day} • ${event.venue}`
                  : `PRIZE POOL • ${event.prizeOrCert.replace(' PRIZE', '')}`}
              </span>
            </div>

            {!imgFailed && event.poster ? (
              <img
                src={event.poster}
                alt=""
                aria-hidden="true"
                width={640}
                height={480}
                loading={isEager ? 'eager' : 'lazy'}
                decoding="async"
                className="px-card__img"
                onError={() => setImgFailed(true)}
              />
            ) : (
              /* Animated Pixel-Sunset Orb + Checkerboard Canvas */
              <div className="px-card__pixel-art" aria-hidden="true">
                <div className="px-sun" />
                <span className="px-card__slot-label">
                  {event.category} // {event.day}
                </span>
              </div>
            )}

            {/* Animated Dither / Scanline Overlay */}
            <div className="px-card__dither-overlay" aria-hidden="true" />

            {/* Status Tag */}
            <span className={`px-status px-status--${statusInfo.tone}`}>
              {statusInfo.label}
            </span>

            {/* Bottom Inset Callout Bar (Matches 60KG HEAVYWEIGHT COMBAT / ▸ VIEW DETAILS) */}
            <div className="px-card__callout">
              <p className="px-card__callout-sub">{event.tagline}</p>
              <span className="px-card__callout-cta">
                &#9656; VIEW DETAILS
              </span>
            </div>
          </div>

          {/* Metadata Strip */}
          <div className="px-card__meta">
            <span>{event.category}</span>
            <span aria-hidden="true">•</span>
            <span>{event.teamSize}</span>
            <span aria-hidden="true">•</span>
            <span>{event.fee}</span>
          </div>

          {clashes.length > 0 && (
            <div className="px-card__clash" role="status">
              ⚠ OVERLAPS WITH {clashes[0].title}
            </div>
          )}

          {/* Bottom Title & Serial Code Footer (Matches GENERATIVE AI + #WS-01) */}
          <div className="px-card__footer">
            <h2 className="px-card__title">{event.title}</h2>
            <span
              className={`px-card__code ${
                isWorkshop ? 'is-workshop' : 'is-comp'
              }`}
            >
              {event.code}
            </span>
          </div>
        </button>
      </div>
    </article>
  );
});

export default EventCard;
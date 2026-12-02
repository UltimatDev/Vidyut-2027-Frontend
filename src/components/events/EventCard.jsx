import React, { memo, useCallback, useEffect, useRef, useState } from 'react';
import { formatStatusBadge } from '../../utils/eventUtils';

const PATTERN_WATERMARKS = {
  robotics: 'BOT//01',
  coding: 'SYS//AI',
  electronics: 'PCB//IO',
  design: 'UI//3D',
};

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
    // Normalized coordinates in [-0.5, 0.5]
    const nx = Math.max(-0.5, Math.min(0.5, (e.clientX - rect.left) / rect.width - 0.5));
    const ny = Math.max(-0.5, Math.min(0.5, (e.clientY - rect.top) / rect.height - 0.5));

    if (rafRef.current) cancelAnimationFrame(rafRef.current);

    rafRef.current = requestAnimationFrame(() => {
      const el = shellRef.current;
      if (!el) return;
      el.style.setProperty('--rx', `${(-ny * 10).toFixed(2)}deg`);
      el.style.setProperty('--ry', `${(nx * 12).toFixed(2)}deg`);
      el.style.setProperty('--px', `${((nx + 0.5) * 100).toFixed(1)}%`);
      el.style.setProperty('--py', `${((ny + 0.5) * 100).toFixed(1)}%`);
      el.style.setProperty('--depth-x', `${(-nx * 10).toFixed(2)}px`);
      el.style.setProperty('--depth-y', `${(-ny * 10).toFixed(2)}px`);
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
    el.style.setProperty('--depth-x', '4px');
    el.style.setProperty('--depth-y', '4px');
  }, []);

  return (
    <article
      ref={shellRef}
      className="v-card-shell"
      style={{ '--i': staggerIndex }}
      onPointerEnter={handlePointerEnter}
      onPointerMove={handlePointerMove}
      onPointerLeave={handlePointerLeave}
    >
      {/* 3D Counter-Parallax Backing Plate (Simulates physical card thickness) */}
      <div className="v-card-shell__plate" aria-hidden="true" />

      {/* 3D Tilting Stage */}
      <div className="v-card-3d">
        {/* Independent Bookmark Star Control */}
        <button
          type="button"
          className={`v-card__bookmark ${saved ? 'is-saved' : ''}`}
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

        {/* Primary Full-Card Trigger */}
        <button
          type="button"
          className="v-card"
          onClick={() => onSelect(event)}
        >
          {/* Chamfered Background & Border Layer (keeps clip-path off 3D parent) */}
          <div className="v-card__chassis" aria-hidden="true">
            <div className="v-card__glare" />
          </div>

          {/* Top Metadata Strip */}
          <div className="v-card__top">
            <span className="v-card__cat">{event.category}</span>
            <span className={`v-status v-status--${statusInfo.tone}`}>
              {statusInfo.label}
            </span>
          </div>

          {/* Patterned Banner / Poster + Banner-Only Scanlines */}
          <div className={`v-card__banner v-pattern--${event.pattern || 'coding'}`}>
            {!imgFailed && event.poster ? (
              <img
                src={event.poster}
                alt=""
                aria-hidden="true"
                width={640}
                height={400}
                loading={isEager ? 'eager' : 'lazy'}
                decoding="async"
                className="v-card__img"
                onError={() => setImgFailed(true)}
              />
            ) : (
              <span className="v-card__watermark" aria-hidden="true">
                {PATTERN_WATERMARKS[event.pattern] || 'V27//EXE'}
              </span>
            )}

            <div className="v-card__scanlines" aria-hidden="true" />
            <span className="v-card__day-pill">
              {event.day} · {event.dateLabel}
            </span>
          </div>

          {/* Card Content */}
          <div className="v-card__body">
            <div className="v-card__tag-row">
              <span className="v-card__micro-tag">{event.tag}</span>
              <span className="v-card__deadline">Closes {event.deadline}</span>
            </div>

            <h2 className="v-card__title">{event.title}</h2>
            <p className="v-card__desc">{event.tagline}</p>

            {clashes.length > 0 && (
              <div className="v-card__clash" role="status">
                ⚠ Time overlap with {clashes[0].title}
              </div>
            )}

            <div className="v-card__meta">
              <span>{event.venue}</span>
              <span aria-hidden="true">·</span>
              <span>{event.timeLabel.split('–')[0].trim()}</span>
            </div>

            <div className="v-card__footer">
              <div className="v-card__reward-group">
                <span className="v-card__team">{event.teamSize}</span>
                <span className="v-card__prize">{event.prizeOrCert}</span>
              </div>
              <span className="v-card__cta">Rules &amp; Info &rarr;</span>
            </div>
          </div>
        </button>
      </div>
    </article>
  );
});

export default EventCard;
import React, { memo } from 'react';

const EventCard = memo(function EventCard({ event, index, onSelect }) {
  const isEager = index < 8;

  return (
    <article
      className="arcade-card"
      onClick={() => onSelect(event)}
      onKeyDown={(e) => {
        if (e.key === 'Enter' || e.key === ' ') {
          e.preventDefault();
          onSelect(event);
        }
      }}
      tabIndex={0}
      role="button"
      aria-label={`Explore ${event.title}`}
    >
      {/* Top Arcade HUD Strip */}
      <header className="arcade-card__hud">
        <span className="arcade-card__cat">{event.category}</span>
        <span className="arcade-card__day">
          {event.day} · {event.dateLabel}
        </span>
      </header>

      {/* Framed Artwork Window with Halftone Dither Overlay */}
      <div className="arcade-card__media">
        <img
          src={event.poster}
          alt={event.title}
          width={640}
          height={480}
          loading={isEager ? 'eager' : 'lazy'}
          decoding="async"
          className="arcade-card__img"
        />
        <div className="arcade-card__dither" aria-hidden="true" />
        <span className="arcade-card__badge">{event.prizeOrCert}</span>
      </div>

      {/* Card Body */}
      <div className="arcade-card__body">
        <h2 className="arcade-card__title">{event.title}</h2>
        <p className="arcade-card__tagline">{event.tagline}</p>

        <div className="arcade-card__meta">
          <span>{event.teamSize}</span>
          <span aria-hidden="true">/</span>
          <span>{event.venue}</span>
        </div>

        <div className="arcade-card__footer">
          <span className="arcade-card__fee">{event.fee}</span>
          <span className="arcade-card__cta">EXPLORE &rarr;</span>
        </div>
      </div>
    </article>
  );
});

export default EventCard;
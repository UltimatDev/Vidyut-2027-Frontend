import React, { memo } from 'react';

const WinEventCard = memo(function WinEventCard({ event, index, onSelect }) {
  const isEager = index < 8;
  const exeName = `${event.slug.replace(/-/g, '_').toUpperCase()}.EXE`;

  return (
    <article
      className="win-window win-card"
      onClick={() => onSelect(event)}
      onKeyDown={(e) => {
        if (e.key === 'Enter' || e.key === ' ') {
          e.preventDefault();
          onSelect(event);
        }
      }}
      tabIndex={0}
      role="button"
      aria-label={`Open ${event.title}`}
    >
      {/* Window Title Bar */}
      <header className="win-titlebar win-titlebar--card">
        <span className="win-titlebar__text" title={exeName}>
          {exeName}
        </span>
        <div className="win-titlebar__controls" aria-hidden="true">
          <span className="win-ctrl-btn">_</span>
          <span className="win-ctrl-btn">□</span>
          <span className="win-ctrl-btn">×</span>
        </div>
      </header>

      {/* Menu Strip */}
      <div className="win-card__menubar">
        <span>{event.category}</span>
        <span>
          {event.day} · {event.dateLabel}
        </span>
      </div>

      {/* Sunken 4:3 Image Viewport with Halftone Dither */}
      <div className="win-card__viewport">
        <img
          src={event.poster}
          alt={event.title}
          width={640}
          height={480}
          loading={isEager ? 'eager' : 'lazy'}
          decoding="async"
          className="win-card__img"
        />
        <div className="win-card__dither" aria-hidden="true" />
        <span className="win-card__tag">{event.prizeOrCert}</span>
      </div>

      {/* Window Content Area */}
      <div className="win-card__body">
        <h2 className="win-card__title">{event.title}</h2>
        <p className="win-card__tagline">{event.tagline}</p>

        {/* Sunken Status Bar */}
        <div className="win-card__statusbar">
          <span className="win-sunken-cell">{event.teamSize}</span>
          <span className="win-sunken-cell">{event.venue}</span>
        </div>

        <div className="win-card__footer">
          <span className="win-card__fee">{event.fee}</span>
          <span className="win-btn win-btn--primary">OPEN.EXE &rarr;</span>
        </div>
      </div>
    </article>
  );
});

export default WinEventCard;
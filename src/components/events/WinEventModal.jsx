import React, { useEffect } from 'react';
import { Link } from 'react-router-dom';

export default function WinEventModal({ event, onClose }) {
  useEffect(() => {
    if (!event) return;
    const prevOverflow = document.body.style.overflow;
    document.body.style.overflow = 'hidden';

    const onKeyDown = (e) => {
      if (e.key === 'Escape') onClose();
    };
    window.addEventListener('keydown', onKeyDown);

    return () => {
      document.body.style.overflow = prevOverflow;
      window.removeEventListener('keydown', onKeyDown);
    };
  }, [event, onClose]);

  if (!event) return null;

  return (
    <div
      className="win-modal-backdrop"
      role="dialog"
      aria-modal="true"
      aria-labelledby="win-modal-title"
      onClick={onClose}
    >
      <div
        className="win-window win-modal"
        onClick={(e) => e.stopPropagation()}
      >
        <div className="win-titlebar">
          <span className="win-titlebar__text">
            {event.title} — Properties
          </span>
          <button
            type="button"
            className="win-ctrl-btn win-ctrl-btn--close"
            onClick={onClose}
            aria-label="Close dialog"
          >
            ×
          </button>
        </div>

        <div className="win-modal__body">
          <div className="win-modal__grid">
            <div className="win-modal__media">
              <img
                src={event.poster}
                alt={event.title}
                width={640}
                height={480}
                className="win-modal__img"
              />
              <div className="win-card__dither" aria-hidden="true" />
            </div>

            <div className="win-modal__details">
              <div className="win-modal__kicker">
                TYPE: {event.type.toUpperCase()} // DOMAIN: {event.category}
              </div>
              <h2 id="win-modal-title" className="win-modal__title">
                {event.title}
              </h2>
              <p className="win-modal__desc">{event.description}</p>

              <div className="win-modal__specs">
                <div className="win-sunken-cell">
                  <small>SCHEDULE</small>
                  <strong>
                    {event.day} ({event.dateLabel}) · {event.time}
                  </strong>
                </div>
                <div className="win-sunken-cell">
                  <small>TEAM FORMAT</small>
                  <strong>{event.teamSize}</strong>
                </div>
                <div className="win-sunken-cell">
                  <small>REWARD / CERT</small>
                  <strong>{event.prizeOrCert}</strong>
                </div>
                <div className="win-sunken-cell">
                  <small>REGISTRATION FEE</small>
                  <strong>{event.fee}</strong>
                </div>
              </div>

              {event.highlights?.length > 0 && (
                <fieldset className="win-fieldset">
                  <legend>README.TXT // GUIDELINES</legend>
                  <ul>
                    {event.highlights.map((rule) => (
                      <li key={rule}>{rule}</li>
                    ))}
                  </ul>
                </fieldset>
              )}

              <div className="win-modal__actions">
                <button type="button" className="win-btn" onClick={onClose}>
                  CANCEL
                </button>
                <Link
                  to={`/register?event=${event.slug}`}
                  className="win-btn win-btn--primary"
                >
                  EXECUTE REGISTER.BAT &rarr;
                </Link>
              </div>
            </div>
          </div>
        </div>
      </div>
    </div>
  );
}
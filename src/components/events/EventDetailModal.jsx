import React, { useEffect } from 'react';
import { Link } from 'react-router-dom';

export default function EventDetailModal({ event, onClose }) {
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
      className="arcade-modal-backdrop"
      role="dialog"
      aria-modal="true"
      aria-labelledby="arcade-modal-title"
      onClick={onClose}
    >
      <div className="arcade-modal" onClick={(e) => e.stopPropagation()}>
        <div className="arcade-modal__top">
          <span className="arcade-card__cat">
            {event.type.toUpperCase()} // {event.category}
          </span>
          <button
            type="button"
            className="arcade-modal__close"
            onClick={onClose}
            aria-label="Close event details"
          >
            &times;
          </button>
        </div>

        <div className="arcade-modal__grid">
          <div className="arcade-modal__poster-wrap">
            <img
              src={event.poster}
              alt={event.title}
              width={640}
              height={480}
              className="arcade-modal__poster"
            />
            <div className="arcade-card__dither" aria-hidden="true" />
          </div>

          <div className="arcade-modal__info">
            <h2 id="arcade-modal-title" className="arcade-modal__title">
              {event.title}
            </h2>
            <p className="arcade-modal__desc">{event.description}</p>

            <div className="arcade-modal__specs">
              <div>
                <small>SCHEDULE</small>
                <strong>
                  {event.day} ({event.dateLabel}) · {event.time}
                </strong>
              </div>
              <div>
                <small>FORMAT</small>
                <strong>{event.teamSize}</strong>
              </div>
              <div>
                <small>STAKES</small>
                <strong>{event.prizeOrCert}</strong>
              </div>
              <div>
                <small>ENTRY</small>
                <strong>{event.fee}</strong>
              </div>
            </div>

            {event.highlights?.length > 0 && (
              <ul className="arcade-modal__rules">
                {event.highlights.map((rule) => (
                  <li key={rule}>{rule}</li>
                ))}
              </ul>
            )}

            <div className="arcade-modal__actions">
              <Link
                to={`/register?event=${event.slug}`}
                className="arcade-modal__register"
              >
                REGISTER FOR {event.title} &rarr;
              </Link>
            </div>
          </div>
        </div>
      </div>
    </div>
  );
}
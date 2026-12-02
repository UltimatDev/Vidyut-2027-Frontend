import React, { useEffect, useState } from 'react';
import { Link } from 'react-router-dom';

export default function WinEventModal({ event, onClose }) {
  const [imgFailed, setImgFailed] = useState(false);

  useEffect(() => {
    setImgFailed(false);
  }, [event?.id]);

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
        className="win-explorer-window win-modal"
        onClick={(e) => e.stopPropagation()}
      >
        <div className="win-titlebar">
          <span className="win-titlebar__text">
            {event.type === 'workshop' ? 'Workshop' : 'Competition'} Details —{' '}
            {event.title}
          </span>
          <button
            type="button"
            className="win-close-btn"
            onClick={onClose}
            aria-label="Close modal"
          >
            &times;
          </button>
        </div>

        <div className="win-modal__body">
          <div className="win-modal__grid">
            <div className="win-modal__media">
              {!imgFailed && event.poster ? (
                <img
                  src={event.poster}
                  alt={event.title}
                  width={640}
                  height={480}
                  className="win-modal__img"
                  onError={() => setImgFailed(true)}
                />
              ) : (
                <div className="win-card__fallback" aria-hidden="true">
                  <span className="win-card__fallback-cat">
                    {event.category}
                  </span>
                  <span className="win-card__fallback-title">
                    {event.title}
                  </span>
                </div>
              )}
              <div className="win-card__dither" aria-hidden="true" />
            </div>

            <div className="win-modal__details">
              <div className="win-modal__kicker">{event.category}</div>
              <h2 id="win-modal-title" className="win-modal__title">
                {event.title}
              </h2>
              <p className="win-modal__desc">{event.description}</p>

              <div className="win-modal__specs">
                <div className="win-spec-box">
                  <small>DATE &amp; TIME</small>
                  <strong>
                    {event.day} ({event.dateLabel}) · {event.time}
                  </strong>
                </div>
                <div className="win-spec-box">
                  <small>VENUE</small>
                  <strong>{event.venue}</strong>
                </div>
                <div className="win-spec-box">
                  <small>TEAM SIZE</small>
                  <strong>{event.teamSize}</strong>
                </div>
                <div className="win-spec-box">
                  <small>PRIZE / CERTIFICATE</small>
                  <strong>{event.prizeOrCert}</strong>
                </div>
              </div>

              {event.highlights?.length > 0 && (
                <div className="win-modal__rules">
                  <h3>Key Guidelines</h3>
                  <ul>
                    {event.highlights.map((rule) => (
                      <li key={rule}>{rule}</li>
                    ))}
                  </ul>
                </div>
              )}

              <div className="win-modal__actions">
                <button
                  type="button"
                  className="win-btn win-btn--ghost"
                  onClick={onClose}
                >
                  Back to List
                </button>
                <Link
                  to={`/register?event=${event.slug}`}
                  className="win-btn win-btn--primary"
                >
                  Register ({event.fee}) &rarr;
                </Link>
              </div>
            </div>
          </div>
        </div>
      </div>
    </div>
  );
}
import React, { useEffect, useState } from 'react';
import { Link } from 'react-router-dom';
import {
  downloadEventIcs,
  formatStatusBadge,
  shareEvent,
} from '../../utils/eventUtils';

export default function EventDetailSheet({
  event,
  saved,
  clashes = [],
  onToggleSave,
  onClose,
}) {
  const [imgFailed, setImgFailed] = useState(false);
  const [shareLabel, setShareLabel] = useState('Share');

  useEffect(() => {
    setImgFailed(false);
    setShareLabel('Share');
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

  const statusInfo = formatStatusBadge(event.status);

  const handleShare = async () => {
    const result = await shareEvent(event);
    if (result === 'copied') {
      setShareLabel('Link Copied!');
      setTimeout(() => setShareLabel('Share'), 2000);
    }
  };

  return (
    <div
      className="v-sheet-backdrop"
      role="dialog"
      aria-modal="true"
      aria-labelledby="v-sheet-title"
      onClick={onClose}
    >
      <div
        className="v-sheet"
        onClick={(e) => e.stopPropagation()}
      >
        {/* Mobile Drag Handle */}
        <div className="v-sheet__grabber" aria-hidden="true" />

        {/* Window Title Bar */}
        <div className="v-window-bar v-window-bar--sheet">
          <div className="v-window-bar__left">
            <span className="v-window-bar__dot" aria-hidden="true" />
            <span className="v-window-bar__title">
              {event.category} // {event.day} · {event.dateLabel}
            </span>
          </div>
          <button
            type="button"
            className="v-sheet__close"
            onClick={onClose}
            aria-label="Close event details"
          >
            &times;
          </button>
        </div>

        {/* Scrollable Content */}
        <div className="v-sheet__scroll">
          <div className="v-sheet__hero">
            <div className={`v-sheet__banner v-pattern--${event.pattern || 'coding'}`}>
              {!imgFailed && event.poster ? (
                <img
                  src={event.poster}
                  alt={event.title}
                  width={640}
                  height={400}
                  className="v-sheet__img"
                  onError={() => setImgFailed(true)}
                />
              ) : (
                <span className="v-card__watermark" aria-hidden="true">
                  VIDYUT &apos;27
                </span>
              )}
              <div className="v-card__scanlines" aria-hidden="true" />
            </div>

            <div className="v-sheet__intro">
              <div className="v-sheet__badges">
                <span className={`v-status v-status--${statusInfo.tone}`}>
                  {statusInfo.label}
                </span>
                <span className="v-card__micro-tag">{event.tag}</span>
              </div>

              <h2 id="v-sheet-title" className="v-sheet__title">
                {event.title}
              </h2>
              <p className="v-sheet__desc">{event.description}</p>

              {/* Utility Action Row: Save, Share, .ics Calendar */}
              <div className="v-sheet__utils">
                <button
                  type="button"
                  aria-pressed={saved}
                  className={`v-util-btn ${saved ? 'is-active' : ''}`}
                  onClick={() => onToggleSave(event.id)}
                >
                  {saved ? '★ Saved' : '☆ Save'}
                </button>

                <button
                  type="button"
                  className="v-util-btn"
                  onClick={handleShare}
                >
                  ↗ {shareLabel}
                </button>

                <button
                  type="button"
                  className="v-util-btn"
                  onClick={() => downloadEventIcs(event)}
                >
                  + Calendar (.ics)
                </button>
              </div>
            </div>
          </div>

          {clashes.length > 0 && (
            <div className="v-sheet__clash" role="alert">
              ⚠ Schedule Conflict: Overlaps on {event.day} with{' '}
              <strong>{clashes.map((c) => c.title).join(', ')}</strong> in your
              saved list.
            </div>
          )}

          {/* Key Facts Grid at Top */}
          <div className="v-sheet__facts">
            <div className="v-fact">
              <span className="v-fact__label">DATE &amp; TIME</span>
              <strong className="v-fact__val">
                {event.day} ({event.dateLabel}) · {event.timeLabel}
              </strong>
            </div>
            <div className="v-fact">
              <span className="v-fact__label">VENUE</span>
              <strong className="v-fact__val">{event.venue}</strong>
            </div>
            <div className="v-fact">
              <span className="v-fact__label">TEAM SIZE</span>
              <strong className="v-fact__val">{event.teamSize}</strong>
            </div>
            <div className="v-fact">
              <span className="v-fact__label">REWARD</span>
              <strong className="v-fact__val v-fact__val--amber">
                {event.prizeOrCert}
              </strong>
            </div>
            <div className="v-fact">
              <span className="v-fact__label">ENTRY FEE</span>
              <strong className="v-fact__val">{event.fee}</strong>
            </div>
            <div className="v-fact">
              <span className="v-fact__label">DEADLINE</span>
              <strong className="v-fact__val">{event.deadline}</strong>
            </div>
          </div>

          {/* Highlights */}
          {event.highlights?.length > 0 && (
            <div className="v-sheet__section">
              <h3 className="v-sheet__subhead">AT A GLANCE</h3>
              <ul className="v-sheet__list">
                {event.highlights.map((item) => (
                  <li key={item}>{item}</li>
                ))}
              </ul>
            </div>
          )}

          {/* Collapsible Rulebook Sections */}
          {event.rules?.length > 0 && (
            <div className="v-sheet__section">
              <h3 className="v-sheet__subhead">RULEBOOK &amp; GUIDELINES</h3>
              <div className="v-accordions">
                {event.rules.map((section, idx) => (
                  <details
                    key={section.heading}
                    className="v-accordion"
                    open={idx === 0}
                  >
                    <summary className="v-accordion__summary">
                      <span>{section.heading}</span>
                      <span className="v-accordion__icon" aria-hidden="true">
                        +
                      </span>
                    </summary>
                    <ul className="v-accordion__body">
                      {section.items.map((rule) => (
                        <li key={rule}>{rule}</li>
                      ))}
                    </ul>
                  </details>
                ))}
              </div>
            </div>
          )}
        </div>

        {/* Sticky Thumb-Zone Footer */}
        <div className="v-sheet__footer">
          <div className="v-sheet__fee-summary">
            <span>ENTRY</span>
            <strong>{event.fee}</strong>
          </div>

          {event.status === 'FULL' ? (
            <span className="v-btn v-btn--disabled" aria-disabled="true">
              Registrations Full
            </span>
          ) : (
            <Link
              to={`/register?event=${event.slug}`}
              className="v-btn v-btn--primary"
            >
              Register Now &rarr;
            </Link>
          )}
        </div>
      </div>
    </div>
  );
}
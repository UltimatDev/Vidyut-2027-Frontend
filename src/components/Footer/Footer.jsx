import React from 'react';
import { FOOTER_CONFIG } from './footerConfig';

const SocialIcon = ({ type }) => {
  const iconStyle = { width: '20px', height: '20px', fill: 'currentColor', display: 'block' };
  switch (type) {
    case 'instagram':
      return (
        <svg viewBox="0 0 24 24" style={iconStyle} aria-hidden="true">
          <path d="M12 2.163c3.204 0 3.584.012 4.85.07 3.252.148 4.771 1.691 4.919 4.919.058 1.265.069 1.645.069 4.849 0 3.205-.012 3.584-.069 4.849-.149 3.225-1.664 4.771-4.919 4.919-1.266.058-1.644.07-4.85.07-3.204 0-3.584-.012-4.849-.07-3.26-.149-4.771-1.699-4.919-4.92-.058-1.265-.07-1.644-.07-4.849 0-3.204.013-3.583.07-4.849.149-3.227 1.664-4.771 4.919-4.919 1.266-.057 1.645-.069 4.849-.069zm0-2.163c-3.259 0-3.667.014-4.947.072-4.358.2-6.78 2.618-6.98 6.98-.059 1.281-.073 1.689-.073 4.948 0 3.259.014 3.668.072 4.948.2 4.358 2.618 6.78 6.98 6.98 1.281.058 1.689.072 4.948.072 3.259 0 3.668-.014 4.948-.072 4.354-.2 6.782-2.618 6.979-6.98.059-1.28.073-1.689.073-4.948 0-3.259-.014-3.667-.072-4.947-.196-4.354-2.617-6.78-6.979-6.98-1.281-.059-1.69-.073-4.949-.073zm0 5.838c-3.403 0-6.162 2.759-6.162 6.162s2.759 6.163 6.162 6.163 6.162-2.759 6.162-6.163c0-3.403-2.759-6.162-6.162-6.162zm0 10.162c-2.209 0-4-1.79-4-4 0-2.209 1.791-4 4-4s4 1.791 4 4c0 2.21-1.791 4-4 4zm6.406-11.845c-.796 0-1.441.645-1.441 1.44s.645 1.44 1.441 1.44c.795 0 1.439-.645 1.439-1.44s-.644-1.44-1.439-1.44z" />
        </svg>
      );
    case 'facebook':
      return (
        <svg viewBox="0 0 24 24" style={iconStyle} aria-hidden="true">
          <path d="M22.675 0h-21.35c-.732 0-1.325.593-1.325 1.325v21.351c0 .731.593 1.324 1.325 1.324h11.495v-9.294h-3.128v-3.622h3.128v-2.671c0-3.1 1.893-4.788 4.659-4.788 1.325 0 2.463.099 2.795.143v3.24l-1.918.001c-1.504 0-1.795.715-1.795 1.763v2.313h3.587l-.467 3.622h-3.12v9.293h6.116c.73 0 1.323-.593 1.323-1.325v-21.35c0-.732-.593-1.325-1.325-1.325z" />
        </svg>
      );
    case 'linkedin':
      return (
        <svg viewBox="0 0 24 24" style={iconStyle} aria-hidden="true">
          <path d="M19 0h-14c-2.761 0-5 2.239-5 5v14c0 2.761 2.239 5 5 5h14c2.762 0 5-2.239 5-5v-14c0-2.761-2.238-5-5-5zm-11 19h-3v-11h3v11zm-1.5-12.268c-.966 0-1.75-.79-1.75-1.764s.784-1.764 1.75-1.764 1.75.79 1.75 1.764-.783 1.764-1.75 1.764zm13.5 12.268h-3v-5.604c0-3.368-4-3.113-4 0v5.604h-3v-11h3v1.765c1.396-2.586 7-2.777 7 2.476v6.759z" />
        </svg>
      );
    default:
      return null;
  }
};

export default function Footer({ config = FOOTER_CONFIG }) {
  const letters = config.brandTitle.split('');

  return (
    <footer className="v27-footer-root">
      <style>{`
        .v27-footer-root {
          width: 100%;
          background-color: #000000;
          color: #ffffff;
          padding: 4rem 1.5rem 2.5rem;
          box-sizing: border-box;
          font-family: system-ui, -apple-system, BlinkMacSystemFont, 'Segoe UI', Roboto, sans-serif;
          position: relative;
          z-index: 10;
        }
        .v27-footer-root *, .v27-footer-root *::before, .v27-footer-root *::after {
          box-sizing: border-box;
        }
        .v27-footer-inner {
          max-width: 1280px;
          margin: 0 auto;
          display: flex;
          flex-direction: column;
        }

        /* Deep, Smoothly Shaded Cartoon 3D Frontage Title */
        .v27-cartoon-title {
          width: 100%;
          display: flex;
          justify-content: space-between;
          align-items: center;
          font-family: 'Frontage', sans-serif;
          font-weight: 900;
          text-transform: uppercase;
          line-height: 0.92;
          font-size: clamp(2.4rem, 11vw, 9.8rem);
          margin: 0 0 3.75rem 0;
          user-select: none;
        }

        .v27-cartoon-letter {
          position: relative;
          display: inline-block;
          color: #ffffff;
          z-index: 2;
          -webkit-text-stroke: 2px #000000;
          paint-order: stroke fill;
          /* Continuous 1px step extrusion with smooth tonal gradient + crisp outer rim */
          text-shadow:
            1px 1px 0px #0a0a0a,
            2px 2px 0px #222222,
            3px 3px 0px #333333,
            4px 4px 0px #484848,
            5px 5px 0px #5e5e5e,
            6px 6px 0px #757575,
            7px 7px 0px #8c8c8c,
            8px 8px 0px #a6a6a6,
            9px 9px 0px #c2c2c2,
            10px 10px 0px #ffffff,
            12px 14px 24px rgba(0, 0, 0, 0.9);
        }

        /* Subtle clean cross-hatch shading across the extruded block */
        .v27-cartoon-letter::after {
          content: attr(data-char);
          position: absolute;
          left: 7px;
          top: 7px;
          z-index: -1;
          color: transparent;
          background-image: repeating-linear-gradient(
            -45deg,
            rgba(255, 255, 255, 0.85) 0px,
            rgba(255, 255, 255, 0.85) 1.5px,
            transparent 1.5px,
            transparent 4.5px
          );
          -webkit-background-clip: text;
          background-clip: text;
          -webkit-text-stroke: 1px rgba(255, 255, 255, 0.45);
          pointer-events: none;
        }

        .v27-main-row {
          display: flex;
          flex-direction: column;
          justify-content: space-between;
          align-items: flex-start;
          gap: 3rem;
          margin-bottom: 3.5rem;
        }
        .v27-brand-col {
          display: flex;
          flex-direction: column;
          align-items: flex-start;
          gap: 1.25rem;
          max-width: 320px;
        }
        .v27-brand-top {
          display: flex;
          align-items: center;
          gap: 1.25rem;
        }
        .v27-logo-img {
          width: 64px;
          height: 64px;
          object-fit: contain;
          display: block;
          flex-shrink: 0;
        }
        .v27-socials {
          display: flex;
          align-items: center;
          gap: 1.1rem;
        }
        .v27-social-btn {
          color: rgba(255, 255, 255, 0.85);
          text-decoration: none;
          display: inline-flex;
          align-items: center;
          justify-content: center;
          transition: color 0.2s ease, transform 0.2s ease;
        }
        .v27-social-btn:hover {
          color: #ffffff;
          transform: translateY(-2px);
        }
        .v27-address {
          font-style: normal;
          display: flex;
          flex-direction: column;
          gap: 0.3rem;
          font-size: 0.9rem;
          line-height: 1.5;
          color: rgba(255, 255, 255, 0.72);
        }
        .v27-address-heading {
          color: #ffffff;
          font-weight: 600;
          font-size: 0.95rem;
          margin-bottom: 0.15rem;
        }
        .v27-nav-grid {
          display: grid;
          grid-template-columns: repeat(2, minmax(0, 1fr));
          gap: 2rem 2.5rem;
          width: 100%;
        }
        .v27-nav-list {
          list-style: none !important;
          padding: 0 !important;
          margin: 0 !important;
          display: flex;
          flex-direction: column;
          gap: 0.85rem;
        }
        .v27-nav-item {
          color: rgba(255, 255, 255, 0.82);
          text-decoration: none;
          font-size: 0.95rem;
          font-weight: 500;
          transition: color 0.15s ease;
        }
        .v27-nav-item:hover {
          color: #ffffff;
        }
        .v27-bottom-bar {
          width: 100%;
          text-align: center;
          padding-top: 1.5rem;
          border-top: 1px solid rgba(255, 255, 255, 0.12);
        }
        .v27-copy-text {
          margin: 0;
          font-size: 0.85rem;
          color: rgba(255, 255, 255, 0.55);
        }

        /* Proportional 5px extrusion on mobile screens */
        @media (max-width: 639px) {
          .v27-cartoon-letter {
            -webkit-text-stroke: 1px #000000;
            text-shadow:
              1px 1px 0px #1a1a1a,
              2px 2px 0px #444444,
              3px 3px 0px #777777,
              4px 4px 0px #aaaaaa,
              5px 5px 0px #ffffff;
          }
          .v27-cartoon-letter::after {
            left: 3.5px;
            top: 3.5px;
          }
        }

        @media (min-width: 640px) {
          .v27-nav-grid {
            grid-template-columns: repeat(3, minmax(0, 1fr));
            gap: 2rem 3.5rem;
          }
        }

        @media (min-width: 860px) {
          .v27-footer-root {
            padding: 5rem 4rem 2.5rem;
          }
          .v27-cartoon-title {
            margin-bottom: 4.5rem;
          }
          .v27-main-row {
            flex-direction: row;
            align-items: flex-start;
          }
          .v27-nav-grid {
            width: auto;
            gap: 2rem 5rem;
          }
          .v27-nav-item {
            font-size: 1rem;
          }
        }
      `}</style>

      <div className="v27-footer-inner">
        {/* Giant VIDYUT Title in Frontage Font with Deep Smooth 3D Shading */}
        <h2 className="v27-cartoon-title" aria-label={config.brandTitle}>
          {letters.map((char, idx) => (
            <span
              key={idx}
              className="v27-cartoon-letter"
              data-char={char}
            >
              {char}
            </span>
          ))}
        </h2>

        {/* Middle Section */}
        <div className="v27-main-row">
          <div className="v27-brand-col">
            <div className="v27-brand-top">
              <img
                src={config.logoSrc}
                alt={config.logoAlt}
                className="v27-logo-img"
              />
              <div className="v27-socials">
                {config.socials.map((social) => (
                  <a
                    key={social.name}
                    href={social.href}
                    target="_blank"
                    rel="noopener noreferrer"
                    aria-label={social.name}
                    className="v27-social-btn"
                  >
                    <SocialIcon type={social.icon} />
                  </a>
                ))}
              </div>
            </div>

            {config.address && (
              <address className="v27-address">
                <span className="v27-address-heading">{config.address.title}</span>
                {config.address.lines.map((line, i) => (
                  <span key={i}>{line}</span>
                ))}
              </address>
            )}
          </div>

          <div className="v27-nav-grid">
            {config.linkColumns.map((column, colIdx) => (
              <ul key={colIdx} className="v27-nav-list">
                {column.map((link) => (
                  <li key={link.label}>
                    <a href={link.href} className="v27-nav-item">
                      {link.label}
                    </a>
                  </li>
                ))}
              </ul>
            ))}
          </div>
        </div>

        {/* Copyright */}
        <div className="v27-bottom-bar">
          <p className="v27-copy-text">{config.copyrightText}</p>
        </div>
      </div>
    </footer>
  );
}
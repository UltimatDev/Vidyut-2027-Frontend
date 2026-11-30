import React, { useEffect, useState } from 'react';
import './RitualLoader.css';
import vidyutLogoUrl from './logo.svg';

const AWAKENING_PHRASES = [
  'AWAKENING THE FLAME',
  'ALIGNING THE REALMS',
  'SUMMONING THE SPIRIT',
  'AWAKENING VIDYUT',
];

const RitualLoader = ({
  isSceneReady = false,
  progressValue = 0,
  onEnter,
}) => {
  const [displayProgress, setDisplayProgress] = useState(0);
  const [phraseIndex, setPhraseIndex] = useState(0);
  const [isUnlocked, setIsUnlocked] = useState(false);
  const [isExiting, setIsExiting] = useState(false);
  const [isUnmounted, setIsUnmounted] = useState(false);

  // Lock page scroll & force top position while loader is active
  useEffect(() => {
    if (isUnmounted) return;

    if ('scrollRestoration' in window.history) {
      window.history.scrollRestoration = 'manual';
    }
    window.scrollTo(0, 0);

    const html = document.documentElement;
    const body = document.body;
    html.style.overflow = 'hidden';
    body.style.overflow = 'hidden';

    const preventScroll = (e) => e.preventDefault();
    window.addEventListener('wheel', preventScroll, { passive: false });
    window.addEventListener('touchmove', preventScroll, { passive: false });

    return () => {
      html.style.overflow = '';
      body.style.overflow = '';
      window.removeEventListener('wheel', preventScroll);
      window.removeEventListener('touchmove', preventScroll);
    };
  }, [isUnmounted]);

  // Smoothly track real download progress from App.jsx
  useEffect(() => {
    const target = isSceneReady ? 100 : Math.min(99, progressValue);

    const interval = setInterval(() => {
      setDisplayProgress((prev) => {
        if (prev >= target) {
          if (isSceneReady && prev >= 100) {
            setIsUnlocked(true);
            clearInterval(interval);
          }
          return prev;
        }
        const step = Math.max(0.5, (target - prev) * 0.18);
        const next = Math.min(target, prev + step);
        if (isSceneReady && next >= 99.8) {
          setIsUnlocked(true);
          clearInterval(interval);
          return 100;
        }
        return next;
      });
    }, 40);

    return () => clearInterval(interval);
  }, [isSceneReady, progressValue]);

  // Cycle subtle awakening phrases while loading
  useEffect(() => {
    if (isUnlocked) return;
    const phraseTimer = setInterval(() => {
      setPhraseIndex((prev) => (prev + 1) % AWAKENING_PHRASES.length);
    }, 1100);
    return () => clearInterval(phraseTimer);
  }, [isUnlocked]);

  const handleEnterClick = () => {
    if (!isUnlocked || isExiting) return;

    setIsExiting(true);
    if (onEnter) onEnter();

    setTimeout(() => {
      setIsUnmounted(true);
    }, 650);
  };

  if (isUnmounted) return null;

  return (
    <div
      className={`ophanim-loader-overlay ${isUnlocked ? 'loader-ready' : ''} ${
        isExiting ? 'loader-exiting' : ''
      }`}
      style={{
        position: 'fixed',
        inset: 0,
        width: '100vw',
        height: '100vh',
        zIndex: 99999,
      }}
      onClick={handleEnterClick}
      role="button"
      tabIndex={0}
      aria-label={isUnlocked ? 'Click to Enter' : 'Awakening'}
      onKeyDown={(e) => {
        if (e.key === 'Enter' || e.key === ' ') handleEnterClick();
      }}
    >
      <div className="ophanim-ambient-core" />

      <div className="ophanim-gimbal-stage" aria-hidden="true">
        <div className="ophanim-ring-plane plane-1">
          <svg className="ophanim-strip-svg" viewBox="0 0 400 400">
            <circle cx="200" cy="200" r="186" className="strip-hairline" />
            <circle cx="200" cy="200" r="180" className="strip-arc-bright" />
            <circle cx="200" cy="200" r="173" className="strip-ticks" />
          </svg>
        </div>

        <div className="ophanim-ring-plane plane-2">
          <svg className="ophanim-strip-svg" viewBox="0 0 400 400">
            <circle cx="200" cy="200" r="160" className="strip-arc-medium" />
            <circle cx="200" cy="200" r="153" className="strip-hairline" />
          </svg>
        </div>

        <div className="ophanim-ring-plane plane-3">
          <svg className="ophanim-strip-svg" viewBox="0 0 400 400">
            <circle cx="200" cy="200" r="136" className="strip-arc-bright" />
            <circle cx="200" cy="200" r="129" className="strip-ticks-fine" />
          </svg>
        </div>

        {/* GPU-cached <img> instead of 1.2MB inline SVG DOM nodes */}
        <div className="ophanim-eye-pupil">
          <div className="eye-halo-pulse" />
          <img
            src={vidyutLogoUrl}
            alt=""
            className="ophanim-center-logo"
            loading="eager"
            decoding="async"
          />
        </div>
      </div>

      <div className="ophanim-status-block">
        {!isUnlocked ? (
          <>
            <p className="ophanim-awakening-text">{AWAKENING_PHRASES[phraseIndex]}</p>
            <div className="ophanim-progress-bar">
              <div
                className="ophanim-progress-fill"
                style={{ width: `${Math.round(displayProgress)}%` }}
              />
            </div>
            <span className="ophanim-progress-num">{Math.round(displayProgress)}%</span>
          </>
        ) : (
          <div className="ophanim-enter-prompt">
            <span className="enter-kicker">AWAKENING COMPLETE</span>
            <span className="enter-cta">CLICK TO ENTER</span>
          </div>
        )}
      </div>
    </div>
  );
};

export default RitualLoader;
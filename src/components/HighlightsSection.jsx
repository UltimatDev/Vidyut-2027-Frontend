// src/components/highlights/HighlightsSection.jsx
import React, { useState, useEffect, useRef } from "react";
import { highlightsConfig } from "./highlightsConfig";
import "./HighlightsSection.css";

const getYouTubeId = (url = "") => {
  const match = url.match(
    /(?:youtu\.be\/|youtube\.com\/(?:embed\/|v\/|watch\?v=|watch\?.+&v=|shorts\/|live\/))([^&?/\s]{11})/
  );
  return match ? match[1] : null;
};

const clamp = (val, min = 0, max = 1) => Math.min(Math.max(val, min), max);
const smoothstep = (edge0, edge1, x) => {
  const t = clamp((x - edge0) / (edge1 - edge0));
  return t * t * (3 - 2 * t);
};

const SPELLED_NUMBERS = [
  "ONE",
  "TWO",
  "THREE",
  "FOUR",
  "FIVE",
  "SIX",
  "SEVEN",
  "EIGHT",
  "NINE",
  "TEN",
];

const getSpelledNumber = (index) =>
  SPELLED_NUMBERS[index] || String(index + 1).padStart(2, "0");

export default function HighlightsSection({ config = highlightsConfig }) {
  const { instagram = {}, youtube = [] } = config;

  const [activeYt, setActiveYt] = useState(0);
  const [hdMap, setHdMap] = useState({});

  const wrapperRef = useRef(null);
  const activeIframeRef = useRef(null);
  const ytTouchStart = useRef({ x: 0, y: 0 });

  // 1. Damped 60fps Scroll Choreography (Smooth Entry -> Pinned Hold -> Clean Fade to #050505)
  useEffect(() => {
    const wrapper = wrapperRef.current;
    if (!wrapper) return;

    let rafId = null;
    let isTicking = false;

    const current = { enter: 1, release: 0, pin: 0 };
    const target = { enter: 1, release: 0, pin: 0 };

    const computeTargets = () => {
      const rect = wrapper.getBoundingClientRect();
      const vh = window.innerHeight || 1;
      const pinDistance = Math.max(rect.height - vh, 1);

      target.enter = smoothstep(vh * 0.95, 0, rect.top);
      target.pin = clamp(-rect.top / pinDistance, 0, 1);
      target.release = smoothstep(0.72, 1.0, target.pin);
    };

    const applyStyles = () => {
      const stageOp = (
        0.35 +
        0.65 * current.enter -
        0.75 * current.release
      ).toFixed(3);

      const stageScale = (
        0.95 +
        0.05 * current.enter -
        0.045 * current.release
      ).toFixed(4);

      const stageY = (
        (1 - current.enter) * 30 -
        current.release * 24
      ).toFixed(2);

      const headOp = (
        0.45 +
        0.55 * current.enter -
        0.8 * current.release
      ).toFixed(3);

      const headY = ((1 - current.enter) * 18 - current.release * 14).toFixed(2);

      // Ambient blurred numeral & glow intensity
      const glowOp = (
        0.3 +
        0.7 * current.enter -
        0.85 * current.release
      ).toFixed(3);

      wrapper.style.setProperty("--hl-glow-op", clamp(Number(glowOp), 0, 1).toFixed(3));
      wrapper.style.setProperty("--hl-head-op", clamp(Number(headOp), 0, 1).toFixed(3));
      wrapper.style.setProperty("--hl-head-y", `${headY}px`);
      wrapper.style.setProperty("--hl-stage-op", clamp(Number(stageOp), 0, 1).toFixed(3));
      wrapper.style.setProperty("--hl-stage-scale", stageScale);
      wrapper.style.setProperty("--hl-stage-y", `${stageY}px`);
      wrapper.style.setProperty("--hl-pin-progress", current.pin.toFixed(3));
    };

    const tick = () => {
      computeTargets();

      const ease = 0.15;
      current.enter += (target.enter - current.enter) * ease;
      current.release += (target.release - current.release) * ease;
      current.pin += (target.pin - current.pin) * 0.2;

      applyStyles();

      const delta =
        Math.abs(target.enter - current.enter) +
        Math.abs(target.release - current.release) +
        Math.abs(target.pin - current.pin);

      if (delta > 0.0008) {
        rafId = requestAnimationFrame(tick);
      } else {
        current.enter = target.enter;
        current.release = target.release;
        current.pin = target.pin;
        applyStyles();
        isTicking = false;
      }
    };

    const startLoop = () => {
      if (!isTicking) {
        isTicking = true;
        rafId = requestAnimationFrame(tick);
      }
    };

    computeTargets();
    current.enter = target.enter;
    current.release = target.release;
    current.pin = target.pin;
    applyStyles();

    window.addEventListener("scroll", startLoop, { passive: true });
    window.addEventListener("resize", startLoop, { passive: true });

    return () => {
      window.removeEventListener("scroll", startLoop);
      window.removeEventListener("resize", startLoop);
      if (rafId) cancelAnimationFrame(rafId);
    };
  }, []);

  // 2. Pause active YouTube player gracefully via JS API when scrolled out of view
  useEffect(() => {
    const wrapper = wrapperRef.current;
    if (!wrapper) return;

    const observer = new IntersectionObserver(
      ([entry]) => {
        if (!entry.isIntersecting) {
          const win = activeIframeRef.current?.contentWindow;
          if (win) {
            win.postMessage(
              JSON.stringify({ event: "command", func: "pauseVideo", args: [] }),
              "*"
            );
          }
        }
      },
      { threshold: 0.1 }
    );

    observer.observe(wrapper);
    return () => observer.disconnect();
  }, []);

  // 3. Probe maxresdefault.webp in background for side preview cards
  useEffect(() => {
    youtube.forEach((video) => {
      const vidId = getYouTubeId(video.url);
      if (!vidId || video.thumbnail) return;

      const probe = new Image();
      probe.src = `https://i.ytimg.com/vi_webp/${vidId}/maxresdefault.webp`;
      probe.onload = () => {
        if (probe.naturalWidth > 120) {
          setHdMap((prev) => ({ ...prev, [vidId]: true }));
        }
      };
    });
  }, [youtube]);

  const changeYt = (dir) => {
    if (youtube.length <= 1) return;
    setActiveYt((prev) => (prev + dir + youtube.length) % youtube.length);
  };

  const selectYt = (idx) => {
    if (idx === activeYt) return;
    setActiveYt(idx);
  };

  const onYtTouchStart = (e) => {
    ytTouchStart.current = { x: e.touches[0].clientX, y: e.touches[0].clientY };
  };

  const onYtTouchEnd = (e) => {
    if (youtube.length <= 1) return;
    const dx = ytTouchStart.current.x - e.changedTouches[0].clientX;
    const dy = Math.abs(ytTouchStart.current.y - e.changedTouches[0].clientY);
    if (Math.abs(dx) > 45 && Math.abs(dx) > dy) {
      changeYt(dx > 0 ? 1 : -1);
    }
  };

  const getYtCardState = (index) => {
    if (index === activeYt) return "is-active";
    if (youtube.length > 1) {
      const prevIdx = (activeYt - 1 + youtube.length) % youtube.length;
      const nextIdx = (activeYt + 1) % youtube.length;
      if (index === prevIdx) return "is-prev";
      if (index === nextIdx) return "is-next";
    }
    return "is-hidden";
  };

  const cleanHandle = (instagram.handle || "vidyutmultifest").replace(/^@/, "");
  const profileHref =
    instagram.profileUrl || `https://www.instagram.com/${cleanHandle}/`;

  const displayNumeral = String(activeYt + 1).padStart(2, "0");
  const spelledWord = getSpelledNumber(activeYt);

  return (
    <section className="hl-pin-wrapper" id="highlights" ref={wrapperRef}>
      <div className="hl-sticky-stage">
        {/* Atmospheric Motion-Graphics Backdrop: Out-of-Focus Coral/Magenta & Deep Violet Glow */}
        <div className="hl-backdrop" aria-hidden="true">
          <div className="hl-orb hl-orb-coral" />
          <div className="hl-orb hl-orb-violet" />

          {/* Oversized Heavily Blurred Background Numeral */}
          <div className="hl-blurred-numeral" key={displayNumeral}>
            {displayNumeral}
          </div>

          <div className="hl-edge-vignette" />
        </div>

        {/* Main Content Container */}
        <div className="hl-container">
          {/* Minimalist Editorial Header with Wide-Tracked Spelled-Out Contrast Label */}
          <header className="hl-header">
            <div className="hl-header-left">
              <span className="hl-eyebrow">ARCHIVE &nbsp;/&nbsp; VIDYUT &apos;27</span>
              <h2 className="hl-title">HIGHLIGHTS</h2>
            </div>

            {youtube.length > 0 && (
              <div className="hl-editorial-counter" aria-hidden="true">
                <span className="hl-counter-rule" />
                <span className="hl-spelled-word">{spelledWord}</span>
                <span className="hl-counter-fraction">
                  {displayNumeral} / {String(youtube.length).padStart(2, "0")}
                </span>
              </div>
            )}
          </header>

          {/* Two-Column Modern Glass Stage */}
          <div className="hl-split-grid">
            {/* COLUMN A: SLEEK DARK-GLASS INSTAGRAM PROFILE EMBED */}
            <aside className="hl-ig-card">
              <div className="hl-ig-top">
                <div className="hl-ig-brand">
                  <span className="hl-ig-dot" />
                  <span className="hl-ig-handle">@{cleanHandle}</span>
                </div>
                <a
                  href={profileHref}
                  target="_blank"
                  rel="noopener noreferrer"
                  className="hl-ig-follow"
                >
                  FOLLOW ↗
                </a>
              </div>

              <div className="hl-ig-frame-crop">
                <iframe
                  className="hl-ig-iframe"
                  src={`https://www.instagram.com/${cleanHandle}/embed/`}
                  title={`@${cleanHandle} Instagram Profile`}
                  loading="lazy"
                  scrolling="no"
                  allowTransparency="true"
                />
              </div>

              <div className="hl-ig-bottom">
                <a
                  href={profileHref}
                  target="_blank"
                  rel="noopener noreferrer"
                  className="hl-ig-link"
                >
                  <span>OPEN INSTAGRAM PROFILE</span>
                  <span aria-hidden="true">↗</span>
                </a>
              </div>
            </aside>

            {/* COLUMN B: NATIVE YOUTUBE PLAYER CAROUSEL (NO CUSTOM PLAY OVERLAYS) */}
            {youtube.length > 0 && (
              <div
                className="hl-yt-col"
                onTouchStart={onYtTouchStart}
                onTouchEnd={onYtTouchEnd}
              >
                <div className="hl-yt-stage">
                  {/* External Left Navigation Button (Zero overlap with YouTube player UI) */}
                  <button
                    type="button"
                    className="hl-nav-btn hl-desktop-nav hl-prev"
                    onClick={() => changeYt(-1)}
                    disabled={youtube.length <= 1}
                    aria-label="Previous Video"
                  >
                    <svg
                      viewBox="0 0 24 24"
                      width="18"
                      height="18"
                      fill="none"
                      stroke="currentColor"
                      strokeWidth="1.8"
                    >
                      <polyline points="15 18 9 12 15 6" />
                    </svg>
                  </button>

                  <div className="hl-yt-deck">
                    {youtube.map((video, idx) => {
                      const vidId = getYouTubeId(video.url);
                      const stateClass = getYtCardState(idx);
                      const isCenter = idx === activeYt;
                      const cardKey = video.id || `${vidId}-${idx}`;

                      const posterSrc =
                        video.thumbnail ||
                        (vidId
                          ? hdMap[vidId]
                            ? `https://i.ytimg.com/vi_webp/${vidId}/maxresdefault.webp`
                            : `https://i.ytimg.com/vi/${vidId}/hqdefault.jpg`
                          : "");

                      return (
                        <div
                          key={cardKey}
                          className={`hl-yt-card ${stateClass}`}
                          onClick={() => {
                            if (!isCenter) selectYt(idx);
                          }}
                        >
                          {isCenter && vidId ? (
                            <iframe
                              ref={activeIframeRef}
                              className="hl-yt-iframe"
                              src={`https://www.youtube.com/embed/${vidId}?enablejsapi=1&rel=0&modestbranding=1&playsinline=1`}
                              title={video.title || `Highlight Video ${idx + 1}`}
                              allow="accelerometer; autoplay; clipboard-write; encrypted-media; gyroscope; picture-in-picture"
                              allowFullScreen
                            />
                          ) : (
                            <div className="hl-yt-preview">
                              {posterSrc ? (
                                <img
                                  src={posterSrc}
                                  alt={video.title || `Highlight Preview ${idx + 1}`}
                                  loading="lazy"
                                  draggable="false"
                                />
                              ) : (
                                <div className="hl-fallback">
                                  INVALID YOUTUBE URL
                                </div>
                              )}
                              <div className="hl-preview-tint" />
                            </div>
                          )}
                        </div>
                      );
                    })}
                  </div>

                  {/* External Right Navigation Button */}
                  <button
                    type="button"
                    className="hl-nav-btn hl-desktop-nav hl-next"
                    onClick={() => changeYt(1)}
                    disabled={youtube.length <= 1}
                    aria-label="Next Video"
                  >
                    <svg
                      viewBox="0 0 24 24"
                      width="18"
                      height="18"
                      fill="none"
                      stroke="currentColor"
                      strokeWidth="1.8"
                    >
                      <polyline points="9 18 15 12 9 6" />
                    </svg>
                  </button>
                </div>

                {/* Minimalist Editorial Control Bar Below Player */}
                {youtube.length > 1 && (
                  <div className="hl-yt-controls">
                    <button
                      type="button"
                      className="hl-nav-btn hl-mobile-nav"
                      onClick={() => changeYt(-1)}
                      aria-label="Previous Video"
                    >
                      <svg
                        viewBox="0 0 24 24"
                        width="16"
                        height="16"
                        fill="none"
                        stroke="currentColor"
                        strokeWidth="1.8"
                      >
                        <polyline points="15 18 9 12 15 6" />
                      </svg>
                    </button>

                    <div className="hl-yt-indicators">
                      {youtube.map((v, idx) => (
                        <button
                          key={v.id || idx}
                          type="button"
                          className={`hl-yt-pill ${idx === activeYt ? "active" : ""}`}
                          onClick={() => selectYt(idx)}
                          aria-label={`Select Video ${idx + 1}`}
                        />
                      ))}
                    </div>

                    <button
                      type="button"
                      className="hl-nav-btn hl-mobile-nav"
                      onClick={() => changeYt(1)}
                      aria-label="Next Video"
                    >
                      <svg
                        viewBox="0 0 24 24"
                        width="16"
                        height="16"
                        fill="none"
                        stroke="currentColor"
                        strokeWidth="1.8"
                      >
                        <polyline points="9 18 15 12 9 6" />
                      </svg>
                    </button>
                  </div>
                )}
              </div>
            )}
          </div>

          {/* Hairline Scroll Progress Bar */}
          <div className="hl-progress-wrap" aria-hidden="true">
            <span className="hl-progress-label">SCROLL</span>
            <div className="hl-progress-track">
              <div className="hl-progress-fill" />
            </div>
          </div>
        </div>
      </div>
    </section>
  );
}
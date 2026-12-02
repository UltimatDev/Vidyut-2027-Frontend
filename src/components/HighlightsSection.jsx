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

export default function HighlightsSection({ config = highlightsConfig }) {
  const { instagram = {}, youtube = [] } = config;

  const [activeYt, setActiveYt] = useState(0);
  const [playingYtId, setPlayingYtId] = useState(null);
  const [hdMap, setHdMap] = useState({});
  const [avatarError, setAvatarError] = useState(false);

  const wrapperRef = useRef(null);
  const ytTouchStart = useRef({ x: 0, y: 0 });

  // 1. Native CSS Sticky Pin Choreography (Zero position:fixed hacks, safe with Lenis & all React layouts)
  useEffect(() => {
    const wrapper = wrapperRef.current;
    if (!wrapper) return;

    let rafId = null;
    let lastSig = "";

    const updatePinProgress = () => {
      const rect = wrapper.getBoundingClientRect();
      const vh = window.innerHeight || 1;
      const pinDistance = Math.max(rect.height - vh, 1);

      // Approach progress: 0 when top is at 92% vh -> 1 when top pins at 0px
      const enter = smoothstep(vh * 0.92, 0, rect.top);

      // Pinned travel progress: 0 when pin locks -> 1 when pin releases into next section
      const pinP = clamp(-rect.top / pinDistance, 0, 1);

      // Gentle recession during the last 25% of pin travel so the next section enters cleanly
      const exit = smoothstep(0.75, 1.0, pinP);

      const stageOpacity = (enter * (1 - exit * 0.55)).toFixed(3);
      const stageScale = (0.93 + 0.07 * enter - 0.04 * exit).toFixed(4);
      const stageY = ((1 - enter) * 36 - exit * 20).toFixed(1);
      const headerY = ((1 - enter) * 22).toFixed(1);
      const pinBarScale = pinP.toFixed(3);

      const sig = `${stageOpacity}|${stageScale}|${pinBarScale}`;
      if (sig === lastSig) return;
      lastSig = sig;

      wrapper.style.setProperty("--hl-enter", enter.toFixed(3));
      wrapper.style.setProperty("--hl-stage-opacity", stageOpacity);
      wrapper.style.setProperty("--hl-stage-scale", stageScale);
      wrapper.style.setProperty("--hl-stage-y", `${stageY}px`);
      wrapper.style.setProperty("--hl-header-y", `${headerY}px`);
      wrapper.style.setProperty("--hl-pin-progress", pinBarScale);
    };

    const onScroll = () => {
      if (rafId) cancelAnimationFrame(rafId);
      rafId = requestAnimationFrame(updatePinProgress);
    };

    updatePinProgress();
    window.addEventListener("scroll", onScroll, { passive: true });
    window.addEventListener("resize", onScroll, { passive: true });

    return () => {
      window.removeEventListener("scroll", onScroll);
      window.removeEventListener("resize", onScroll);
      if (rafId) cancelAnimationFrame(rafId);
    };
  }, []);

  // 2. Unmount active YouTube iframe when scrolled completely out of view
  useEffect(() => {
    const wrapper = wrapperRef.current;
    if (!wrapper) return;

    const observer = new IntersectionObserver(
      ([entry]) => {
        if (!entry.isIntersecting) {
          setPlayingYtId(null);
        }
      },
      { threshold: 0.05 }
    );

    observer.observe(wrapper);
    return () => observer.disconnect();
  }, []);

  // 3. Probe maxresdefault.webp in background while hqdefault.jpg renders instantaneously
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
    setPlayingYtId(null);
    setActiveYt((prev) => (prev + dir + youtube.length) % youtube.length);
  };

  const selectYt = (idx) => {
    if (idx === activeYt) return;
    setPlayingYtId(null);
    setActiveYt(idx);
  };

  const onYtTouchStart = (e) => {
    ytTouchStart.current = { x: e.touches[0].clientX, y: e.touches[0].clientY };
  };

  const onYtTouchEnd = (e) => {
    if (youtube.length <= 1 || playingYtId) return;
    const dx = ytTouchStart.current.x - e.changedTouches[0].clientX;
    const dy = Math.abs(ytTouchStart.current.y - e.changedTouches[0].clientY);
    if (Math.abs(dx) > 42 && Math.abs(dx) > dy) {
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
  const igPosts = instagram.posts || [];

  return (
    <section className="hl-pin-wrapper" id="highlights" ref={wrapperRef}>
      <div className="hl-sticky-stage">
        {/* Seamless Pitch-Black Top & Bottom Feathering + Soft Ambient Glow */}
        <div className="hl-backdrop" aria-hidden="true">
          <div className="hl-ambient-glow hl-glow-indigo" />
          <div className="hl-ambient-glow hl-glow-cyan" />
          <div className="hl-subtle-grid" />
          <div className="hl-edge-fade-top" />
          <div className="hl-edge-fade-bottom" />
        </div>

        {/* Main Content Container */}
        <div className="hl-container">
          {/* Clean Centered Header */}
          <header className="hl-header">
            <span className="hl-kicker">ARCHIVE // VIDYUT REWIND</span>
            <h2 className="hl-title">HIGHLIGHTS</h2>
          </header>

          {/* Two-Column Showcase */}
          <div className="hl-split-grid">
            {/* COLUMN A: SLEEK DARK-GLASS INSTAGRAM CREATOR CARD */}
            <aside className="hl-ig-card">
              <div className="hl-ig-header">
                <a
                  href={instagram.profileUrl}
                  target="_blank"
                  rel="noopener noreferrer"
                  className="hl-ig-identity"
                >
                  <div className="hl-ig-ring">
                    {instagram.avatarUrl && !avatarError ? (
                      <img
                        src={instagram.avatarUrl}
                        alt={cleanHandle}
                        className="hl-ig-avatar"
                        onError={() => setAvatarError(true)}
                      />
                    ) : (
                      <div className="hl-ig-crest" aria-hidden="true">
                        <svg viewBox="0 0 32 32" width="20" height="20" fill="none">
                          <path
                            d="M6 6L13.5 26L16 18L18.5 26L26 6H21.5L16 20.5L10.5 6H6Z"
                            fill="url(#hlCrestGrad)"
                          />
                          <defs>
                            <linearGradient id="hlCrestGrad" x1="6" y1="6" x2="26" y2="26">
                              <stop stopColor="#F8FAFC" />
                              <stop offset="1" stopColor="#818CF8" />
                            </linearGradient>
                          </defs>
                        </svg>
                      </div>
                    )}
                  </div>

                  <div className="hl-ig-meta">
                    <div className="hl-ig-handle-row">
                      <span className="hl-ig-handle">@{cleanHandle}</span>
                      <span className="hl-ig-verified" aria-hidden="true">✓</span>
                    </div>
                    <span className="hl-ig-stats">
                      <strong>{instagram.followers || "8.2K"}</strong> followers ·{" "}
                      <strong>{instagram.postsCount || "997"}</strong> posts
                    </span>
                  </div>
                </a>

                <a
                  href={instagram.profileUrl}
                  target="_blank"
                  rel="noopener noreferrer"
                  className="hl-ig-follow-btn"
                >
                  Follow ↗
                </a>
              </div>

              {(instagram.displayName || instagram.bio) && (
                <div className="hl-ig-bio-wrap">
                  {instagram.displayName && (
                    <div className="hl-ig-display-name">{instagram.displayName}</div>
                  )}
                  {instagram.bio && <p className="hl-ig-bio">{instagram.bio}</p>}
                </div>
              )}

              {igPosts.length > 0 && (
                <div className="hl-ig-grid">
                  {igPosts.map((post, idx) => (
                    <a
                      key={post.id || idx}
                      href={post.url || instagram.profileUrl}
                      target="_blank"
                      rel="noopener noreferrer"
                      className="hl-ig-tile"
                    >
                      {post.image ? (
                        <img
                          src={post.image}
                          alt={post.label || "Instagram Highlight"}
                          loading="lazy"
                        />
                      ) : (
                        <div className={`hl-ig-tile-art hl-shade-${idx % 3}`}>
                          <span className="hl-ig-tile-index">0{idx + 1}</span>
                          <span className="hl-ig-tile-label">{post.label}</span>
                        </div>
                      )}
                      {post.isReel && (
                        <span className="hl-ig-reel-badge" aria-hidden="true">
                          ▶
                        </span>
                      )}
                    </a>
                  ))}
                </div>
              )}

              <a
                href={instagram.profileUrl}
                target="_blank"
                rel="noopener noreferrer"
                className="hl-ig-footer-btn"
              >
                <span>Explore Official Instagram</span>
                <span>↗</span>
              </a>
            </aside>

            {/* COLUMN B: CINEMATIC YOUTUBE LITE FACADE CAROUSEL */}
            {youtube.length > 0 && (
              <div
                className="hl-yt-col"
                onTouchStart={onYtTouchStart}
                onTouchEnd={onYtTouchEnd}
              >
                <div className="hl-yt-stage">
                  <button
                    type="button"
                    className="hl-arrow-btn hl-desktop-arrow hl-prev"
                    onClick={() => changeYt(-1)}
                    disabled={youtube.length <= 1}
                    aria-label="Previous Video"
                  >
                    <svg viewBox="0 0 24 24" width="18" height="18" fill="none" stroke="currentColor" strokeWidth="2.2">
                      <polyline points="15 18 9 12 15 6" />
                    </svg>
                  </button>

                  <div className="hl-yt-deck">
                    {youtube.map((video, idx) => {
                      const vidId = getYouTubeId(video.url);
                      const stateClass = getYtCardState(idx);
                      const isCenter = idx === activeYt;
                      const cardKey = video.id || `${vidId}-${idx}`;
                      const isIframeActive = isCenter && playingYtId === cardKey;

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
                          {isIframeActive && vidId ? (
                            <iframe
                              className="hl-yt-iframe"
                              src={`https://www.youtube.com/embed/${vidId}?autoplay=1&rel=0&modestbranding=1&playsinline=1`}
                              title={video.title || `Highlight Video ${idx + 1}`}
                              allow="accelerometer; autoplay; clipboard-write; encrypted-media; gyroscope; picture-in-picture"
                              allowFullScreen
                            />
                          ) : (
                            <div className="hl-yt-facade">
                              {video.previewVideo && isCenter ? (
                                <video
                                  className="hl-yt-preview-mp4"
                                  src={video.previewVideo}
                                  poster={posterSrc}
                                  autoPlay
                                  muted
                                  loop
                                  playsInline
                                />
                              ) : posterSrc ? (
                                <img
                                  src={posterSrc}
                                  alt={video.title || `Video Highlight ${idx + 1}`}
                                  loading="eager"
                                  decoding="async"
                                  draggable="false"
                                />
                              ) : (
                                <div className="hl-fallback">
                                  Invalid YouTube URL
                                </div>
                              )}

                              <div className="hl-facade-scrim" />

                              {isCenter && (
                                <span className="hl-card-tag">
                                  {video.tag || `0${idx + 1} / 0${youtube.length}`}
                                </span>
                              )}

                              {isCenter && vidId && (
                                <button
                                  type="button"
                                  className="hl-play-trigger"
                                  onClick={(e) => {
                                    e.stopPropagation();
                                    setPlayingYtId(cardKey);
                                  }}
                                  aria-label={`Play ${video.title || `Video ${idx + 1}`}`}
                                >
                                  <span className="hl-play-icon">▶</span>
                                  <span>WATCH HIGHLIGHT</span>
                                </button>
                              )}

                              {isCenter && video.title && (
                                <div className="hl-card-caption">
                                  {video.title}
                                </div>
                              )}
                            </div>
                          )}
                        </div>
                      );
                    })}
                  </div>

                  <button
                    type="button"
                    className="hl-arrow-btn hl-desktop-arrow hl-next"
                    onClick={() => changeYt(1)}
                    disabled={youtube.length <= 1}
                    aria-label="Next Video"
                  >
                    <svg viewBox="0 0 24 24" width="18" height="18" fill="none" stroke="currentColor" strokeWidth="2.2">
                      <polyline points="9 18 15 12 9 6" />
                    </svg>
                  </button>
                </div>

                {/* External Controls Bar (Zero overlap with YouTube player controls) */}
                {youtube.length > 1 && (
                  <div className="hl-yt-controls-bar">
                    <button
                      type="button"
                      className="hl-arrow-btn hl-mobile-arrow"
                      onClick={() => changeYt(-1)}
                      aria-label="Previous Video"
                    >
                      <svg viewBox="0 0 24 24" width="16" height="16" fill="none" stroke="currentColor" strokeWidth="2.2">
                        <polyline points="15 18 9 12 15 6" />
                      </svg>
                    </button>

                    <div className="hl-yt-dots">
                      {youtube.map((v, idx) => (
                        <button
                          key={v.id || idx}
                          type="button"
                          className={`hl-yt-dot ${idx === activeYt ? "active" : ""}`}
                          onClick={() => selectYt(idx)}
                          aria-label={`Select Video ${idx + 1}`}
                        />
                      ))}
                    </div>

                    <button
                      type="button"
                      className="hl-arrow-btn hl-mobile-arrow"
                      onClick={() => changeYt(1)}
                      aria-label="Next Video"
                    >
                      <svg viewBox="0 0 24 24" width="16" height="16" fill="none" stroke="currentColor" strokeWidth="2.2">
                        <polyline points="9 18 15 12 9 6" />
                      </svg>
                    </button>
                  </div>
                )}
              </div>
            )}
          </div>

          {/* Subtle Bottom Pin Progress Indicator */}
          <div className="hl-pin-meter" aria-hidden="true">
            <div className="hl-pin-meter-track">
              <div className="hl-pin-meter-fill" />
            </div>
          </div>
        </div>
      </div>
    </section>
  );
}
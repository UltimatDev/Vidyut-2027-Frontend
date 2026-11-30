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

export default function HighlightsSection({ config = highlightsConfig }) {
  const { instagram = {}, youtube = [] } = config;

  const [activeYt, setActiveYt] = useState(0);
  const [playingYtId, setPlayingYtId] = useState(null);
  const [hdMap, setHdMap] = useState({});
  const [avatarError, setAvatarError] = useState(false);

  const sectionRef = useRef(null);
  const ytTouchStart = useRef({ x: 0, y: 0 });

  // Unmount active YouTube iframe when the user scrolls completely past the section
  useEffect(() => {
    const el = sectionRef.current;
    if (!el) return;

    const observer = new IntersectionObserver(
      ([entry]) => {
        if (!entry.isIntersecting) {
          setPlayingYtId(null);
        }
      },
      { threshold: 0.05 }
    );

    observer.observe(el);
    return () => observer.disconnect();
  }, []);

  // Probe maxresdefault.webp in the background while hqdefault.jpg renders immediately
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

  // Horizontal swipe switches slides; vertical touch gestures pass straight to page scroll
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
    <section className="hl-section" id="highlights" ref={sectionRef}>
      {/* Vertical gradient bridging the deep indigo bottom of "Be the Change" */}
      <div className="hl-indigo-bridge" aria-hidden="true" />
      <div className="hl-pixel-grid" aria-hidden="true" />

      <div className="hl-container">
        {/* Single Clean Heading Row (Never doubled, never freezes mid-swipe) */}
        <header className="hl-header">
          <h2 className="hl-title">HIGHLIGHTS</h2>
        </header>

        {/* Two-Column 16-Bit Blue Cartridge Showcase */}
        <div className="hl-split-grid">
          {/* COLUMN A: INSTAGRAM CREATOR CARTRIDGE */}
          <aside className="hl-ig-card">
            <div className="hl-ig-top-bar">
              <span className="hl-ig-sys">IG // FEED</span>
              <span className="hl-ig-status">● ONLINE</span>
            </div>

            <div className="hl-ig-header">
              <a
                href={instagram.profileUrl}
                target="_blank"
                rel="noopener noreferrer"
                className="hl-ig-identity"
              >
                <div className="hl-ig-avatar-frame">
                  {instagram.avatarUrl && !avatarError ? (
                    <img
                      src={instagram.avatarUrl}
                      alt={cleanHandle}
                      className="hl-ig-avatar"
                      onError={() => setAvatarError(true)}
                    />
                  ) : (
                    <div className="hl-ig-crest" aria-hidden="true">
                      <svg viewBox="0 0 32 32" width="22" height="22" fill="none">
                        <path
                          d="M6 6L13.5 26L16 18L18.5 26L26 6H21.5L16 20.5L10.5 6H6Z"
                          fill="#38BDF8"
                        />
                      </svg>
                    </div>
                  )}
                </div>

                <div className="hl-ig-info">
                  <span className="hl-ig-handle">@{cleanHandle}</span>
                  <span className="hl-ig-stats">
                    <strong>{instagram.followers || "8.2K"}</strong> FOLLOWERS •{" "}
                    <strong>{instagram.postsCount || "997"}</strong> POSTS
                  </span>
                </div>
              </a>

              <a
                href={instagram.profileUrl}
                target="_blank"
                rel="noopener noreferrer"
                className="hl-ig-follow-btn"
              >
                FOLLOW ↗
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
                      <div className={`hl-ig-tile-art hl-tile-shade-${idx % 3}`}>
                        <span className="hl-ig-tile-num">0{idx + 1}</span>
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
              <span>VIEW ON INSTAGRAM</span>
              <span>↗</span>
            </a>
          </aside>

          {/* COLUMN B: YOUTUBE LITE FACADE CAROUSEL */}
          {youtube.length > 0 && (
            <div
              className="hl-yt-col"
              onTouchStart={onYtTouchStart}
              onTouchEnd={onYtTouchEnd}
            >
              <div className="hl-yt-stage">
                {/* Desktop Left Arrow (Positioned outside frame so it never collides with player controls) */}
                <button
                  type="button"
                  className="hl-arrow-btn hl-desktop-arrow hl-prev"
                  onClick={() => changeYt(-1)}
                  disabled={youtube.length <= 1}
                  aria-label="Previous Video"
                >
                  ◀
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

                    const badgeLabel = video.tag || `CLIP 0${idx + 1}`;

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
                                INVALID YOUTUBE URL
                              </div>
                            )}

                            <div className="hl-facade-scrim" />

                            <span className="hl-card-tag">{badgeLabel}</span>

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
                                <span className="hl-play-triangle">▶</span>
                                <span>PLAY</span>
                              </button>
                            )}

                            {video.title && (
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

                {/* Desktop Right Arrow (Positioned outside frame) */}
                <button
                  type="button"
                  className="hl-arrow-btn hl-desktop-arrow hl-next"
                  onClick={() => changeYt(1)}
                  disabled={youtube.length <= 1}
                  aria-label="Next Video"
                >
                  ▶
                </button>
              </div>

              {/* Dedicated Control Bar Below Frame (Zero overlap with YouTube controls) */}
              {youtube.length > 1 && (
                <div className="hl-yt-controls-bar">
                  <button
                    type="button"
                    className="hl-arrow-btn hl-mobile-arrow"
                    onClick={() => changeYt(-1)}
                    aria-label="Previous Video"
                  >
                    ◀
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

                  <span className="hl-yt-counter">
                    0{activeYt + 1}/0{youtube.length}
                  </span>

                  <button
                    type="button"
                    className="hl-arrow-btn hl-mobile-arrow"
                    onClick={() => changeYt(1)}
                    aria-label="Next Video"
                  >
                    ▶
                  </button>
                </div>
              )}
            </div>
          )}
        </div>
      </div>
    </section>
  );
}
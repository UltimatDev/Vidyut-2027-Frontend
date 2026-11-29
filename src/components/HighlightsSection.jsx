// src/components/highlights/HighlightsSection.jsx
import React, { useState, useEffect, useRef } from "react";
import { highlightsConfig } from "./highlightsConfig";
import "./HighlightsSection.css";

const getYouTubeId = (url = "") => {
  const match = url.match(
    /(?:youtu\.be\/|youtube\.com\/(?:embed\/|v\/|watch\?v=|watch\?.+&v=|shorts\/))([^&?/\s]{11})/
  );
  return match ? match[1] : null;
};

const clamp = (val, min = 0, max = 1) => Math.min(Math.max(val, min), max);
const smoothstep = (edge0, edge1, x) => {
  const t = clamp((x - edge0) / (edge1 - edge0));
  return t * t * (3 - 2 * t);
};

const DUST_MOTES = [
  { left: "8%", top: "76%", delay: "0s", dur: "9s", size: "3px" },
  { left: "18%", top: "62%", delay: "-2.4s", dur: "10.5s", size: "2px" },
  { left: "28%", top: "84%", delay: "-4.1s", dur: "9.5s", size: "3px" },
  { left: "42%", top: "80%", delay: "-5.6s", dur: "8.8s", size: "2.5px" },
  { left: "58%", top: "72%", delay: "-3.1s", dur: "10s", size: "2.5px" },
  { left: "72%", top: "56%", delay: "-1.9s", dur: "10.8s", size: "2px" },
  { left: "84%", top: "78%", delay: "-4.7s", dur: "9.4s", size: "3px" },
  { left: "93%", top: "66%", delay: "-2.8s", dur: "8.6s", size: "2.5px" },
];

const TITLE_LETTERS = "HIGHLIGHTS".split("");

export default function HighlightsSection({ config = highlightsConfig }) {
  const { instagram = {}, youtube = [] } = config;

  const [activeYt, setActiveYt] = useState(0);
  const [hasMountedPlayer, setHasMountedPlayer] = useState(false);
  const [ytMuted, setYtMuted] = useState(true);
  const [avatarError, setAvatarError] = useState(false);

  const trackRef = useRef(null);
  const stageRef = useRef(null);
  const ytIframeRef = useRef(null);
  const ytTouchStart = useRef({ x: 0, y: 0 });

  // True JS-assisted viewport pinning (immune to parent overflow-x: hidden)
  useEffect(() => {
    const track = trackRef.current;
    const stage = stageRef.current;
    if (!track || !stage) return;

    let rafId = null;
    let lastPlayState = false;

    const sendPlayerCommand = (func) => {
      const win = ytIframeRef.current?.contentWindow;
      if (!win) return;
      win.postMessage(
        JSON.stringify({ event: "command", func, args: [] }),
        "*"
      );
    };

    const updatePinAndMotion = () => {
      const rect = track.getBoundingClientRect();
      const vh = window.innerHeight || 1;
      const pinTravel = Math.max(rect.height - vh, 1);

      // 1. True Pin State Machine (Matches GSAP ScrollTrigger pin behavior)
      if (rect.top > 0) {
        stage.style.position = "absolute";
        stage.style.top = "0px";
        stage.style.bottom = "auto";
      } else if (rect.bottom > vh) {
        stage.style.position = "fixed";
        stage.style.top = "0px";
        stage.style.bottom = "auto";
      } else {
        stage.style.position = "absolute";
        stage.style.top = "auto";
        stage.style.bottom = "0px";
      }

      // 2. Choreography Progress:
      // Combined progress from approach (-0.55vh -> 0) into first 38% of pin travel
      const pinP = clamp(-rect.top / pinTravel, 0, 1);
      const approachP = clamp((vh * 0.65 - rect.top) / (vh * 0.65), 0, 1);
      const revealP = clamp(approachP * 0.45 + smoothstep(0, 0.36, pinP) * 0.55, 0, 1);

      // Staggered letters assemble smoothly from scattered positions into crisp header
      const stagger = 1 - revealP;
      const deckOpacity = smoothstep(0.15, 0.92, revealP);
      const deckY = ((1 - deckOpacity) * 32).toFixed(1);
      const deckScale = (0.94 + 0.06 * deckOpacity).toFixed(4);

      // Chevron cue visible during pinned hold, fades gently right before unpinning
      const cueOpacity = (deckOpacity * (1 - smoothstep(0.78, 0.98, pinP))).toFixed(3);

      track.style.setProperty("--hl-stagger", stagger.toFixed(4));
      track.style.setProperty("--hl-deck-opacity", deckOpacity.toFixed(3));
      track.style.setProperty("--hl-deck-y", `${deckY}px`);
      track.style.setProperty("--hl-deck-scale", deckScale);
      track.style.setProperty("--hl-cue-opacity", cueOpacity);

      // 3. Autoplay YouTube while pinned & visible; pause immediately when scrolling past
      const isCurrentlyActive =
        rect.top < vh * 0.45 && rect.bottom > vh * 0.35;
      if (isCurrentlyActive !== lastPlayState) {
        lastPlayState = isCurrentlyActive;
        if (isCurrentlyActive) {
          setHasMountedPlayer(true);
          sendPlayerCommand("playVideo");
        } else {
          sendPlayerCommand("pauseVideo");
        }
      }
    };

    const onScroll = () => {
      if (rafId) cancelAnimationFrame(rafId);
      rafId = requestAnimationFrame(updatePinAndMotion);
    };

    updatePinAndMotion();
    window.addEventListener("scroll", onScroll, { passive: true });
    window.addEventListener("resize", onScroll, { passive: true });

    return () => {
      window.removeEventListener("scroll", onScroll);
      window.removeEventListener("resize", onScroll);
      if (rafId) cancelAnimationFrame(rafId);
    };
  }, []);

  const changeYt = (dir) => {
    if (youtube.length <= 1) return;
    setActiveYt((prev) => (prev + dir + youtube.length) % youtube.length);
  };

  const onYtTouchStart = (e) => {
    ytTouchStart.current = { x: e.touches[0].clientX, y: e.touches[0].clientY };
  };

  const onYtTouchEnd = (e) => {
    if (youtube.length <= 1) return;
    const dx = ytTouchStart.current.x - e.changedTouches[0].clientX;
    const dy = Math.abs(ytTouchStart.current.y - e.changedTouches[0].clientY);
    if (Math.abs(dx) > 40 && Math.abs(dx) > dy) {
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
    <section ref={trackRef} className="hl-pin-track" id="highlights">
      {/* Pinned 100dvh Viewport */}
      <div ref={stageRef} className="hl-pin-stage">
        {/* Background Atmosphere */}
        <div className="hl-atmosphere" aria-hidden="true">
          <div className="hl-micro-grid" />
          <div className="hl-haze-orb hl-haze-amber" />
          <div className="hl-haze-orb hl-haze-crimson" />

          <div className="hl-viewfinder-frame">
            <span className="hl-vf-corner hl-vf-tl" />
            <span className="hl-vf-corner hl-vf-tr" />
            <span className="hl-vf-corner hl-vf-bl" />
            <span className="hl-vf-corner hl-vf-br" />
          </div>

          <div className="hl-motes-layer">
            {DUST_MOTES.map((mote, idx) => (
              <span
                key={idx}
                className="hl-mote"
                style={{
                  left: mote.left,
                  top: mote.top,
                  width: mote.size,
                  height: mote.size,
                  animationDelay: mote.delay,
                  animationDuration: mote.dur,
                }}
              />
            ))}
          </div>

          <div className="hl-black-seam-top" />
        </div>

        {/* Main Content Container */}
        <div className="hl-main-container">
          {/* Staggered Frontage Header */}
          <header className="hl-header">
            <h2 className="hl-title-cluster" aria-label="HIGHLIGHTS">
              {TITLE_LETTERS.map((char, idx) => {
                const waveDir = idx % 2 === 0 ? -1 : 1;
                const tiltDeg = ((idx % 3) - 1) * 7;

                return (
                  <span
                    key={idx}
                    className="hl-char-box"
                    style={{
                      "--wave-dir": waveDir,
                      "--tilt-deg": `${tiltDeg}deg`,
                    }}
                    aria-hidden="true"
                  >
                    <span className="hl-char-shadow">{char}</span>
                    <span className="hl-char-echo">{char}</span>
                    <span className="hl-char-core">{char}</span>
                  </span>
                );
              })}
            </h2>
          </header>

          {/* Two-Column Media Showcase (YouTube First on Mobile, Side-by-Side on Laptop) */}
          <div className="hl-showcase-stage">
            <div className="hl-stage-backlight" aria-hidden="true" />

            <div className="hl-split-grid">
              {/* COLUMN A: DARK-OBSIDIAN INSTAGRAM PROFILE SHOWCASE */}
              <div className="hl-ig-card">
                {/* Profile Identity Header */}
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
                          <svg viewBox="0 0 32 32" width="22" height="22" fill="none">
                            <path
                              d="M6 6L13.5 26L16 18L18.5 26L26 6H21.5L16 20.5L10.5 6H6Z"
                              fill="url(#hlVidyutGrad)"
                            />
                            <defs>
                              <linearGradient id="hlVidyutGrad" x1="6" y1="6" x2="26" y2="26">
                                <stop stopColor="#FFFBEB" />
                                <stop offset="1" stopColor="#F59E0B" />
                              </linearGradient>
                            </defs>
                          </svg>
                        </div>
                      )}
                    </div>

                    <div className="hl-ig-meta">
                      <div className="hl-ig-handle-row">
                        <span className="hl-ig-handle">@{cleanHandle}</span>
                        <span className="hl-ig-badge">OFFICIAL</span>
                      </div>
                      <span className="hl-ig-stats-inline">
                        <strong>{instagram.followers || "8.2K"}</strong> followers •{" "}
                        <strong>{instagram.postsCount || "997"}</strong> posts
                      </span>
                    </div>
                  </a>

                  <a
                    href={instagram.profileUrl}
                    target="_blank"
                    rel="noopener noreferrer"
                    className="hl-ig-follow-pill"
                  >
                    FOLLOW ↗
                  </a>
                </div>

                {/* Bio Line (Hidden on compact phone strip to save vertical room) */}
                {instagram.bio && (
                  <p className="hl-ig-bio">{instagram.bio}</p>
                )}

                {/* Visual Reels & Posts Grid (3x2 on Laptop, 1x3 Strip on Phone) */}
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
                          <div className={`hl-ig-tile-art hl-art-${idx % 3}`}>
                            <span className="hl-ig-tile-index">0{idx + 1}</span>
                            <span className="hl-ig-tile-label">{post.label}</span>
                          </div>
                        )}

                        {post.isReel && (
                          <span className="hl-ig-reel-icon" aria-hidden="true">
                            ▶
                          </span>
                        )}
                      </a>
                    ))}
                  </div>
                )}

                {/* Footer Action Link */}
                <a
                  href={instagram.profileUrl}
                  target="_blank"
                  rel="noopener noreferrer"
                  className="hl-ig-card-bottom"
                >
                  <span>VIEW FULL FEED ON INSTAGRAM</span>
                  <svg
                    viewBox="0 0 24 24"
                    width="13"
                    height="13"
                    fill="none"
                    stroke="currentColor"
                    strokeWidth="2.2"
                  >
                    <line x1="7" y1="17" x2="17" y2="7" />
                    <polyline points="7 7 17 7 17 17" />
                  </svg>
                </a>
              </div>

              {/* COLUMN B: AUTOPLAYING YOUTUBE COVERFLOW DECK */}
              {youtube.length > 0 && (
                <div
                  className="hl-yt-col"
                  onTouchStart={onYtTouchStart}
                  onTouchEnd={onYtTouchEnd}
                >
                  <button
                    type="button"
                    className="hl-nav-btn hl-prev"
                    onClick={() => changeYt(-1)}
                    disabled={youtube.length <= 1}
                    aria-label="Previous Video"
                  >
                    <svg
                      viewBox="0 0 24 24"
                      width="20"
                      height="20"
                      fill="none"
                      stroke="currentColor"
                      strokeWidth="2.2"
                    >
                      <polyline points="15 18 9 12 15 6" />
                    </svg>
                  </button>

                  <div className="hl-yt-deck">
                    {youtube.map((video, idx) => {
                      const vidId = getYouTubeId(video.url);
                      const stateClass = getYtCardState(idx);
                      const isCenter = idx === activeYt;

                      return (
                        <div
                          key={video.id || idx}
                          className={`hl-yt-card ${stateClass}`}
                          onClick={() => {
                            if (!isCenter) setActiveYt(idx);
                          }}
                        >
                          <div className="hl-yt-facade">
                            {vidId ? (
                              <img
                                src={`https://i.ytimg.com/vi/${vidId}/maxresdefault.jpg`}
                                onError={(e) => {
                                  e.currentTarget.onerror = null;
                                  e.currentTarget.src = `https://i.ytimg.com/vi/${vidId}/hqdefault.jpg`;
                                }}
                                alt=""
                                loading="lazy"
                                draggable="false"
                              />
                            ) : (
                              <div className="hl-fallback">
                                Invalid YouTube URL
                              </div>
                            )}
                          </div>

                          {isCenter && hasMountedPlayer && vidId && (
                            <div className="hl-yt-live-wrap">
                              <iframe
                                ref={ytIframeRef}
                                key={`${vidId}-${ytMuted ? "muted" : "sound"}`}
                                className="hl-yt-iframe"
                                src={`https://www.youtube.com/embed/${vidId}?enablejsapi=1&autoplay=1&mute=${
                                  ytMuted ? 1 : 0
                                }&loop=1&playlist=${vidId}&playsinline=1&rel=0&modestbranding=1`}
                                title={`YouTube Highlight ${idx + 1}`}
                                allow="accelerometer; autoplay; clipboard-write; encrypted-media; gyroscope; picture-in-picture"
                                allowFullScreen
                              />
                              <button
                                type="button"
                                className="hl-sound-pill"
                                onClick={(e) => {
                                  e.stopPropagation();
                                  setYtMuted((m) => !m);
                                }}
                              >
                                {ytMuted ? "🔇 TAP FOR SOUND" : "🔊 SOUND ON"}
                              </button>
                            </div>
                          )}
                        </div>
                      );
                    })}
                  </div>

                  <button
                    type="button"
                    className="hl-nav-btn hl-next"
                    onClick={() => changeYt(1)}
                    disabled={youtube.length <= 1}
                    aria-label="Next Video"
                  >
                    <svg
                      viewBox="0 0 24 24"
                      width="20"
                      height="20"
                      fill="none"
                      stroke="currentColor"
                      strokeWidth="2.2"
                    >
                      <polyline points="9 18 15 12 9 6" />
                    </svg>
                  </button>
                </div>
              )}
            </div>
          </div>

          {/* Triple-Chevron Scroll Continuation Cue */}
          <div className="hl-triple-chevron" aria-hidden="true">
            <svg viewBox="0 0 24 12" width="22" height="11" fill="none" stroke="currentColor" strokeWidth="2.2">
              <polyline points="4 2 12 10 20 2" />
            </svg>
            <svg viewBox="0 0 24 12" width="22" height="11" fill="none" stroke="currentColor" strokeWidth="2.2">
              <polyline points="4 2 12 10 20 2" />
            </svg>
            <svg viewBox="0 0 24 12" width="22" height="11" fill="none" stroke="currentColor" strokeWidth="2.2">
              <polyline points="4 2 12 10 20 2" />
            </svg>
          </div>
        </div>
      </div>
    </section>
  );
}
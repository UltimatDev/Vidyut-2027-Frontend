import React, { useCallback, useEffect, useMemo, useRef, useState } from 'react';
import { Link } from 'react-router-dom';
import gsap from 'gsap';
import { ScrollTrigger } from 'gsap/ScrollTrigger';
import Lenis from 'lenis';
import './ThemeSection.css';
import themeData from './themeConfig.json';

gsap.registerPlugin(ScrollTrigger);

const SCATTER_PRESETS = [
  { x: -230, y: -150, z: -360, rot: -32, rotX: 22, rotY: -26 },
  { x: -120, y: 190, z: -360, rot: 26, rotX: -26, rotY: 20 },
  { x: 50, y: -215, z: -360, rot: -36, rotX: 30, rotY: 24 },
  { x: -45, y: 220, z: -360, rot: 38, rotX: -22, rotY: -30 },
  { x: 160, y: -175, z: -360, rot: -24, rotX: 28, rotY: 32 },
  { x: 245, y: 150, z: -360, rot: 31, rotX: -32, rotY: -22 },
];

const ThemeSection = () => {
  const prefix = themeData.prefix || 'BE THE';
  const word = themeData.word || 'CHANGE';
  const gameSrc = themeData.gameSrc || '/BE_THE_CHANGE_GAME_v2.html';
  const letters = useMemo(() => word.split(''), [word]);

  const sectionRef = useRef(null);
  const headerAnchorRef = useRef(null);
  const titleRigRef = useRef(null);
  const prefixRef = useRef(null);
  const wordRigRef = useRef(null);
  const letterSlotRefs = useRef([]);
  const thinCopyRefs = useRef([]);
  const heavyCopyRefs = useRef([]);
  const flashRef = useRef(null);
  const shockwaveRef = useRef(null);

  // Aperture & Game Refs
  const portalFrameRef = useRef(null);
  const portalInnerRef = useRef(null);
  const smogVeilRef = useRef(null);
  const playShieldRef = useRef(null);
  const playBtnRef = useRef(null);
  const iframeRef = useRef(null);

  // Prominent Bottom Scroll Guide Refs (mutated directly to prevent React re-renders)
  const scrollPromptRef = useRef(null);
  const scrollPctRef = useRef(null);
  const scrollFillRef = useRef(null);
  const scrollDockRef = useRef(null);

  // Runtime Refs
  const lenisRef = useRef(null);
  const isPlayingRef = useRef(false);
  const isInViewRef = useRef(false);
  const gameReadyRef = useRef(false);
  const pendingStartRef = useRef(false);
  const lastVeilSentRef = useRef(-1);
  const prevProgressRef = useRef(0);
  const lockInFiredRef = useRef(false);
  const hasSnappedRef = useRef(false);
  const pushedHistoryRef = useRef(false);

  const [shouldMountGame, setShouldMountGame] = useState(false);
  const [isPlaying, setIsPlaying] = useState(false);
  const [isIgnited, setIsIgnited] = useState(false);
  const [hasInteracted, setHasInteracted] = useState(false);
  const [isTouchDevice, setIsTouchDevice] = useState(false);
  const [hud, setHud] = useState({
    trash: 0,
    totalTrash: 12,
    trees: 0,
    totalTrees: 5,
    air: 50,
    phase: 'clean',
    score: 0,
  });
  const [gameWon, setGameWon] = useState(false);
  const [prefersReducedMotion, setPrefersReducedMotion] = useState(() =>
    typeof window !== 'undefined'
      ? window.matchMedia('(prefers-reduced-motion: reduce)').matches
      : false
  );

  const cleanRatio = gameWon
    ? 1
    : Math.min(
        1,
        (hud.totalTrash ? hud.trash / hud.totalTrash : 0) * 0.55 +
          (hud.totalTrees ? hud.trees / hud.totalTrees : 0) * 0.45
      );

  const postToGame = useCallback((payload) => {
    const win = iframeRef.current?.contentWindow;
    if (!win) return;
    win.postMessage(payload, '*');
  }, []);

  useEffect(() => {
    if (typeof window === 'undefined') return;
    setIsTouchDevice(window.matchMedia('(pointer: coarse)').matches);

    const mq = window.matchMedia('(prefers-reduced-motion: reduce)');
    const onChange = (e) => setPrefersReducedMotion(e.matches);
    mq.addEventListener('change', onChange);
    return () => mq.removeEventListener('change', onChange);
  }, []);

  // Lenis Smooth Scrolling synced to GSAP ScrollTrigger
  useEffect(() => {
    if (prefersReducedMotion || typeof window === 'undefined') return;

    if (window.__vidyutLenisInstance) {
      lenisRef.current = window.__vidyutLenisInstance;
      return;
    }

    const lenis = new Lenis({
      lerp: 0.085,
      smoothWheel: true,
      wheelMultiplier: 0.95,
    });

    window.__vidyutLenisInstance = lenis;
    lenisRef.current = lenis;
    lenis.on('scroll', ScrollTrigger.update);

    const rafTick = (time) => lenis.raf(time * 1000);
    gsap.ticker.add(rafTick);
    gsap.ticker.lagSmoothing(0);

    return () => {
      gsap.ticker.remove(rafTick);
      lenis.destroy();
      window.__vidyutLenisInstance = null;
      lenisRef.current = null;
    };
  }, [prefersReducedMotion]);

  // Enter Play Mode (preserves synchronous user gesture for WebAudio autoplay)
  const enterPlayMode = useCallback(() => {
    if (isPlayingRef.current) return;

    isPlayingRef.current = true;
    setIsPlaying(true);
    setHasInteracted(true);
    setGameWon(false);

    lenisRef.current?.stop();
    document.body.style.overflow = 'hidden';

    if (typeof window !== 'undefined' && !pushedHistoryRef.current) {
      try {
        window.history.pushState({ vidyutGameActive: true }, '');
        pushedHistoryRef.current = true;
      } catch {
        // Ignore restricted history contexts
      }
    }

    if (gameReadyRef.current) {
      postToGame({ type: 'start' });
    } else {
      pendingStartRef.current = true;
    }

    iframeRef.current?.focus();
    iframeRef.current?.contentWindow?.focus();
  }, [postToGame]);

  // Exit Play Mode (restarts Lenis, pauses game, returns focus to PLAY button)
  const exitPlayMode = useCallback(
    ({ fromPopState = false } = {}) => {
      if (!isPlayingRef.current) return;

      isPlayingRef.current = false;
      setIsPlaying(false);

      document.body.style.overflow = '';
      lenisRef.current?.start();
      postToGame({ type: 'pause' });
      iframeRef.current?.blur();

      if (!fromPopState && pushedHistoryRef.current) {
        pushedHistoryRef.current = false;
        try {
          window.history.back();
        } catch {
          // Ignore
        }
      } else if (fromPopState) {
        pushedHistoryRef.current = false;
      }

      requestAnimationFrame(() => {
        playBtnRef.current?.focus({ preventScroll: true });
      });
    },
    [postToGame]
  );

  // Two-Way Message Bridge + ESC + Android Back
  useEffect(() => {
    const handleMessage = (e) => {
      const data = e.data;
      if (!data || typeof data !== 'object') return;

      if (data.type === 'ready') {
        gameReadyRef.current = true;
        if (lastVeilSentRef.current >= 0) {
          postToGame({ type: 'veil', p: lastVeilSentRef.current });
        }
        if (pendingStartRef.current) {
          pendingStartRef.current = false;
          postToGame({ type: 'start' });
        } else if (!isInViewRef.current) {
          postToGame({ type: 'pause' });
        }
      } else if (data.type === 'progress') {
        setHud({
          trash: data.trash ?? 0,
          totalTrash: data.totalTrash ?? 12,
          trees: data.trees ?? 0,
          totalTrees: data.totalTrees ?? 5,
          air: data.air ?? 50,
          phase: data.phase ?? 'clean',
          score: data.score ?? 0,
        });
      } else if (data.type === 'complete') {
        setGameWon(true);
      } else if (data.type === 'exit') {
        exitPlayMode();
      }
    };

    const handleKeyDown = (e) => {
      if (e.key === 'Escape' && isPlayingRef.current) {
        exitPlayMode();
      }
    };

    const handlePopState = () => {
      if (isPlayingRef.current) {
        exitPlayMode({ fromPopState: true });
      }
    };

    window.addEventListener('message', handleMessage);
    window.addEventListener('keydown', handleKeyDown);
    window.addEventListener('popstate', handlePopState);

    return () => {
      window.removeEventListener('message', handleMessage);
      window.removeEventListener('keydown', handleKeyDown);
      window.removeEventListener('popstate', handlePopState);
    };
  }, [exitPlayMode, postToGame]);

  useEffect(() => {
    return () => {
      document.body.style.overflow = '';
      lenisRef.current?.start();
    };
  }, []);

  // One-Shot Timed Lock-In Impact: Scale punch + Radial flash + Expanding Shockwave Ring
  const triggerLockInImpact = useCallback(() => {
    if (!wordRigRef.current || !flashRef.current) return;

    const impactTl = gsap.timeline();
    impactTl
      .to(wordRigRef.current, { scale: 1.045, duration: 0.15, ease: 'power2.out' }, 0)
      .to(wordRigRef.current, { scale: 1, duration: 0.35, ease: 'power2.inOut' }, 0.15)
      .fromTo(
        flashRef.current,
        { opacity: 0 },
        { opacity: 0.9, duration: 0.12, ease: 'power2.out' },
        0
      )
      .to(flashRef.current, { opacity: 0, duration: 0.42, ease: 'power2.inOut' }, 0.12);

    if (shockwaveRef.current) {
      impactTl.fromTo(
        shockwaveRef.current,
        { scale: 0.25, opacity: 0.9 },
        { scale: 2.3, opacity: 0, duration: 0.65, ease: 'power2.out' },
        0
      );
    }
  }, []);

  // Unified GSAP ScrollTrigger Choreography
  useEffect(() => {
    const section = sectionRef.current;
    if (!section) return;

    if (prefersReducedMotion) {
      setShouldMountGame(true);
      setIsIgnited(true);
      isInViewRef.current = true;
      lastVeilSentRef.current = 1;
      postToGame({ type: 'veil', p: 1 });
      return;
    }

    const ctx = gsap.context(() => {
      const slots = letterSlotRefs.current.filter(Boolean);
      const thins = thinCopyRefs.current.filter(Boolean);
      const heavies = heavyCopyRefs.current.filter(Boolean);

      const scatterScale = Math.min(1, window.innerWidth / 960);
      const wideSpreadStep = Math.round(22 * scatterScale);

      // Measure exact vertical travel from screen center up to the header anchor above the game frame
      const getHeaderLiftY = () => {
        if (!headerAnchorRef.current || !sectionRef.current) return -220;
        const secRect = sectionRef.current.getBoundingClientRect();
        const anchorRect = headerAnchorRef.current.getBoundingClientRect();
        const anchorCenter = anchorRect.top - secRect.top + anchorRect.height / 2;
        return anchorCenter - secRect.height / 2;
      };

      const getHeaderScale = () => {
        if (window.innerWidth <= 480) return 0.56;
        if (window.innerWidth <= 768) return 0.5;
        return 0.36;
      };

      // Lazy-mount iframe ~1 screen ahead
      ScrollTrigger.create({
        trigger: section,
        start: 'top 200%',
        once: true,
        onEnter: () => setShouldMountGame(true),
      });

      // Visibility pause/resume for game loop
      ScrollTrigger.create({
        trigger: section,
        start: 'top bottom',
        end: 'bottom top',
        onEnter: () => {
          isInViewRef.current = true;
          if (!isPlayingRef.current) postToGame({ type: 'resume' });
        },
        onEnterBack: () => {
          isInViewRef.current = true;
          if (!isPlayingRef.current) postToGame({ type: 'resume' });
        },
        onLeave: () => {
          isInViewRef.current = false;
          postToGame({ type: 'pause' });
        },
        onLeaveBack: () => {
          isInViewRef.current = false;
          postToGame({ type: 'pause' });
        },
      });

      // Initial States
      gsap.set(prefixRef.current, { opacity: 0, y: 14 });
      gsap.set(titleRigRef.current, { y: 0, scale: 1 });
      gsap.set(wordRigRef.current, { scale: 1 });
      gsap.set(flashRef.current, { opacity: 0 });
      gsap.set(shockwaveRef.current, { opacity: 0, scale: 0.25 });

      gsap.set(portalFrameRef.current, {
        clipPath: 'inset(46% 42% 46% 42% round 22px)',
        opacity: 0,
      });
      gsap.set(portalInnerRef.current, { scale: 1.07 });
      gsap.set(smogVeilRef.current, { opacity: 0.92 });
      gsap.set(playShieldRef.current, { opacity: 0, pointerEvents: 'none' });

      slots.forEach((slot, i) => {
        const preset = SCATTER_PRESETS[i % SCATTER_PRESETS.length];
        const wideSpreadX = (i - (slots.length - 1) / 2) * wideSpreadStep;
        gsap.set(slot, {
          x: preset.x * scatterScale + wideSpreadX,
          y: preset.y * scatterScale,
          z: preset.z * scatterScale,
          rotation: preset.rot,
          rotationX: preset.rotX,
          rotationY: preset.rotY,
          opacity: 0.24,
        });
      });

      gsap.set(thins, { opacity: 1 });
      gsap.set(heavies, { opacity: 0 });

      // Smooth prefix fade-in as section enters from Hero
      gsap.to(prefixRef.current, {
        opacity: 1,
        y: 0,
        ease: 'power2.out',
        scrollTrigger: {
          trigger: section,
          start: 'top 80%',
          end: 'top 10%',
          scrub: 0.7,
        },
      });

      // Pinned Timeline (400vh laptop / 300vh phone, scrub: 1)
      const tl = gsap.timeline({
        scrollTrigger: {
          trigger: section,
          start: 'top top',
          end: () => (window.innerWidth <= 768 ? '+=300%' : '+=400%'),
          pin: true,
          scrub: 1,
          anticipatePin: 1,
          invalidateOnRefresh: true,
          onToggle: (self) => {
            section.classList.toggle('is-pinned', self.isActive);
          },
          onUpdate: (self) => {
            const p = self.progress;
            const prev = prevProgressRef.current;

            // 1. One-shot lock-in impact + permanent background ignition at 38%
            if (prev < 0.38 && p >= 0.38 && !lockInFiredRef.current) {
              lockInFiredRef.current = true;
              setIsIgnited(true);
              triggerLockInImpact();
            } else if (p < 0.33) {
              if (lockInFiredRef.current) {
                lockInFiredRef.current = false;
                setIsIgnited(false);
              }
            }

            // 2. Ease-to-open snap when scrolling downward past 68%
            if (
              self.direction === 1 &&
              prev < 0.68 &&
              p >= 0.68 &&
              p < 0.86 &&
              !hasSnappedRef.current &&
              !isPlayingRef.current &&
              lenisRef.current
            ) {
              hasSnappedRef.current = true;
              const targetY = self.start + (self.end - self.start) * 0.88;
              lenisRef.current.scrollTo(targetY, { duration: 0.72 });
            } else if (p < 0.52) {
              hasSnappedRef.current = false;
            }

            // 3. Prominent Bottom Scroll Indicator & Game Smog Sync (reaches 100% at p = 0.74)
            const revealNorm = Math.max(0, Math.min(1, p / 0.74));
            const pct = Math.round(revealNorm * 100);

            if (scrollFillRef.current) {
              scrollFillRef.current.style.transform = `scaleX(${revealNorm.toFixed(3)})`;
            }
            if (scrollPctRef.current) {
              scrollPctRef.current.textContent = `${pct}%`;
            }
            if (scrollPromptRef.current) {
              if (p < 0.38) {
                scrollPromptRef.current.textContent = 'SCROLL TO IGNITE';
              } else if (p < 0.72) {
                scrollPromptRef.current.textContent = 'KEEP SCROLLING TO REVEAL';
              } else {
                scrollPromptRef.current.textContent = 'READY TO PLAY · SCROLL FOR MORE';
              }
            }
            if (scrollDockRef.current) {
              scrollDockRef.current.classList.toggle('is-ready', p >= 0.72);
            }

            const quantizedVeil = Math.round(revealNorm * 50) / 50;
            if (quantizedVeil !== lastVeilSentRef.current) {
              lastVeilSentRef.current = quantizedVeil;
              postToGame({ type: 'veil', p: quantizedVeil });
            }

            prevProgressRef.current = p;
          },
        },
      });

      // Phase 1 (0.00 -> 0.38): Letters converge & crossfade thin-grey -> heavy-orange
      const count = slots.length;
      const letterDur = 0.17;
      const staggerStep = count > 1 ? (0.38 - letterDur) / (count - 1) : 0;

      slots.forEach((slot, i) => {
        const startAt = i * staggerStep;

        tl.to(
          slot,
          {
            x: 0,
            y: 0,
            z: 0,
            rotation: 0,
            rotationX: 0,
            rotationY: 0,
            opacity: 1,
            duration: letterDur,
            ease: 'power3.out',
          },
          startAt
        );

        tl.to(thins[i], { opacity: 0, duration: letterDur * 0.7, ease: 'power2.inOut' }, startAt + letterDur * 0.25);
        tl.to(heavies[i], { opacity: 1, duration: letterDur * 0.7, ease: 'power2.inOut' }, startAt + letterDur * 0.25);
      });

      // Phase 2 (0.40 -> 0.74): Title glides to exact header anchor, Aperture opens, Smog clears & PLAY hits 100%
      tl.to(
        titleRigRef.current,
        {
          y: getHeaderLiftY,
          scale: getHeaderScale,
          duration: 0.3,
          ease: 'power3.inOut',
        },
        0.41
      )
        .to(
          portalFrameRef.current,
          {
            opacity: 1,
            clipPath: 'inset(0% 0% 0% 0% round 10px)',
            duration: 0.32,
            ease: 'power3.inOut',
          },
          0.41
        )
        .to(
          portalInnerRef.current,
          {
            scale: 1,
            duration: 0.32,
            ease: 'power3.out',
          },
          0.41
        )
        .to(
          smogVeilRef.current,
          {
            opacity: 0,
            duration: 0.3,
            ease: 'power2.out',
          },
          0.44
        )
        .to(
          playShieldRef.current,
          {
            opacity: 1,
            pointerEvents: 'auto',
            duration: 0.14,
            ease: 'power2.out',
          },
          0.59
        );

      // Phase 3 (0.74 -> 1.00): Hold crisp, fully opaque, and playable
      tl.to({}, { duration: 0.26 }, 0.74);
    }, section);

    return () => {
      section.classList.remove('is-pinned');
      ctx.revert();
    };
  }, [letters, prefersReducedMotion, postToGame, triggerLockInImpact]);

  const handleIframeLoad = () => {
    gameReadyRef.current = true;
    if (lastVeilSentRef.current >= 0) {
      postToGame({ type: 'veil', p: lastVeilSentRef.current });
    }
    if (pendingStartRef.current) {
      pendingStartRef.current = false;
      postToGame({ type: 'start' });
    } else if (!isInViewRef.current) {
      postToGame({ type: 'pause' });
    }
  };

  return (
    <div className="btcg-seamless-bridge">
      <section
        ref={sectionRef}
        className={`btcg-section ${isIgnited ? 'is-ignited' : ''} ${
          isPlaying ? 'is-playing' : ''
        } ${gameWon ? 'is-complete' : ''} ${prefersReducedMotion ? 'is-reduced-motion' : ''}`}
        aria-label={`${prefix} ${word} Interactive Game`}
      >
        {/* Background State Layers (Strictly Opacity-Crossfaded: Cold Ash -> Volcanic Ember -> Eco Green) */}
        <div className="btcg-bg-layer btcg-bg-cold" aria-hidden="true" />
        <div
          className="btcg-bg-layer btcg-bg-ignited"
          style={{ opacity: isIgnited ? (1 - cleanRatio * 0.85).toFixed(3) : 0 }}
          aria-hidden="true"
        />
        <div
          className="btcg-bg-layer btcg-bg-eco"
          style={{ opacity: isIgnited ? (cleanRatio * 0.95).toFixed(3) : 0 }}
          aria-hidden="true"
        />

        {/* One-Shot Lock-In Shockwave Ring + Radial Flash */}
        <div ref={shockwaveRef} className="btcg-shockwave-ring" aria-hidden="true" />
        <div ref={flashRef} className="btcg-flash-overlay" aria-hidden="true" />

        {/* Live Game HUD Bar (Visible once playing or after interacting) */}
        <div
          className={`btcg-live-hud ${isPlaying || hasInteracted ? 'is-visible' : ''}`}
          aria-live="polite"
        >
          <span className="btcg-live-brand">BE THE CHANGE</span>
          <span className="btcg-live-sep" aria-hidden="true">·</span>
          <span className={`btcg-live-stat ${hud.trash >= hud.totalTrash ? 'is-done' : ''}`}>
            TRASH {hud.trash}/{hud.totalTrash}
          </span>
          <span className="btcg-live-sep" aria-hidden="true">·</span>
          <span className={`btcg-live-stat ${hud.trees >= hud.totalTrees ? 'is-done' : ''}`}>
            TREES {hud.trees}/{hud.totalTrees}
          </span>
          {hud.phase === 'source' && !gameWon && (
            <>
              <span className="btcg-live-sep" aria-hidden="true">·</span>
              <span className="btcg-live-alert">FIX THE FACTORY</span>
            </>
          )}
        </div>

        {/* Balanced Responsive Layout Stack (Respects Navbar Top + Scroll Bar Bottom) */}
        <div className="btcg-stage-layout">
          {/* Measured Anchor Slot Where "BE THE CHANGE" Docks Right Above the Game */}
          <div ref={headerAnchorRef} className="btcg-header-anchor" aria-hidden="true" />

          {/* Exact 480:272 Game Aperture (Edge-to-Edge Pixel Art, Zero Letterboxing) */}
          <div className="btcg-portal-slot">
            <div ref={portalFrameRef} className="btcg-portal-frame">
              <span className="btcg-corner tl" aria-hidden="true" />
              <span className="btcg-corner tr" aria-hidden="true" />
              <span className="btcg-corner bl" aria-hidden="true" />
              <span className="btcg-corner br" aria-hidden="true" />

              <div ref={portalInnerRef} className="btcg-portal-inner">
                {shouldMountGame && (
                  <iframe
                    ref={iframeRef}
                    src={gameSrc}
                    title="Be The Change — VIDYUT 2027 Game"
                    className="btcg-game-iframe"
                    allow="autoplay; fullscreen"
                    tabIndex={isPlaying ? 0 : -1}
                    onLoad={handleIframeLoad}
                  />
                )}
              </div>

              {/* Flat Dark Gradient + Noise Smog Veil (No Backdrop Blur) */}
              <div ref={smogVeilRef} className="btcg-smog-veil" aria-hidden="true" />

              {/* Scroll-Safe Play Overlay */}
              {!isPlaying && (
                <div ref={playShieldRef} className="btcg-play-shield">
                  <button
                    ref={playBtnRef}
                    type="button"
                    className="btcg-play-pill"
                    onClick={enterPlayMode}
                  >
                    <span className="btcg-play-icon" aria-hidden="true">▶</span>
                    <span>{hasInteracted ? 'RESUME' : themeData.playCta || 'PLAY'}</span>
                  </button>
                  <span className="btcg-play-hint">
                    {isTouchDevice ? themeData.mobileHint : themeData.desktopHint}
                  </span>
                </div>
              )}

              {/* Active Play Mode Exit Pill */}
              {isPlaying && (
                <button
                  type="button"
                  className="btcg-exit-pill"
                  onClick={() => exitPlayMode()}
                  aria-label="Exit game and return to page"
                >
                  <span>{themeData.exitLabel || 'EXIT'}</span>
                  <span aria-hidden="true">✕</span>
                </button>
              )}
            </div>
          </div>
        </div>

        {/* Prominent Centered Bottom Scroll Guide & Progress Bar */}
        <div ref={scrollDockRef} className="btcg-scroll-dock" aria-hidden="true">
          <div className="btcg-scroll-top">
            <span className="btcg-scroll-chevron">↓</span>
            <span ref={scrollPromptRef} className="btcg-scroll-prompt">
              SCROLL TO IGNITE
            </span>
            <span ref={scrollPctRef} className="btcg-scroll-pct">
              0%
            </span>
          </div>
          <div className="btcg-scroll-track">
            <span ref={scrollFillRef} className="btcg-scroll-fill" />
          </div>
        </div>

        {/* Win Celebration Bar: Glowing REGISTER + Dates */}
        {gameWon && (
          <div className="btcg-win-bar" role="status">
            <span className="btcg-win-text">
              {themeData.winMessage || 'SEE YOU AT VIDYUT 22–24 JAN'}
            </span>
            <Link
              to={themeData.registerLink || '/register'}
              className="btcg-register-glow-btn"
              onClick={() => {
                if (isPlayingRef.current) exitPlayMode();
              }}
            >
              <span>{themeData.registerLabel || 'REGISTER'}</span>
              <span aria-hidden="true">→</span>
            </Link>
          </div>
        )}

        {/* Stacked Static-Weight "BE THE CHANGE" (Starts Dead-Center, Docks Into Header Anchor) */}
        <div ref={titleRigRef} className="btcg-title-rig">
          <p ref={prefixRef} className="btcg-prefix">
            {prefix}
          </p>

          <div ref={wordRigRef} className="btcg-word-rig">
            <h2 className="btcg-change-word" aria-label={word}>
              {letters.map((char, idx) => (
                <span
                  key={`${char}-${idx}`}
                  ref={(el) => (letterSlotRefs.current[idx] = el)}
                  className="btcg-letter-slot"
                  aria-hidden="true"
                >
                  <span
                    ref={(el) => (thinCopyRefs.current[idx] = el)}
                    className="btcg-letter-copy btcg-copy-thin"
                  >
                    {char}
                  </span>
                  <span
                    ref={(el) => (heavyCopyRefs.current[idx] = el)}
                    className="btcg-letter-copy btcg-copy-heavy"
                  >
                    {char}
                  </span>
                </span>
              ))}
            </h2>
          </div>
        </div>
      </section>
    </div>
  );
};

export default ThemeSection;
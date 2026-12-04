import React, { useEffect, useRef, useState } from "react";
import gsap from "gsap";
import { ScrollTrigger } from "gsap/ScrollTrigger";
import { DEFAULT_REVEL_LINEUP } from "./revelLineupConfig";

gsap.registerPlugin(ScrollTrigger);
ScrollTrigger.config({ ignoreMobileResize: true });

// ============================================================================
// LAYOUT & CORNER TV CONFIG
// ============================================================================
export const CORNER_TV_CONFIG = {
  desktopWidth: "clamp(270px, 28vw, 400px)", // bigger corner TV on desktop
  mobileWidth: "min(68vw, 240px)",
  aspectRatio: "4 / 3",
  holeLeft: 10.5,
  holeTop: 23.5,
  holeWidth: 54.5,
  holeHeight: 45.0,
  holeRadius: 16,
  tiltY: 8,
  tiltX: 2,
};

export const LINEUP_CARD_DIMENSIONS = {
  panelWidth: "min(58vw, 740px)",
  stageHeight: "clamp(310px, 46vh, 430px)",
  cardWidth: "clamp(195px, 17.5vw, 250px)",
  mobileCardWidth: "152px",
  mobileStageHeight: "204px",
  cardSpreadPercent: 72,
  cardDeckScale: 1,
};

const DAY_ACCENTS = [
  { main: "#22d3ee", edgeA: "#ec4899", edgeB: "#fde047", glow: "rgba(34, 211, 238, 0.28)" },
  { main: "#f59e0b", edgeA: "#a855f7", edgeB: "#22d3ee", glow: "rgba(245, 158, 11, 0.30)" },
  { main: "#ec4899", edgeA: "#38bdf8", edgeB: "#facc15", glow: "rgba(236, 72, 153, 0.30)" },
];
// ============================================================================

const STACK_PATTERN = ["o", "o", "f", "o", "o", "o", "f", "o", "o", "o", "o"];
const STACK_ROWS = STACK_PATTERN.map((style, i, arr) => {
  const t = i / (arr.length - 1);
  return {
    style,
    height: Math.max(2.4, 8.2 - i * 0.45),
    opacity: 0.08 + (1 - t) * 0.04,
    dir: i % 2 === 0 ? 1 : -1,
    duration: 48 + (i % 4) * 12,
    parallaxShift: (i % 2 === 0 ? 1 : -1) * (18 + (i % 3) * 10),
  };
});

function PerformerSilhouette({ index }) {
  return (
    <svg
      viewBox="0 0 240 280"
      fill="none"
      aria-hidden="true"
      style={{
        width: "82%",
        height: "72%",
        position: "absolute",
        bottom: 0,
        right: "3%",
        opacity: 0.36,
        pointerEvents: "none",
      }}
    >
      <defs>
        <linearGradient id={`silGrad-${index}`} x1="0" y1="0" x2="0" y2="1">
          <stop offset="0%" stopColor="#2e1065" />
          <stop offset="100%" stopColor="#090414" />
        </linearGradient>
      </defs>
      {index === 0 ? (
        <path
          d="M128 36c13 0 23 10 23 23s-10 23-23 23-23-10-23-23 10-23 23-23zm-46 56l42-6 48-24 14 17-42 32 10 54 34 68-22 10-32-56-24 58-23-9 25-72-12-40-36 14-10-20 28-26z"
          fill={`url(#silGrad-${index})`}
        />
      ) : index === 1 ? (
        <path
          d="M132 34c14 0 24 11 24 24s-10 24-24 24-24-11-24-24 10-24 24-24zm-28 58h56l24 44-16 12-16-26v158H96V122l-24 30-16-14 48-46zm-26 34h6v154h-6V126z"
          fill={`url(#silGrad-${index})`}
        />
      ) : (
        <path
          d="M124 38c14 0 24 10 24 24s-10 24-24 24-24-10-24-24 10-24 24-24zM66 56l44 36h32l40-44 16 14-42 54v164H96V116L50 70l16-14z"
          fill={`url(#silGrad-${index})`}
        />
      )}
    </svg>
  );
}

export default function RevelCRTStage({
  droneSrc = "/drone_8s_web.mp4",
  preloadedDroneUrl = null,
  loopSrc = "/loop_video.mp4",
  tvFrameSrc = null,
  revelBgSrc = null,
  lineup = DEFAULT_REVEL_LINEUP,
  focusX = 50,
  focusY = 50,
}) {
  const sectionRef = useRef(null);
  const droneLayerRef = useRef(null);
  const droneVideoRef = useRef(null);
  const loopVideoRef = useRef(null);
  const cornerTvRef = useRef(null);
  const tvPowerFlashRef = useRef(null);
  const stageCardsRef = useRef(null);
  const pixelBgLayerRef = useRef(null);
  const pixelCanvasRef = useRef(null);
  const ditherWipeRef = useRef(null);
  const stackLayerRef = useRef(null);
  const stackTrackRefs = useRef([]);
  const scrollCueRef = useRef(null);

  const multiplyLayerRef = useRef(null);
  const lettersContainerRef = useRef(null);
  const glowLayerRef = useRef(null);
  const glowContainerRef = useRef(null);
  const charRefs = useRef([]);
  const glowCharRefs = useRef([]);

  const [isMobileViewport, setIsMobileViewport] = useState(() =>
    typeof window !== "undefined" ? window.innerWidth <= 768 : false
  );
  const [activeDayIdx, setActiveDayIdx] = useState(0);
  const [pulseKey, setPulseKey] = useState(0);
  const [cueLabel, setCueLabel] = useState("SCROLL");
  const [shouldLoadMedia, setShouldLoadMedia] = useState(Boolean(preloadedDroneUrl));
  const [droneVideoUrl, setDroneVideoUrl] = useState(preloadedDroneUrl || null);
  const [isDroneReady, setIsDroneReady] = useState(false);

  const accent = DAY_ACCENTS[activeDayIdx % DAY_ACCENTS.length];
  const currentItem = lineup[activeDayIdx] || lineup[0];

  useEffect(() => {
    const onResize = () => setIsMobileViewport(window.innerWidth <= 768);
    onResize();
    window.addEventListener("resize", onResize, { passive: true });
    return () => window.removeEventListener("resize", onResize);
  }, []);

  const selectDay = (nextIdx) => {
    const normalized = (nextIdx + lineup.length) % lineup.length;
    setActiveDayIdx(normalized);
    setPulseKey((k) => k + 1);
  };

  useEffect(() => {
    stackTrackRefs.current.forEach((track, i) => {
      if (!track) return;
      const shift = activeDayIdx * STACK_ROWS[i].parallaxShift;
      gsap.to(track, {
        x: shift,
        duration: 0.45,
        ease: "power2.out",
      });
    });
  }, [activeDayIdx]);

  // Pixelate supplied REVEL side-shot image into a stepped background canvas
  useEffect(() => {
    const canvas = pixelCanvasRef.current;
    if (!canvas || !revelBgSrc) return;

    const ctx = canvas.getContext("2d");
    if (!ctx) return;

    let cancelled = false;
    const img = new Image();
    img.crossOrigin = "anonymous";
    img.src = revelBgSrc;

    img.onload = () => {
      if (cancelled) return;
      const pixelW = isMobileViewport ? 110 : 210;
      const aspect = img.naturalHeight / (img.naturalWidth || 1);
      const pixelH = Math.max(60, Math.round(pixelW * aspect));

      canvas.width = pixelW;
      canvas.height = pixelH;
      ctx.imageSmoothingEnabled = false;
      ctx.clearRect(0, 0, pixelW, pixelH);
      ctx.drawImage(img, 0, 0, pixelW, pixelH);
    };

    return () => {
      cancelled = true;
    };
  }, [revelBgSrc, isMobileViewport]);

  // Lazy load media before entering viewport
  useEffect(() => {
    if (preloadedDroneUrl && !isMobileViewport) {
      setDroneVideoUrl(preloadedDroneUrl);
      setShouldLoadMedia(true);
      return;
    }

    const section = sectionRef.current;
    if (!section || shouldLoadMedia) return;

    if (!("IntersectionObserver" in window)) {
      setShouldLoadMedia(true);
      return;
    }

    const observer = new IntersectionObserver(
      (entries) => {
        if (entries.some((entry) => entry.isIntersecting)) {
          setShouldLoadMedia(true);
          observer.disconnect();
        }
      },
      { rootMargin: "1800px 0px" }
    );

    observer.observe(section);
    return () => observer.disconnect();
  }, [preloadedDroneUrl, isMobileViewport, shouldLoadMedia]);

  // Buffer desktop drone video into Blob URL, falling back to direct URL if fetch fails
  useEffect(() => {
    if (isMobileViewport || preloadedDroneUrl || !shouldLoadMedia || !droneSrc) return;

    let active = true;
    let createdUrl = null;
    const controller = new AbortController();

    fetch(droneSrc, { signal: controller.signal })
      .then((res) => {
        if (!res.ok) throw new Error(`HTTP ${res.status}`);
        return res.blob();
      })
      .then((blob) => {
        if (!active) return;
        createdUrl = URL.createObjectURL(blob);
        setDroneVideoUrl((prev) => {
          if (prev && prev.startsWith("blob:")) URL.revokeObjectURL(prev);
          return createdUrl;
        });
      })
      .catch((err) => {
        if (!active || err.name === "AbortError") return;
        setDroneVideoUrl(droneSrc);
      });

    return () => {
      active = false;
      controller.abort();
      if (createdUrl) URL.revokeObjectURL(createdUrl);
    };
  }, [isMobileViewport, preloadedDroneUrl, shouldLoadMedia, droneSrc]);

  // ScrollTrigger timeline: Drone transitions out FIRST -> checkered dither wipe -> TV + Cards appear together
  useEffect(() => {
    const section = sectionRef.current;
    const droneLayer = droneLayerRef.current;
    const droneVideo = droneVideoRef.current;
    const loopVideo = loopVideoRef.current;
    const cornerTv = cornerTvRef.current;
    const powerFlash = tvPowerFlashRef.current;
    const stageCards = stageCardsRef.current;
    const pixelBg = pixelBgLayerRef.current;
    const ditherWipe = ditherWipeRef.current;
    const stackLayer = stackLayerRef.current;
    const stackTracks = stackTrackRefs.current;
    const scrollCue = scrollCueRef.current;
    const multiplyLayer = multiplyLayerRef.current;
    const lettersContainer = lettersContainerRef.current;
    const glowLayer = glowLayerRef.current;
    const glowContainer = glowContainerRef.current;
    const chars = charRefs.current;
    const glowChars = glowCharRefs.current;

    if (!section || !loopVideo || !cornerTv || !stageCards || !pixelBg || !stackLayer) {
      return;
    }

    const canScrubDrone = Boolean(!isMobileViewport && isDroneReady && droneVideo && droneVideoUrl);
    const seekThreshold = 0.012;
    let isSeeking = false;
    let targetTime = 0;
    let rafId = null;
    let isInView = false;
    let lineupActive = false;
    let activeScrollTrigger = null;

    const hideLineupAndTvImmediately = () => {
      lineupActive = false;
      gsap.set([cornerTv, stageCards], { autoAlpha: 0 });
      if (!loopVideo.paused) loopVideo.pause();
    };

    const syncFrame = () => {
      if (!isInView || !canScrubDrone || !droneVideo) {
        rafId = null;
        return;
      }
      if (
        !isSeeking &&
        !droneVideo.seeking &&
        Math.abs(droneVideo.currentTime - targetTime) > seekThreshold
      ) {
        isSeeking = true;
        droneVideo.currentTime = targetTime;
      }
      rafId = requestAnimationFrame(syncFrame);
    };

    const onSeeked = () => {
      isSeeking = false;
    };

    if (droneVideo) droneVideo.addEventListener("seeked", onSeeked);

    const visibilityObserver = new IntersectionObserver(
      (entries) => {
        isInView = entries.some((entry) => entry.isIntersecting);
        if (isInView) {
          if (canScrubDrone && !rafId) rafId = requestAnimationFrame(syncFrame);
          if (lineupActive && loopVideo.paused) {
            loopVideo.play().catch(() => {});
          }
        } else {
          if (!loopVideo.paused) loopVideo.pause();
          gsap.set([cornerTv, stageCards], { autoAlpha: 0 });
        }
      },
      { threshold: 0 }
    );
    visibilityObserver.observe(section);

    const scrollToCardsStage = () => {
      if (activeScrollTrigger) {
        const { start, end } = activeScrollTrigger;
        const targetProgress = isMobileViewport ? 0.25 : canScrubDrone ? 0.68 : 0.5;
        window.scrollTo({ top: start + (end - start) * targetProgress, behavior: "smooth" });
      } else if (stageCards) {
        stageCards.scrollIntoView({ behavior: "smooth", block: "center" });
      }
    };

    window.scrollToRevelCards = scrollToCardsStage;
    window.addEventListener("revel:jump-to-cards", scrollToCardsStage);

    const handleHashJump = () => {
      if (window.location.hash === "#revel-cards" || window.location.hash === "#revel") {
        scrollToCardsStage();
      }
    };
    window.addEventListener("hashchange", handleHashJump);

    // Sync TV + loop video strictly with lineup state (only after drone transitions out)
    const setLineupAndTvState = (active, { flash = false } = {}) => {
      if (active) {
        if (!lineupActive) {
          lineupActive = true;
          loopVideo.currentTime = 0;
          loopVideo.play().catch(() => {});
          gsap.set(loopVideo, { opacity: 1 });
          if (flash && powerFlash) {
            gsap.fromTo(
              powerFlash,
              { opacity: 0.85, scaleY: 0.15 },
              { opacity: 0, scaleY: 1, duration: 0.3, ease: "power2.out" }
            );
          }
        } else if (loopVideo.paused) {
          loopVideo.play().catch(() => {});
        }
      } else if (lineupActive) {
        lineupActive = false;
        gsap.set(loopVideo, { opacity: 0 });
        if (!loopVideo.paused) loopVideo.pause();
      }
    };

    const mm = gsap.matchMedia();

    mm.add(
      {
        isDesktop: "(min-width: 769px)",
        isMobile: "(max-width: 768px)",
      },
      (context) => {
        const { isMobile } = context.conditions;

        // Mobile path: no drone sequence, scrolls straight into REVEL lineup + TV
        if (isMobile) {
          if (droneLayer) gsap.set(droneLayer, { autoAlpha: 0 });
          if (multiplyLayer) gsap.set(multiplyLayer, { autoAlpha: 0 });
          if (glowLayer) gsap.set(glowLayer, { autoAlpha: 0 });
          if (scrollCue) gsap.set(scrollCue, { autoAlpha: 0 });
          if (ditherWipe) gsap.set(ditherWipe, { autoAlpha: 0 });

          gsap.set(pixelBg, { autoAlpha: 1, scale: 1 });
          gsap.set(stackLayer, { autoAlpha: 1, y: 0 });
          gsap.set([cornerTv, stageCards], { autoAlpha: 0, y: 12 });
          gsap.set(loopVideo, { opacity: 0 });

          const tl = gsap.timeline({
            scrollTrigger: {
              trigger: section,
              start: "top 75%",
              end: "+=110%",
              scrub: 0.5,
              invalidateOnRefresh: true,
              onEnter: () => {
                setLineupAndTvState(true, { flash: false });
              },
              onEnterBack: () => {
                setLineupAndTvState(true, { flash: false });
              },
              onLeave: () => {
                hideLineupAndTvImmediately();
              },
              onLeaveBack: () => {
                hideLineupAndTvImmediately();
                setLineupAndTvState(false);
              },
              onUpdate: (self) => {
                if (self.isActive) {
                  setLineupAndTvState(true, { flash: false });
                }
              },
            },
          });

          activeScrollTrigger = tl.scrollTrigger;

          tl.to([cornerTv, stageCards], { autoAlpha: 1, y: 0, duration: 0.35, ease: "power2.out" }, 0)
            .to({}, { duration: 0.65 });

          return () => {
            activeScrollTrigger = null;
          };
        }

        // Desktop path: Fly-through -> Drone scrub -> Drone exits BEFORE dither wipe -> TV + Cards appear together
        const playhead = { time: 0 };
        const duration = (canScrubDrone && droneVideo?.duration) || 8;
        const lineupThreshold = canScrubDrone ? 0.58 : 0.36;

        hideLineupAndTvImmediately();
        gsap.set(cornerTv, { autoAlpha: 0, y: 20, scale: 0.96 });
        gsap.set(stageCards, { autoAlpha: 0, y: 24 });
        gsap.set(pixelBg, { autoAlpha: 0, scale: 1.03 });
        gsap.set(stackLayer, { autoAlpha: 0, y: 0 });
        gsap.set(loopVideo, { opacity: 0 });
        if (ditherWipe) gsap.set(ditherWipe, { autoAlpha: 0 });
        if (droneLayer) gsap.set(droneLayer, { autoAlpha: canScrubDrone ? 1 : 0 });
        if (scrollCue) gsap.set(scrollCue, { autoAlpha: 0.85, y: 0 });

        if (multiplyLayer && glowLayer && lettersContainer && glowContainer) {
          gsap.set(multiplyLayer, { autoAlpha: 1 });
          gsap.set(glowLayer, { autoAlpha: 1 });
          gsap.set(lettersContainer, { scale: 1, transformOrigin: "50% 62%" });
          gsap.set(glowContainer, { scale: 1, transformOrigin: "50% 62%" });
        }

        if (droneVideo && canScrubDrone) {
          gsap.set(droneVideo, {
            filter: "brightness(2.2) contrast(1.2) saturate(1.25)",
          });
        }

        const yDirections = [-46, 46, -46, 46, -46];
        chars.forEach((el, idx) => {
          if (el) gsap.set(el, { y: `${yDirections[idx]}vh`, scale: 0.92, opacity: 0 });
        });
        glowChars.forEach((el, idx) => {
          if (el) gsap.set(el, { y: `${yDirections[idx]}vh`, scale: 0.92, opacity: 0 });
        });

        stackTracks.forEach((track, i) => {
          if (!track) return;
          const row = STACK_ROWS[i];
          gsap.fromTo(
            track,
            { xPercent: row.dir === 1 ? 0 : -50 },
            {
              xPercent: row.dir === 1 ? -50 : 0,
              duration: row.duration,
              ease: "none",
              repeat: -1,
            }
          );
        });

        const tl = gsap.timeline({
          scrollTrigger: {
            trigger: section,
            start: "top top",
            end: canScrubDrone ? "+=500%" : "+=290%",
            pin: true,
            scrub: 0.6,
            anticipatePin: 1,
            invalidateOnRefresh: true,
            onLeave: () => {
              hideLineupAndTvImmediately();
            },
            onLeaveBack: () => {
              hideLineupAndTvImmediately();
              setLineupAndTvState(false);
            },
            onUpdate: (self) => {
              setCueLabel((prev) => {
                const next = self.progress < 0.16 ? "SCROLL" : "KEEP SCROLLING";
                return prev === next ? prev : next;
              });

              const canShowTvAndCards = self.progress >= lineupThreshold && self.isActive;
              if (canShowTvAndCards) {
                setLineupAndTvState(true, { flash: !lineupActive });
              } else {
                setLineupAndTvState(false);
                gsap.set([cornerTv, stageCards], { autoAlpha: 0 });
              }
            },
          },
        });

        activeScrollTrigger = tl.scrollTrigger;

        // 1. Staggered Frontage REVEL assembly
        chars.forEach((el, index) => {
          const targets = [el, glowChars[index]].filter(Boolean);
          if (targets.length) {
            tl.to(
              targets,
              {
                y: "0vh",
                scale: 1,
                opacity: 1,
                ease: "power2.out",
                duration: 0.6,
              },
              index * 0.085
            );
          }
        });

        // 2. Fly-through zoom
        tl.addLabel("zoomThrough", 0.78);
        if (lettersContainer && glowContainer && glowLayer && multiplyLayer) {
          tl.to(lettersContainer, { scale: 75, ease: "expo.in", duration: 0.9 }, "zoomThrough")
            .to(glowContainer, { scale: 75, ease: "expo.in", duration: 0.9 }, "zoomThrough")
            .to(glowLayer, { autoAlpha: 0, duration: 0.35, ease: "power1.out" }, "zoomThrough+=0.35")
            .to(
              multiplyLayer,
              { autoAlpha: 0, duration: 0.35, ease: "power1.out" },
              "zoomThrough+=0.45"
            );
        }

        if (droneVideo && canScrubDrone) {
          tl.to(
            droneVideo,
            { filter: "brightness(1) contrast(1) saturate(1)", duration: 0.5, ease: "power1.out" },
            "zoomThrough+=0.2"
          ).to(
            playhead,
            {
              time: Math.max(0, duration - 0.02),
              ease: "none",
              duration: 2.3,
              onUpdate: () => {
                targetTime = playhead.time;
              },
            },
            "zoomThrough+=0.15"
          );
          tl.addLabel("droneOutStart", "zoomThrough+=2.4");
        } else {
          tl.addLabel("droneOutStart", "zoomThrough+=0.48");
        }

        if (scrollCue) {
          tl.to(
            scrollCue,
            { autoAlpha: 0, y: 8, duration: 0.2, ease: "power2.in" },
            "droneOutStart-=0.15"
          );
        }

        // 3. Drone transitions OUT completely FIRST before checkered dither wipe & TV + Cards
        if (droneLayer && canScrubDrone) {
          tl.to(
            droneLayer,
            { autoAlpha: 0, duration: 0.45, ease: "power2.inOut" },
            "droneOutStart"
          );
        }

        tl.addLabel("ditherTransition", droneLayer && canScrubDrone ? "droneOutStart+=0.42" : "droneOutStart");

        if (ditherWipe) {
          tl.fromTo(
            ditherWipe,
            { autoAlpha: 0, scale: 1.06 },
            { autoAlpha: 0.92, scale: 1, duration: 0.25, ease: "power2.in" },
            "ditherTransition"
          ).to(
            ditherWipe,
            { autoAlpha: 0, duration: 0.35, ease: "power2.out" },
            "ditherTransition+=0.25"
          );
        }

        tl.addLabel("lineupStart", "ditherTransition+=0.22");

        // 4. TV + Lineup Cards + Pixelated REVEL BG appear together after drone is gone
        tl.to(pixelBg, { autoAlpha: 1, scale: 1, duration: 0.5, ease: "power2.out" }, "lineupStart")
          .to(stackLayer, { autoAlpha: 1, duration: 0.55, ease: "power2.out" }, "lineupStart+=0.05")
          .to(
            [cornerTv, stageCards],
            { autoAlpha: 1, y: 0, scale: 1, duration: 0.55, ease: "power3.out" },
            "lineupStart+=0.1"
          )
          .to({}, { duration: 1.35 })
          .addLabel("stageExit")
          .to(
            [stageCards, cornerTv, pixelBg, stackLayer],
            { autoAlpha: 0, y: -36, duration: 0.5, ease: "power2.inOut" },
            "stageExit"
          );

        return () => {
          activeScrollTrigger = null;
        };
      }
    );

    ScrollTrigger.refresh();

    return () => {
      if (droneVideo) droneVideo.removeEventListener("seeked", onSeeked);
      visibilityObserver.disconnect();
      window.removeEventListener("revel:jump-to-cards", scrollToCardsStage);
      window.removeEventListener("hashchange", handleHashJump);
      delete window.scrollToRevelCards;
      if (rafId) cancelAnimationFrame(rafId);
      mm.revert();
    };
  }, [isDroneReady, droneVideoUrl, isMobileViewport]);

  const chassisWidthPct = (100 / CORNER_TV_CONFIG.holeWidth) * 100;
  const chassisHeightPct = (100 / CORNER_TV_CONFIG.holeHeight) * 100;
  const chassisLeftPct = -(CORNER_TV_CONFIG.holeLeft / CORNER_TV_CONFIG.holeWidth) * 100;
  const chassisTopPct = -(CORNER_TV_CONFIG.holeTop / CORNER_TV_CONFIG.holeHeight) * 100;

  return (
    <div id="revel-section" className="revel-pixel-wrapper">
      <style>{`
        @import url('https://fonts.googleapis.com/css2?family=Syne:wght@700;800&family=Oswald:wght@600;700&family=Plus+Jakarta+Sans:wght@500;600;700&display=swap');

        @font-face {
          font-family: 'Frontage';
          src:
            url('/fonts/Frontage-Bold.woff2') format('woff2'),
            url('/fonts/Frontage-Regular.woff2') format('woff2'),
            url('/fonts/Frontage-Bold.otf') format('opentype'),
            url('/fonts/Frontage-Regular.otf') format('opentype');
          font-weight: 700;
          font-style: normal;
          font-display: swap;
        }

        .revel-pixel-wrapper {
          position: relative;
          width: 100%;
          background-color: #080514;
          color: #ffffff;
          font-family: 'Plus Jakarta Sans', system-ui, sans-serif;
          -webkit-font-smoothing: antialiased;
        }

        .revel-pixel-wrapper *,
        .revel-pixel-wrapper *::before,
        .revel-pixel-wrapper *::after {
          box-sizing: border-box;
        }

        @keyframes revelPulseDot {
          0%, 100% { opacity: 0.45; transform: scaleY(0.75); }
          50% { opacity: 1; transform: scaleY(1); }
        }

        @keyframes revelCardSwitchPulse {
          0% { transform: scale(0.985); filter: brightness(1.16); }
          100% { transform: scale(1); filter: brightness(1); }
        }

        .revel-multiply-layer {
          position: absolute;
          inset: 0;
          z-index: 22;
          display: flex;
          align-items: center;
          justify-content: center;
          background-color: #080514;
          mix-blend-mode: multiply;
          pointer-events: none;
        }

        .revel-ember-backdrop {
          position: absolute;
          inset: 0;
          background:
            radial-gradient(ellipse 68% 48% at 50% 50%, rgba(168, 85, 247, 0.25) 0%, rgba(15, 10, 36, 0.92) 68%, #080514 100%);
          pointer-events: none;
        }

        .revel-glow-layer {
          position: absolute;
          inset: 0;
          z-index: 23;
          display: flex;
          align-items: center;
          justify-content: center;
          filter: drop-shadow(0 0 14px rgba(34, 211, 238, 0.45));
          pointer-events: none;
        }

        .revel-letters-box {
          position: relative;
          z-index: 2;
          display: flex;
          justify-content: center;
          max-width: 100%;
          padding: 0 12px;
          gap: clamp(0.25rem, 1vw, 1.15rem);
          font-family: 'Frontage', 'Syne', sans-serif;
          font-weight: 700;
          font-size: clamp(3.2rem, 13.5vw, 13rem);
          text-transform: uppercase;
          line-height: 1;
          user-select: none;
          will-change: transform;
        }

        .revel-portal-char {
          display: inline-block;
          color: #ffffff;
        }

        .revel-glow-char {
          display: inline-block;
          color: transparent;
          -webkit-text-stroke: 2px rgba(34, 211, 238, 0.95);
        }

        /* Checkered dither transition layer between drone exit and TV + cards entry */
        .revel-dither-wipe {
          position: absolute;
          inset: 0;
          z-index: 24;
          pointer-events: none;
          opacity: 0;
          visibility: hidden;
          background-image:
            conic-gradient(
              rgba(8, 5, 20, 0.94) 90deg,
              rgba(34, 211, 238, 0.14) 90deg 180deg,
              rgba(8, 5, 20, 0.94) 180deg 270deg,
              rgba(236, 72, 153, 0.14) 270deg
            );
          background-size: 12px 12px;
          will-change: transform, opacity;
        }

        .revel-pixel-bg {
          position: absolute;
          inset: 0;
          z-index: 12;
          overflow: hidden;
          pointer-events: none;
          background:
            radial-gradient(ellipse 75% 55% at 50% 48%, rgba(88, 28, 135, 0.36) 0%, rgba(15, 10, 36, 0.88) 75%, #070412 100%);
        }

        .revel-pixel-canvas {
          position: absolute;
          inset: 0;
          width: 100%;
          height: 100%;
          object-fit: cover;
          image-rendering: pixelated;
          image-rendering: crisp-edges;
          opacity: 0.28;
          mix-blend-mode: screen;
        }

        .revel-pixel-grid-overlay {
          position: absolute;
          inset: 0;
          background-image:
            linear-gradient(to right, rgba(34, 211, 238, 0.05) 1px, transparent 1px),
            linear-gradient(to bottom, rgba(236, 72, 153, 0.05) 1px, transparent 1px),
            repeating-linear-gradient(
              to bottom,
              rgba(0, 0, 0, 0.28) 0px,
              rgba(0, 0, 0, 0.28) 2px,
              transparent 2px,
              transparent 4px
            );
          background-size: 12px 12px, 12px 12px, 100% 4px;
        }

        .revel-pixel-vignette {
          position: absolute;
          inset: 0;
          background: radial-gradient(
            circle at 50% 52%,
            rgba(8, 5, 20, 0.82) 0%,
            rgba(8, 5, 20, 0.42) 56%,
            rgba(5, 3, 14, 0.88) 100%
          );
        }

        .revel-stack-layer {
          position: absolute;
          inset: 0;
          z-index: 13;
          display: flex;
          flex-direction: column;
          justify-content: center;
          gap: 0.45vh;
          overflow: hidden;
          pointer-events: none;
        }

        .revel-stack-row {
          flex: none;
          overflow: hidden;
          position: relative;
        }

        .revel-stack-track {
          display: flex;
          width: max-content;
          white-space: nowrap;
          font-family: 'Syne', sans-serif;
          font-weight: 800;
          font-size: clamp(4rem, 9.5vh, 7.6rem);
          line-height: 1;
          margin-top: -1.2vh;
          text-transform: uppercase;
          will-change: transform;
        }

        .revel-stack-group {
          display: flex;
          gap: 0.35em;
          padding-right: 0.35em;
        }

        .revel-stack-track.is-fill {
          color: var(--row-color);
          text-shadow: 1.5px 0 var(--edge-a), -1.5px 0 var(--edge-b);
        }

        .revel-stack-track.is-outline {
          color: transparent;
          -webkit-text-stroke: 1.5px var(--row-color);
          filter: drop-shadow(1px 0 0 var(--edge-a)) drop-shadow(-1px 0 0 var(--edge-b));
        }

        .revel-corner-tv {
          position: relative;
          flex: 0 0 ${CORNER_TV_CONFIG.desktopWidth};
          width: ${CORNER_TV_CONFIG.desktopWidth};
          aspect-ratio: ${CORNER_TV_CONFIG.aspectRatio};
          margin-left: clamp(20px, 3.5vw, 56px);
          margin-right: clamp(12px, 2vw, 32px);
          opacity: 0;
          visibility: hidden;
          z-index: 25;
          pointer-events: none;
          transform-style: preserve-3d;
          perspective: 900px;
          will-change: transform, opacity;
        }

        .revel-corner-tv-inner {
          position: relative;
          width: 100%;
          height: 100%;
          transform: rotateY(${CORNER_TV_CONFIG.tiltY}deg) rotateX(${CORNER_TV_CONFIG.tiltX}deg);
          filter: drop-shadow(0 18px 36px rgba(0, 0, 0, 0.85));
        }

        .revel-corner-screen {
          position: absolute;
          left: ${CORNER_TV_CONFIG.holeLeft}%;
          top: ${CORNER_TV_CONFIG.holeTop}%;
          width: ${CORNER_TV_CONFIG.holeWidth}%;
          height: ${CORNER_TV_CONFIG.holeHeight}%;
          border-radius: ${CORNER_TV_CONFIG.holeRadius}px;
          overflow: hidden;
          background: #070512;
          border: 1px solid rgba(34, 211, 238, 0.35);
          box-shadow: inset 0 0 24px rgba(0, 0, 0, 0.9);
          z-index: 2;
        }

        .revel-tv-power-flash {
          position: absolute;
          inset: 0;
          background: linear-gradient(
            90deg,
            transparent 0%,
            rgba(34, 211, 238, 0.65) 25%,
            #ffffff 50%,
            rgba(236, 72, 153, 0.65) 75%,
            transparent 100%
          );
          opacity: 0;
          z-index: 4;
          pointer-events: none;
        }

        .revel-tv-scanline-glass {
          position: absolute;
          inset: 0;
          background: repeating-linear-gradient(
            to bottom,
            rgba(255, 255, 255, 0.05) 0px,
            rgba(255, 255, 255, 0.05) 1px,
            rgba(0, 0, 0, 0.25) 2px,
            rgba(0, 0, 0, 0.25) 4px
          );
          z-index: 3;
          pointer-events: none;
        }

        .revel-deck-panel {
          position: relative;
          flex: 1 1 auto;
          width: ${LINEUP_CARD_DIMENSIONS.panelWidth};
          max-width: 94vw;
          margin: 0 auto;
          padding: 12px 0 16px;
          transform: scale(${LINEUP_CARD_DIMENSIONS.cardDeckScale});
          opacity: 0;
          visibility: hidden;
          z-index: 30;
          display: flex;
          flex-direction: column;
          align-items: center;
          gap: 16px;
        }

        .revel-deck-stage {
          position: relative;
          width: 100%;
          height: ${LINEUP_CARD_DIMENSIONS.stageHeight};
          display: flex;
          align-items: center;
          justify-content: center;
        }

        .revel-deck-cards-wrap {
          position: relative;
          width: 100%;
          height: 100%;
          display: flex;
          align-items: center;
          justify-content: center;
        }

        .revel-deck-cards-wrap.is-pulsing {
          animation: revelCardSwitchPulse 0.16s ease-out;
        }

        .revel-lineup-card {
          position: absolute;
          width: ${LINEUP_CARD_DIMENSIONS.cardWidth};
          height: 100%;
          border-radius: 12px;
          overflow: hidden;
          cursor: pointer;
          transition:
            transform 0.3s cubic-bezier(0.22, 1, 0.36, 1),
            opacity 0.25s ease,
            box-shadow 0.25s ease,
            border-color 0.25s ease;
          background:
            radial-gradient(circle at 50% 18%, rgba(250, 204, 21, 0.2) 0%, transparent 56%),
            radial-gradient(rgba(34, 211, 238, 0.12) 1px, transparent 1px),
            linear-gradient(168deg, #3b0764 0%, #1e1b4b 54%, #090614 100%);
          background-size: 100% 100%, 4px 4px, 100% 100%;
          border: 1.5px solid rgba(34, 211, 238, 0.35);
          box-shadow:
            4px 4px 0 rgba(236, 72, 153, 0.38),
            0 20px 44px rgba(0, 0, 0, 0.88);
          display: flex;
          flex-direction: column;
          justify-content: space-between;
          padding: 18px 18px 20px;
          user-select: none;
        }

        .revel-lineup-card.is-active {
          border-color: #fde047;
          box-shadow:
            5px 5px 0 rgba(236, 72, 153, 0.65),
            0 28px 60px rgba(0, 0, 0, 0.94),
            0 0 32px var(--day-glow, rgba(34, 211, 238, 0.3));
        }

        .revel-card-top {
          position: relative;
          z-index: 3;
          text-align: center;
        }

        .revel-card-day-tag {
          font-family: 'Oswald', sans-serif;
          font-size: 0.78rem;
          font-weight: 700;
          letter-spacing: 0.22em;
          color: #22d3ee;
          text-transform: uppercase;
          margin-bottom: 5px;
        }

        .revel-card-title {
          font-family: 'Oswald', sans-serif;
          font-size: clamp(1.45rem, 2.15vw, 2.15rem);
          font-weight: 700;
          line-height: 1.04;
          letter-spacing: 0.04em;
          color: #fef08a;
          text-transform: uppercase;
          text-shadow: 2px 2px 0 rgba(236, 72, 153, 0.55);
        }

        .revel-card-bottom {
          position: relative;
          z-index: 3;
          display: flex;
          align-items: flex-end;
          justify-content: space-between;
          gap: 8px;
        }

        .revel-card-date-lockup {
          display: flex;
          align-items: center;
          gap: 6px;
          line-height: 1;
        }

        .revel-card-date-num {
          font-family: 'Oswald', sans-serif;
          font-size: clamp(2.1rem, 2.9vw, 2.85rem);
          font-weight: 700;
          color: #fffbeb;
        }

        .revel-card-date-month {
          writing-mode: vertical-rl;
          transform: rotate(180deg);
          font-family: 'Oswald', sans-serif;
          font-size: 0.65rem;
          font-weight: 700;
          letter-spacing: 0.16em;
          color: #fde047;
          text-transform: uppercase;
        }

        .revel-card-badge {
          font-size: 0.64rem;
          font-weight: 700;
          letter-spacing: 0.14em;
          text-transform: uppercase;
          color: #22d3ee;
          background: rgba(9, 6, 20, 0.82);
          border: 1px solid rgba(34, 211, 238, 0.45);
          padding: 5px 10px;
          border-radius: 4px;
        }

        .revel-deck-nav-btn {
          position: absolute;
          top: 50%;
          transform: translateY(-50%);
          z-index: 12;
          width: 38px;
          height: 38px;
          border-radius: 6px;
          background: rgba(15, 10, 36, 0.9);
          border: 1.5px solid #22d3ee;
          color: #fef08a;
          display: flex;
          align-items: center;
          justify-content: center;
          cursor: pointer;
          font-size: 1.05rem;
          box-shadow: 2px 2px 0 rgba(236, 72, 153, 0.5);
          transition: transform 0.2s ease, background 0.2s ease;
        }

        .revel-deck-nav-btn:hover {
          background: #3b0764;
          transform: translateY(-50%) scale(1.06);
        }

        .revel-channel-bar {
          display: flex;
          align-items: center;
          justify-content: space-between;
          gap: 14px;
          padding: 6px 8px 6px 14px;
          border-radius: 8px;
          background: rgba(15, 10, 36, 0.9);
          border: 1.5px solid rgba(34, 211, 238, 0.45);
          box-shadow: 3px 3px 0 rgba(236, 72, 153, 0.45);
          z-index: 5;
        }

        .revel-live-tag {
          display: inline-flex;
          align-items: center;
          gap: 7px;
          font-family: 'Oswald', sans-serif;
          font-size: 0.68rem;
          font-weight: 700;
          letter-spacing: 0.18em;
          text-transform: uppercase;
          color: #fde047;
          white-space: nowrap;
        }

        .revel-live-dot {
          width: 7px;
          height: 7px;
          background: #22d3ee;
          box-shadow: 0 0 8px #22d3ee;
        }

        .revel-day-pills {
          display: flex;
          align-items: center;
          gap: 5px;
        }

        .revel-day-pill {
          padding: 5px 14px;
          border-radius: 4px;
          font-family: 'Oswald', sans-serif;
          font-size: 0.74rem;
          font-weight: 700;
          letter-spacing: 0.14em;
          text-transform: uppercase;
          cursor: pointer;
          border: 1px solid rgba(34, 211, 238, 0.35);
          background: rgba(255, 255, 255, 0.04);
          color: #e0e7ff;
          transition: all 0.2s ease;
        }

        .revel-day-pill.is-active {
          background: #fde047;
          color: #140829;
          border-color: #fde047;
          box-shadow: 2px 2px 0 #ec4899;
        }

        .revel-scroll-cue {
          position: absolute;
          bottom: 24px;
          left: 50%;
          transform: translateX(-50%);
          z-index: 27;
          display: flex;
          flex-direction: column;
          align-items: center;
          gap: 7px;
          pointer-events: none;
        }

        .revel-scroll-cue-text {
          font-family: 'Oswald', sans-serif;
          font-size: 0.62rem;
          font-weight: 600;
          letter-spacing: 0.28em;
          text-transform: uppercase;
          color: #fde047;
        }

        .revel-scroll-cue-line {
          width: 2px;
          height: 20px;
          background: #22d3ee;
          animation: revelPulseDot 1.6s ease-in-out infinite;
        }

        @media (max-width: 768px) {
          .revel-stack-row:nth-child(even) {
            display: none;
          }

          .revel-stack-track {
            font-size: 2.85rem;
          }

          .revel-corner-tv {
            flex: 0 0 auto;
            width: ${CORNER_TV_CONFIG.mobileWidth};
            margin: 0 auto 4px;
          }

          .revel-corner-tv-inner {
            transform: none;
          }

          .revel-deck-panel {
            flex: 0 0 auto;
            width: 94vw;
            padding: 2px 0 8px;
            gap: 10px;
          }

          .revel-deck-stage {
            height: ${LINEUP_CARD_DIMENSIONS.mobileStageHeight};
          }

          .revel-lineup-card {
            width: ${LINEUP_CARD_DIMENSIONS.mobileCardWidth};
            padding: 11px 11px 13px;
          }

          .revel-lineup-card:not(.is-active) {
            opacity: 0.16 !important;
          }

          .revel-card-title {
            font-size: 1.05rem;
          }

          .revel-card-date-num {
            font-size: 1.5rem;
          }

          .revel-channel-bar {
            max-width: 94vw;
            padding: 5px 7px 5px 10px;
            gap: 8px;
          }

          .revel-live-tag {
            font-size: 0.56rem;
            letter-spacing: 0.12em;
          }

          .revel-day-pill {
            padding: 4px 8px;
            font-size: 0.62rem;
          }
        }
      `}</style>

      <section
        id="revel-cards"
        ref={sectionRef}
        style={{
          position: "relative",
          width: "100%",
          minHeight: "100vh",
          height: isMobileViewport ? "auto" : "100vh",
          display: "flex",
          flexDirection: isMobileViewport ? "column" : "row",
          alignItems: "center",
          justifyContent: "center",
          paddingTop: isMobileViewport ? "76px" : "0px",
          paddingBottom: isMobileViewport ? "24px" : "0px",
          overflow: isMobileViewport ? "visible" : "hidden",
          background: "#080514",
        }}
      >
        {/* Full-bleed drone background on desktop only */}
        {!isMobileViewport && (
          <div
            ref={droneLayerRef}
            style={{
              position: "absolute",
              inset: 0,
              zIndex: 10,
              overflow: "hidden",
              background: "#080514",
            }}
          >
            {droneVideoUrl && (
              <video
                ref={droneVideoRef}
                src={droneVideoUrl}
                muted
                playsInline
                preload="auto"
                onLoadedData={() => setIsDroneReady(true)}
                onError={() => setIsDroneReady(false)}
                style={{
                  position: "absolute",
                  inset: 0,
                  width: "100%",
                  height: "100%",
                  objectFit: "cover",
                  objectPosition: `${focusX}% ${focusY}%`,
                }}
              />
            )}
          </div>
        )}

        {/* Pixelated REVEL side-shot background */}
        <div ref={pixelBgLayerRef} className="revel-pixel-bg" aria-hidden="true">
          {revelBgSrc && <canvas ref={pixelCanvasRef} className="revel-pixel-canvas" />}
          <div className="revel-pixel-grid-overlay" />
          <div className="revel-pixel-vignette" />
        </div>

        {/* Desktop Frontage fly-through REVEL portal */}
        {!isMobileViewport && (
          <>
            <div ref={multiplyLayerRef} className="revel-multiply-layer" aria-hidden="true">
              <div className="revel-ember-backdrop" />
              <div ref={lettersContainerRef} className="revel-letters-box">
                {["R", "E", "V", "E", "L"].map((char, i) => (
                  <span
                    key={i}
                    ref={(el) => (charRefs.current[i] = el)}
                    className="revel-portal-char"
                  >
                    {char}
                  </span>
                ))}
              </div>
            </div>

            <div ref={glowLayerRef} className="revel-glow-layer" aria-hidden="true">
              <div ref={glowContainerRef} className="revel-letters-box">
                {["R", "E", "V", "E", "L"].map((char, i) => (
                  <span
                    key={i}
                    ref={(el) => (glowCharRefs.current[i] = el)}
                    className="revel-glow-char"
                  >
                    {char}
                  </span>
                ))}
              </div>
            </div>
          </>
        )}

        {/* Checkered dither wipe between drone exit and TV + lineup entry */}
        <div ref={ditherWipeRef} className="revel-dither-wipe" aria-hidden="true" />

        {/* Integrated REVEL marquee rows */}
        <div ref={stackLayerRef} className="revel-stack-layer" aria-hidden="true">
          {STACK_ROWS.map((row, i) => (
            <div
              key={i}
              className="revel-stack-row"
              style={{ height: `${row.height}vh`, opacity: row.opacity }}
            >
              <div
                ref={(el) => (stackTrackRefs.current[i] = el)}
                className={`revel-stack-track ${row.style === "o" ? "is-outline" : "is-fill"}`}
                style={{
                  "--row-color": accent.main,
                  "--edge-a": accent.edgeA,
                  "--edge-b": accent.edgeB,
                }}
              >
                {[0, 1].map((g) => (
                  <span key={g} className="revel-stack-group">
                    {Array.from({ length: 8 }).map((_, k) => (
                      <span key={k}>REVEL</span>
                    ))}
                  </span>
                ))}
              </div>
            </div>
          ))}
        </div>

        {/* Corner CRT TV with loop_video.mp4 (appears only with the lineup cards after drone exits) */}
        <div ref={cornerTvRef} className="revel-corner-tv">
          <div className="revel-corner-tv-inner">
            <div className="revel-corner-screen">
              {shouldLoadMedia && loopSrc && (
                <video
                  ref={loopVideoRef}
                  src={loopSrc}
                  muted
                  loop
                  playsInline
                  preload="auto"
                  style={{
                    position: "absolute",
                    inset: 0,
                    width: "100%",
                    height: "100%",
                    objectFit: "cover",
                    opacity: 0,
                  }}
                />
              )}
              <div ref={tvPowerFlashRef} className="revel-tv-power-flash" />
              <div className="revel-tv-scanline-glass" />
            </div>

            {tvFrameSrc && (
              <img
                src={tvFrameSrc}
                alt="CRT Television Frame"
                style={{
                  position: "absolute",
                  left: `${chassisLeftPct}%`,
                  top: `${chassisTopPct}%`,
                  width: `${chassisWidthPct}%`,
                  height: `${chassisHeightPct}%`,
                  objectFit: "fill",
                  zIndex: 3,
                  pointerEvents: "none",
                }}
              />
            )}
          </div>
        </div>

        {!isMobileViewport && (
          <div ref={scrollCueRef} className="revel-scroll-cue" aria-hidden="true">
            <span className="revel-scroll-cue-text">{cueLabel}</span>
            <span className="revel-scroll-cue-line" />
          </div>
        )}

        {/* Lineup Deck + Channel Bar */}
        <div ref={stageCardsRef} className="revel-deck-panel">
          <div className="revel-deck-stage">
            <button
              type="button"
              className="revel-deck-nav-btn"
              style={{ left: 0 }}
              onClick={() => selectDay(activeDayIdx - 1)}
              aria-label="Previous day"
            >
              ‹
            </button>

            <div
              key={pulseKey}
              className={`revel-deck-cards-wrap ${pulseKey > 0 ? "is-pulsing" : ""}`}
            >
              {lineup.map((item, idx) => {
                let offset = idx - activeDayIdx;
                if (offset > 1) offset -= lineup.length;
                if (offset < -1) offset += lineup.length;

                const isActive = offset === 0;
                const translateX = offset * LINEUP_CARD_DIMENSIONS.cardSpreadPercent;
                const scale = isActive ? 1.03 : 0.78;
                const rotateY = offset * -7;

                return (
                  <div
                    key={item.day}
                    onClick={() => selectDay(idx)}
                    className={`revel-lineup-card ${isActive ? "is-active" : ""}`}
                    style={{
                      "--day-glow": accent.glow,
                      zIndex: isActive ? 5 : 2,
                      opacity: isActive ? 1 : 0.44,
                      transform: isMobileViewport
                        ? `translateX(${translateX * 0.72}%) scale(${isActive ? 1 : 0.75})`
                        : `translateX(${translateX}%) scale(${scale}) perspective(900px) rotateY(${rotateY}deg)`,
                    }}
                  >
                    <div className="revel-card-top">
                      <div className="revel-card-day-tag">{item.day}</div>
                      <div className="revel-card-title">{item.title}</div>
                    </div>

                    {item.image ? (
                      <img
                        src={item.image}
                        alt={item.title}
                        style={{
                          position: "absolute",
                          bottom: 0,
                          left: "50%",
                          transform: "translateX(-50%)",
                          height: "78%",
                          width: "auto",
                          objectFit: "contain",
                          zIndex: 2,
                          pointerEvents: "none",
                        }}
                      />
                    ) : (
                      <PerformerSilhouette index={idx} />
                    )}

                    <div className="revel-card-bottom">
                      <div className="revel-card-date-lockup">
                        <span className="revel-card-date-num">{item.dateNum}</span>
                        <span className="revel-card-date-month">{item.month}</span>
                      </div>
                      <span className="revel-card-badge">
                        {item.image ? item.subtitle : "TBA"}
                      </span>
                    </div>
                  </div>
                );
              })}
            </div>

            <button
              type="button"
              className="revel-deck-nav-btn"
              style={{ right: 0 }}
              onClick={() => selectDay(activeDayIdx + 1)}
              aria-label="Next day"
            >
              ›
            </button>
          </div>

          <div className="revel-channel-bar" role="tablist" aria-label="Lineup Day Channel Selector">
            <span className="revel-live-tag">
              <span className="revel-live-dot" />
              CH 0{activeDayIdx + 1} · NOW SHOWING · {currentItem?.day}
            </span>
            <div className="revel-day-pills">
              {lineup.map((item, idx) => (
                <button
                  key={item.day}
                  type="button"
                  role="tab"
                  aria-selected={idx === activeDayIdx}
                  onClick={() => selectDay(idx)}
                  className={`revel-day-pill ${idx === activeDayIdx ? "is-active" : ""}`}
                >
                  {item.day}
                </button>
              ))}
            </div>
          </div>
        </div>
      </section>
    </div>
  );
}
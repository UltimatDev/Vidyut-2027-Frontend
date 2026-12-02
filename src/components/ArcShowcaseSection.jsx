// ArcShowcaseSection.jsx
import React, { useState, useRef, useEffect } from "react";
import "./ArcShowcaseSection.css";

/* =========================================================
   1. LARGE BAYER PIXEL DITHER TRANSITION CURTAIN (IN & OUT)
   ========================================================= */
// 8x4 Bayer ordered dither matrix (0..15) tiled across 16x8 = 128 large pixel blocks
const BAYER_8X4 = [
  0, 8, 2, 10, 1, 9, 3, 11,
  12, 4, 14, 6, 13, 5, 15, 7,
  3, 11, 1, 9, 2, 10, 0, 8,
  15, 7, 13, 5, 14, 6, 12, 4,
];

const DITHER_TILES = Array.from({ length: 128 }, (_, i) => {
  const row = Math.floor(i / 16);
  const col = i % 16;
  const threshold = BAYER_8X4[(row % 4) * 8 + (col % 8)];
  return { id: i, threshold };
});

const PixelDitherCurtain = ({ isRevealed }) => (
  <div
    className={`pixel-dither-curtain ${isRevealed ? "is-cleared" : "is-covered"}`}
    aria-hidden="true"
  >
    {DITHER_TILES.map(({ id, threshold }) => (
      <span
        key={id}
        className={`dither-block shade-${threshold % 3}`}
        style={{
          "--dither-in-delay": `${threshold * 38}ms`,
          "--dither-out-delay": `${(15 - threshold) * 28}ms`,
        }}
      />
    ))}
  </div>
);

/* =========================================================
   2. CLEAN 16-BIT BAYER DITHER SKY & SUBTLE PIXEL CLOUDS
   ========================================================= */
const PixelCloud = ({ className }) => (
  <svg
    className={`pixel-cloud ${className}`}
    viewBox="0 0 24 10"
    shapeRendering="crispEdges"
    aria-hidden="true"
  >
    <path d="M2 8h20v2H2zM0 6h24v2H0z" fill="#3F0071" />
    <path d="M4 4h14v2H4zM2 5h20v2H2zM7 2h7v2H7z" fill="#9D4EDD" />
    <path d="M8 1h5v1H8zM5 3h9v1H5zM3 5h16v1H3z" fill="#E0AAFF" />
  </svg>
);

const PixelDitherBackground = () => (
  <div className="pixel-dither-backdrop" aria-hidden="true">
    {/* Stepped Dithered Night-to-Twilight Bands */}
    <div className="sky-layer top-void" />
    <div className="sky-dither-seam seam-1" />
    <div className="sky-layer mid-indigo" />
    <div className="sky-dither-seam seam-2" />
    <div className="sky-layer lower-violet" />
    <div className="sky-dither-seam seam-3" />
    <div className="sky-layer bottom-void" />

    {/* Crisp 16-bit Pixel Stars */}
    <div className="pixel-stars-layer" />

    {/* Two Subtle Drifting Pixel Clouds in Upper Sky */}
    <PixelCloud className="cloud-left" />
    <PixelCloud className="cloud-right" />
  </div>
);

/* =========================================================
   3. PIXEL-STEPPED STREET-SIGN BANNER
   ========================================================= */
const StreetSignBanner = ({
  label,
  isFlipped = false,
  isActive = false,
  isVisible = false,
  delay = "180ms",
}) => (
  <div
    className={`pixel-sign-header ${isFlipped ? "is-flipped" : ""} ${
      isActive ? "is-active" : ""
    } ${isVisible ? "is-revealed" : ""}`}
    style={{ "--enter-delay": delay }}
  >
    <span className="pixel-pip pip-1" />
    <span className="pixel-pip pip-2" />
    <div className="pixel-sign-plate">
      <span className="pixel-sign-text">{label}</span>
    </div>
  </div>
);

/* =========================================================
   4. PIXEL-DITHER 3D TILT CARD (CLEAN, NON-CLUTTERED)
   ========================================================= */
const CometTiltCard = ({
  item,
  side,
  isArcHovered,
  isVisible,
  delay = "280ms",
}) => {
  const hitboxRef = useRef(null);
  const cardRef = useRef(null);
  const sheenRef = useRef(null);
  const [isInteracting, setIsInteracting] = useState(false);
  const [imgFailed, setImgFailed] = useState(false);
  const [swapFlash, setSwapFlash] = useState(false);

  useEffect(() => {
    setImgFailed(false);
    setSwapFlash(true);
    const t = setTimeout(() => setSwapFlash(false), 240);
    return () => clearTimeout(t);
  }, [item.id, item.image]);

  const defaultRotateY = side === "left" ? 9 : -9;
  const defaultRotateX = 3;

  const animStateRef = useRef({
    currX: defaultRotateX,
    currY: defaultRotateY,
    currScale: 1,
    targetX: defaultRotateX,
    targetY: defaultRotateY,
    targetScale: 1,
    glareX: 50,
    glareY: 50,
  });

  useEffect(() => {
    let rafId = null;

    const tick = () => {
      const s = animStateRef.current;
      const ease = 0.14;

      s.currX += (s.targetX - s.currX) * ease;
      s.currY += (s.targetY - s.currY) * ease;
      s.currScale += (s.targetScale - s.currScale) * ease;

      if (cardRef.current) {
        cardRef.current.style.transform = `rotateX(${s.currX.toFixed(
          2
        )}deg) rotateY(${s.currY.toFixed(2)}deg) scale3d(${s.currScale.toFixed(
          3
        )}, ${s.currScale.toFixed(3)}, 1)`;
      }

      if (sheenRef.current) {
        sheenRef.current.style.background = `radial-gradient(circle at ${s.glareX.toFixed(
          1
        )}% ${s.glareY.toFixed(1)}%, rgba(251, 37, 118, 0.28), transparent 65%)`;
      }

      rafId = requestAnimationFrame(tick);
    };

    rafId = requestAnimationFrame(tick);
    return () => cancelAnimationFrame(rafId);
  }, []);

  useEffect(() => {
    if (!isInteracting) {
      animStateRef.current.targetScale = isArcHovered ? 1.03 : 1;
    }
  }, [isArcHovered, isInteracting]);

  const handlePointerMove = (e) => {
    if (e.pointerType === "touch" || !hitboxRef.current) return;
    setIsInteracting(true);

    const rect = hitboxRef.current.getBoundingClientRect();
    const x = Math.max(0, Math.min(1, (e.clientX - rect.left) / rect.width));
    const y = Math.max(0, Math.min(1, (e.clientY - rect.top) / rect.height));

    animStateRef.current.targetY = (x - 0.5) * 22;
    animStateRef.current.targetX = (0.5 - y) * 18;
    animStateRef.current.targetScale = 1.03;
    animStateRef.current.glareX = x * 100;
    animStateRef.current.glareY = y * 100;
  };

  const resetHitboxTilt = () => {
    setIsInteracting(false);
    animStateRef.current.targetX = defaultRotateX;
    animStateRef.current.targetY = defaultRotateY;
    animStateRef.current.targetScale = isArcHovered ? 1.03 : 1;
    animStateRef.current.glareX = 50;
    animStateRef.current.glareY = 50;
  };

  const isHighlighted = isInteracting || isArcHovered;

  return (
    <div
      ref={hitboxRef}
      className={`comet-perspective-wrapper ${isVisible ? "is-revealed" : ""}`}
      style={{ "--enter-delay": delay }}
      onPointerMove={handlePointerMove}
      onPointerLeave={resetHitboxTilt}
    >
      <a
        ref={cardRef}
        href={item.link}
        className={`comet-card ${side === "right" ? "is-right" : "is-left"} ${
          isHighlighted ? "is-highlighted" : ""
        }`}
      >
        <div ref={sheenRef} className="comet-sheen" />

        <div className="comet-poster-window">
          {!imgFailed && item.image ? (
            <img
              key={item.id}
              src={item.image}
              alt={item.title}
              loading="eager"
              decoding="async"
              className="comet-poster-img"
              draggable={false}
              onError={() => setImgFailed(true)}
            />
          ) : (
            <div className="comet-poster-fallback">
              <div className="fallback-dither-mesh" />
              <div className="fallback-pixel-emblem" />
              <span className="fallback-hint">A3 POSTER SLOT</span>
            </div>
          )}

          {/* Subtle Halftone Dither + Card-Swap Pixel Flash */}
          <div
            className={`card-pixel-dither-overlay ${
              swapFlash ? "is-flashing" : ""
            }`}
          />

          <div className="comet-top-badge">{item.tag}</div>

          <div className="comet-hover-drawer">
            <span className="comet-drawer-sub">{item.subtitle}</span>
            <span className="comet-drawer-cta">▶ VIEW DETAILS</span>
          </div>
        </div>

        <div className="comet-card-footer">
          <span className="comet-footer-title">{item.title}</span>
          <span className="comet-footer-code">{item.code}</span>
        </div>
      </a>
    </div>
  );
};

/* =========================================================
   5. WHEEL / DRAG / SWIPE / KEYBOARD ARC CAROUSEL COLUMN
   ========================================================= */
const ShowcaseColumn = ({
  columnData,
  sideOverride,
  isCompactViewport,
  isVisible,
  baseDelay = 180,
}) => {
  const [activeIndex, setActiveIndex] = useState(0);
  const [isColumnHovered, setIsColumnHovered] = useState(false);

  const hoverTimerRef = useRef(null);
  const wheelLockRef = useRef(false);
  const dragStateRef = useRef({
    isDragging: false,
    startX: 0,
    startY: 0,
    moved: false,
  });

  const side = sideOverride || columnData.side || "left";
  const isRight = side === "right";
  const items = columnData.items || [];
  const totalItems = items.length;
  const activeItem = items[activeIndex] || items[0];

  useEffect(() => {
    items.forEach((it) => {
      if (it.image) {
        const img = new Image();
        img.src = it.image;
      }
    });
    return () => {
      if (hoverTimerRef.current) clearTimeout(hoverTimerRef.current);
    };
  }, [items]);

  const stepIndex = (delta) => {
    if (!totalItems) return;
    setActiveIndex((prev) => (prev + delta + totalItems) % totalItems);
  };

  const handleItemEnter = (idx) => {
    if (isCompactViewport || dragStateRef.current.isDragging) return;
    if (hoverTimerRef.current) clearTimeout(hoverTimerRef.current);
    hoverTimerRef.current = setTimeout(() => {
      setActiveIndex(idx);
    }, 105);
  };

  const handleWheel = (e) => {
    const dominantDelta =
      Math.abs(e.deltaY) >= Math.abs(e.deltaX) ? e.deltaY : e.deltaX;
    if (Math.abs(dominantDelta) < 12) return;

    e.preventDefault();
    if (wheelLockRef.current) return;

    wheelLockRef.current = true;
    stepIndex(dominantDelta > 0 ? 1 : -1);

    setTimeout(() => {
      wheelLockRef.current = false;
    }, 260);
  };

  const handlePointerDown = (e) => {
    dragStateRef.current = {
      isDragging: true,
      startX: e.clientX,
      startY: e.clientY,
      moved: false,
    };
  };

  const handlePointerMove = (e) => {
    if (!dragStateRef.current.isDragging) return;
    const dx = e.clientX - dragStateRef.current.startX;
    const dy = e.clientY - dragStateRef.current.startY;
    const primaryDelta = isCompactViewport ? dx : dy;

    if (Math.abs(primaryDelta) > 28) {
      dragStateRef.current.moved = true;
      dragStateRef.current.startX = e.clientX;
      dragStateRef.current.startY = e.clientY;
      stepIndex(primaryDelta < 0 ? 1 : -1);
    }
  };

  const handlePointerUp = () => {
    dragStateRef.current.isDragging = false;
    setTimeout(() => {
      dragStateRef.current.moved = false;
    }, 50);
  };

  const handleKeyDown = (e) => {
    if (e.key === "ArrowDown" || e.key === "ArrowRight") {
      e.preventDefault();
      stepIndex(1);
    } else if (e.key === "ArrowUp" || e.key === "ArrowLeft") {
      e.preventDefault();
      stepIndex(-1);
    }
  };

  const getWrappedOffset = (index) => {
    let diff = index - activeIndex;
    const half = Math.floor(totalItems / 2);
    if (diff > half) diff -= totalItems;
    if (diff < -half) diff += totalItems;
    return diff;
  };

  const getArcStyle = (index) => {
    const offset = getWrappedOffset(index);
    const absOffset = Math.abs(offset);

    if (isCompactViewport) {
      const horizontalSpacing = 175;
      const translateX = offset * horizontalSpacing;
      const translateY = absOffset * absOffset * 8;
      const rotateDeg = offset * 5;
      const opacity = absOffset === 0 ? 1 : absOffset === 1 ? 0.52 : 0;

      return {
        transform: `translate3d(calc(-50% + ${translateX}px), ${translateY}px, 0) rotate(${rotateDeg}deg)`,
        opacity,
        pointerEvents: absOffset > 1 ? "none" : "auto",
        zIndex: 10 - absOffset,
      };
    }

    const verticalSpacing = 62;
    const curveShift = Math.min(absOffset * absOffset * 5, 22);
    const translateX = isRight ? curveShift : -curveShift;
    const translateY = offset * verticalSpacing;
    const rotateDeg = isRight ? -offset * 6 : offset * 6;

    const opacity =
      absOffset === 0
        ? 1
        : absOffset === 1
        ? 0.6
        : absOffset === 2
        ? 0.28
        : 0;

    return {
      transform: `translate3d(${translateX}px, ${translateY}px, 0) rotate(${rotateDeg}deg)`,
      opacity,
      pointerEvents: absOffset > 2 ? "none" : "auto",
      zIndex: 10 - absOffset,
    };
  };

  if (!activeItem) return null;

  return (
    <div
      className={`showcase-column ${isRight ? "col-right" : "col-left"}`}
      onMouseEnter={() => setIsColumnHovered(true)}
      onMouseLeave={() => {
        setIsColumnHovered(false);
        if (hoverTimerRef.current) clearTimeout(hoverTimerRef.current);
      }}
    >
      <StreetSignBanner
        label={columnData.sectionTitle || columnData.title}
        isFlipped={isRight}
        isActive={isColumnHovered}
        isVisible={isVisible}
        delay={`${baseDelay}ms`}
      />

      <div className="column-stage">
        <CometTiltCard
          item={activeItem}
          side={side}
          isArcHovered={isColumnHovered}
          isVisible={isVisible}
          delay={`${baseDelay + 120}ms`}
        />

        <div
          className={`arc-track ${isVisible ? "is-revealed" : ""}`}
          style={{ "--enter-delay": `${baseDelay + 220}ms` }}
          tabIndex={0}
          role="listbox"
          aria-label={`${columnData.sectionTitle || columnData.title} carousel`}
          onWheel={handleWheel}
          onPointerDown={handlePointerDown}
          onPointerMove={handlePointerMove}
          onPointerUp={handlePointerUp}
          onPointerCancel={handlePointerUp}
          onKeyDown={handleKeyDown}
        >
          <ul className="arc-items-list">
            {items.map((item, idx) => {
              const isActive = idx === activeIndex;
              return (
                <li
                  key={item.id}
                  role="option"
                  aria-selected={isActive}
                  className={`arc-node ${isActive ? "is-active" : ""}`}
                  style={getArcStyle(idx)}
                  onMouseEnter={() => handleItemEnter(idx)}
                >
                  <a
                    href={item.link}
                    className="arc-node-link"
                    draggable={false}
                    onClick={(e) => {
                      if (dragStateRef.current.moved) {
                        e.preventDefault();
                        return;
                      }
                      if (!isActive) {
                        e.preventDefault();
                        setActiveIndex(idx);
                      }
                    }}
                  >
                    {!isRight && !isCompactViewport && isActive && (
                      <span className="arc-arrow">▶</span>
                    )}
                    <div className="arc-node-text">
                      <span className="arc-node-title">{item.title}</span>
                      {isActive && (
                        <span className="arc-node-subtitle">{item.subtitle}</span>
                      )}
                    </div>
                    {isRight && !isCompactViewport && isActive && (
                      <span className="arc-arrow">◀</span>
                    )}
                  </a>
                </li>
              );
            })}
          </ul>

          <div className="arc-mobile-controls">
            <button
              type="button"
              className="arc-step-btn"
              aria-label="Previous event"
              onClick={() => stepIndex(-1)}
            >
              ‹
            </button>
            <div className="arc-dots">
              {items.map((it, i) => (
                <button
                  key={it.id}
                  type="button"
                  aria-label={`Select ${it.title}`}
                  className={`arc-dot ${i === activeIndex ? "is-active" : ""}`}
                  onClick={() => setActiveIndex(i)}
                />
              ))}
            </div>
            <button
              type="button"
              className="arc-step-btn"
              aria-label="Next event"
              onClick={() => stepIndex(1)}
            >
              ›
            </button>
          </div>
        </div>
      </div>
    </div>
  );
};

/* =========================================================
   6. MAIN EXPORTED SECTION
   ========================================================= */
export default function ArcShowcaseSection({
  workshops,
  competitions,
  viewMore = { label: "VIEW MORE", link: "/events" },
}) {
  const sectionRef = useRef(null);
  const [isInViewport, setIsInViewport] = useState(false);
  const [isCompactViewport, setIsCompactViewport] = useState(false);

  useEffect(() => {
    const checkViewport = () => {
      setIsCompactViewport(window.innerWidth <= 1024);
    };
    checkViewport();
    window.addEventListener("resize", checkViewport);

    const observer = new IntersectionObserver(
      ([entry]) => {
        setIsInViewport(entry.isIntersecting);
      },
      {
        threshold: 0.22, // Fires once 22% of the section is clearly visible so user sees the dither wipe
      }
    );

    if (sectionRef.current) observer.observe(sectionRef.current);

    return () => {
      window.removeEventListener("resize", checkViewport);
      observer.disconnect();
    };
  }, []);

  return (
    <section
      ref={sectionRef}
      className={`fest-events-viewport ${isInViewport ? "is-in-view" : ""}`}
    >
      {/* Top Large Stepped Pixel Dither Transition Seam (In) */}
      <div className="dither-edge-band edge-top" aria-hidden="true">
        <div className="dither-row row-1" />
        <div className="dither-row row-2" />
        <div className="dither-row row-3" />
      </div>

      {/* Clean 16-Bit Dithered Sky & Drifting Pixel Clouds */}
      <PixelDitherBackground />

      {/* Large Bayer Pixel Dither Wipe Curtain (Animates In & Out on Scroll) */}
      <PixelDitherCurtain isRevealed={isInViewport} />

      <div className="fest-foreground-layer">
        <div className="fest-dual-grid">
          <ShowcaseColumn
            columnData={workshops}
            sideOverride="left"
            isCompactViewport={isCompactViewport}
            isVisible={isInViewport}
            baseDelay={220}
          />

          <ShowcaseColumn
            columnData={competitions}
            sideOverride="right"
            isCompactViewport={isCompactViewport}
            isVisible={isInViewport}
            baseDelay={320}
          />
        </div>

        <footer
          className={`fest-bottom-bar ${isInViewport ? "is-revealed" : ""}`}
          style={{ "--enter-delay": "520ms" }}
        >
          <a href={viewMore.link} className="pixel-arcade-btn">
            <span className="btn-pip" />
            <span>{viewMore.label}</span>
            <span className="btn-arrow">↗</span>
          </a>
        </footer>
      </div>

      {/* Bottom Large Stepped Pixel Dither Transition Seam (Out) */}
      <div className="dither-edge-band edge-bottom" aria-hidden="true">
        <div className="dither-row row-3" />
        <div className="dither-row row-2" />
        <div className="dither-row row-1" />
      </div>
    </section>
  );
}
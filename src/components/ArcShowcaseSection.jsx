// ArcShowcaseSection.jsx
import React, { useState, useRef, useEffect, Suspense } from "react";
import { Canvas, useFrame } from "@react-three/fiber";
import { Float } from "@react-three/drei";
import * as THREE from "three";
import "./ArcShowcaseSection.css";

/* =========================================================
   1. R3F WIREFRAME DRONE (DESKTOP ONLY FOR MOBILE SPEED)
   ========================================================= */
const WireframeDroneMesh = ({ pointerRef, isTrackingRef, onModeChange }) => {
  const droneGroupRef = useRef(null);
  const headEyeRef = useRef(null);
  const scannerRingRef = useRef(null);
  const rotorRefs = useRef([]);
  const lastModeRef = useRef(false);

  useFrame((state, delta) => {
    const t = state.clock.getElapsedTime();
    const now = performance.now();

    const isTracking = now - pointerRef.current.lastMove < 1400;
    if (isTracking !== lastModeRef.current) {
      lastModeRef.current = isTracking;
      isTrackingRef.current = isTracking;
      if (onModeChange) onModeChange(isTracking);
    }

    rotorRefs.current.forEach((rotor, i) => {
      if (rotor) {
        rotor.rotation.y += delta * (i % 2 === 0 ? 22 : -22);
      }
    });

    if (scannerRingRef.current) {
      scannerRingRef.current.rotation.z = t * (isTracking ? 2.2 : 0.7);
    }

    if (droneGroupRef.current) {
      let targetPosX = 0;
      let targetPosY = 0;
      let targetRotX = 0.22;
      let targetRotY = 0;
      let targetRotZ = 0;

      if (isTracking) {
        const { x, y } = pointerRef.current;
        targetPosX = x * 0.24;
        targetPosY = y * 0.16;
        targetRotY = x * 0.72;
        targetRotX = 0.2 - y * 0.42;
        targetRotZ = -x * 0.24;
      } else {
        targetPosX = Math.sin(t * 1.1) * 0.28;
        targetPosY = Math.sin(t * 2.2) * 0.1;
        targetRotY = Math.sin(t * 1.1) * 0.48;
        targetRotX = 0.24 + Math.cos(t * 1.6) * 0.12;
        targetRotZ = -Math.cos(t * 1.1) * 0.18;
      }

      const lerpFactor = isTracking ? 0.1 : 0.045;

      droneGroupRef.current.position.x = THREE.MathUtils.lerp(
        droneGroupRef.current.position.x,
        targetPosX,
        lerpFactor
      );
      droneGroupRef.current.position.y = THREE.MathUtils.lerp(
        droneGroupRef.current.position.y,
        targetPosY,
        lerpFactor
      );
      droneGroupRef.current.rotation.y = THREE.MathUtils.lerp(
        droneGroupRef.current.rotation.y,
        targetRotY,
        lerpFactor
      );
      droneGroupRef.current.rotation.x = THREE.MathUtils.lerp(
        droneGroupRef.current.rotation.x,
        targetRotX,
        lerpFactor
      );
      droneGroupRef.current.rotation.z = THREE.MathUtils.lerp(
        droneGroupRef.current.rotation.z,
        targetRotZ,
        lerpFactor
      );
    }

    if (headEyeRef.current) {
      const eyeTargetX = isTracking
        ? pointerRef.current.x * 0.15
        : Math.sin(t * 2.0) * 0.11;
      const eyeTargetY = isTracking
        ? pointerRef.current.y * 0.11
        : Math.cos(t * 1.5) * 0.05;

      headEyeRef.current.position.x = THREE.MathUtils.lerp(
        headEyeRef.current.position.x,
        eyeTargetX,
        0.14
      );
      headEyeRef.current.position.y = THREE.MathUtils.lerp(
        headEyeRef.current.position.y,
        eyeTargetY,
        0.14
      );
    }
  });

  const rotorPositions = [
    [-0.95, 0.24, -0.75],
    [0.95, 0.24, -0.75],
    [-0.95, 0.24, 0.75],
    [0.95, 0.24, 0.75],
  ];

  return (
    <Float speed={2.5} rotationIntensity={0.2} floatIntensity={0.45}>
      <group ref={droneGroupRef} scale={0.76}>
        <mesh>
          <octahedronGeometry args={[0.62, 1]} />
          <meshBasicMaterial color="#FB2576" wireframe />
        </mesh>

        <mesh>
          <boxGeometry args={[0.56, 0.3, 0.7]} />
          <meshBasicMaterial color="#3F0071" wireframe />
        </mesh>

        <group position={[0, -0.04, 0.52]}>
          <mesh ref={scannerRingRef}>
            <torusGeometry args={[0.23, 0.026, 10, 20]} />
            <meshBasicMaterial color="#FFFFFF" wireframe />
          </mesh>
          <mesh ref={headEyeRef} position={[0, 0, 0.05]}>
            <sphereGeometry args={[0.1, 10, 10]} />
            <meshBasicMaterial color="#FB2576" wireframe />
          </mesh>
        </group>

        <mesh rotation={[0, Math.PI / 4, 0]} position={[0, 0.1, 0]}>
          <boxGeometry args={[2.15, 0.045, 0.06]} />
          <meshBasicMaterial color="#9D4EDD" wireframe />
        </mesh>
        <mesh rotation={[0, -Math.PI / 4, 0]} position={[0, 0.1, 0]}>
          <boxGeometry args={[2.15, 0.045, 0.06]} />
          <meshBasicMaterial color="#9D4EDD" wireframe />
        </mesh>

        {rotorPositions.map((pos, idx) => (
          <group key={idx} position={pos}>
            <mesh rotation={[Math.PI / 2, 0, 0]}>
              <torusGeometry args={[0.38, 0.02, 8, 20]} />
              <meshBasicMaterial color="#FB2576" wireframe />
            </mesh>
            <mesh
              ref={(el) => (rotorRefs.current[idx] = el)}
              position={[0, 0.03, 0]}
            >
              <boxGeometry args={[0.66, 0.015, 0.07]} />
              <meshBasicMaterial color="#FFFFFF" wireframe />
            </mesh>
          </group>
        ))}
      </group>
    </Float>
  );
};

const CenterDroneStage = ({ pointerRef, isInViewport }) => {
  const [isTracking, setIsTracking] = useState(false);
  const isTrackingRef = useRef(false);

  return (
    <div className="center-drone-stage" aria-hidden="true">
      <div className="drone-canvas-box">
        <Canvas
          frameloop={isInViewport ? "always" : "never"}
          camera={{ position: [0, 0.55, 4.7], fov: 45 }}
          dpr={[1, 1.5]}
          gl={{ alpha: true, antialias: true, powerPreference: "high-performance" }}
        >
          <Suspense fallback={null}>
            <WireframeDroneMesh
              pointerRef={pointerRef}
              isTrackingRef={isTrackingRef}
              onModeChange={setIsTracking}
            />
          </Suspense>
        </Canvas>
      </div>
      <span className={`drone-telemetry-tag ${isTracking ? "is-locked" : ""}`}>
        {isTracking ? "SYS.LOCK // TRACKING" : "SYS.PATROL // AUTO"}
      </span>
    </div>
  );
};

/* =========================================================
   2. STREET-SIGN BANNER
   ========================================================= */
const StreetSignBanner = ({ label, isFlipped = false, isActive = false }) => {
  return (
    <div
      className={`street-sign-header ${isFlipped ? "is-flipped" : ""} ${
        isActive ? "is-active" : ""
      }`}
    >
      <span className="sign-slash slash-1" />
      <span className="sign-slash slash-2" />
      <div className="sign-plate">
        <span className="sign-text">{label}</span>
      </div>
    </div>
  );
};

/* =========================================================
   3. 3D COMET TILT CARD (WITH CLEAN FALLBACK & SCROLL-SAFE)
   ========================================================= */
const CometTiltCard = ({ item, side, isArcHovered }) => {
  const hitboxRef = useRef(null);
  const cardRef = useRef(null);
  const sheenRef = useRef(null);
  const [isInteracting, setIsInteracting] = useState(false);
  const [imgFailed, setImgFailed] = useState(false);

  useEffect(() => {
    setImgFailed(false);
  }, [item.id, item.image]);

  const defaultRotateY = side === "left" ? 10 : -10;
  const defaultRotateX = 4;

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
        )}% ${s.glareY.toFixed(1)}%, rgba(251, 37, 118, 0.26), transparent 65%)`;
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
    // Only tilt via hover on mouse/pen so mobile touch scrolls effortlessly
    if (e.pointerType === "touch" || !hitboxRef.current) return;
    setIsInteracting(true);

    const rect = hitboxRef.current.getBoundingClientRect();
    const x = Math.max(0, Math.min(1, (e.clientX - rect.left) / rect.width));
    const y = Math.max(0, Math.min(1, (e.clientY - rect.top) / rect.height));

    animStateRef.current.targetY = (x - 0.5) * 24;
    animStateRef.current.targetX = (0.5 - y) * 20;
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
      className="comet-perspective-wrapper"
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
              <div className="fallback-grid-pattern" />
              <span className="fallback-code">{item.code}</span>
              <span className="fallback-title">{item.title}</span>
              <span className="fallback-sub">{item.subtitle}</span>
            </div>
          )}

          <div className="comet-top-badge">{item.tag}</div>

          <div className="comet-hover-drawer">
            <span className="comet-drawer-sub">{item.subtitle}</span>
            <span className="comet-drawer-cta">OPEN EVENT →</span>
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
   4. WHEEL / DRAG / SWIPE / KEYBOARD ARC CAROUSEL COLUMN
   ========================================================= */
const ShowcaseColumn = ({ columnData, sideOverride, isCompactViewport }) => {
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
      const opacity = absOffset === 0 ? 1 : absOffset === 1 ? 0.48 : 0;

      return {
        transform: `translate3d(calc(-50% + ${translateX}px), ${translateY}px, 0) rotate(${rotateDeg}deg)`,
        opacity,
        pointerEvents: absOffset > 1 ? "none" : "auto",
        zIndex: 10 - absOffset,
      };
    }

    const verticalSpacing = 58;
    const curveShift = Math.min(absOffset * absOffset * 5, 22);
    const translateX = isRight ? curveShift : -curveShift;
    const translateY = offset * verticalSpacing;
    const rotateDeg = isRight ? -offset * 6.5 : offset * 6.5;

    const opacity =
      absOffset === 0
        ? 1
        : absOffset === 1
        ? 0.55
        : absOffset === 2
        ? 0.25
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
      />

      <div className="column-stage">
        <CometTiltCard
          item={activeItem}
          side={side}
          isArcHovered={isColumnHovered}
        />

        <div
          className="arc-track"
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
                      <span className="arc-arrow">▸</span>
                    )}
                    <div className="arc-node-text">
                      <span className="arc-node-title">{item.title}</span>
                      {isActive && (
                        <span className="arc-node-subtitle">{item.subtitle}</span>
                      )}
                    </div>
                    {isRight && !isCompactViewport && isActive && (
                      <span className="arc-arrow">◂</span>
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
   5. MAIN EXPORTED SECTION
   ========================================================= */
export default function ArcShowcaseSection({
  workshops,
  competitions,
  viewMore = { label: "VIEW MORE", link: "/events" },
}) {
  const sectionRef = useRef(null);
  const [hasEntered, setHasEntered] = useState(false);
  const [isInViewport, setIsInViewport] = useState(true);
  const [isCompactViewport, setIsCompactViewport] = useState(false);
  const pointerRef = useRef({ x: 0, y: 0, lastMove: 0 });

  useEffect(() => {
    const checkViewport = () => {
      setIsCompactViewport(window.innerWidth <= 1024);
    };
    checkViewport();
    window.addEventListener("resize", checkViewport);

    // Guarantee reveal even if IntersectionObserver is delayed on mobile browsers
    const fallbackTimer = setTimeout(() => setHasEntered(true), 250);

    const observer = new IntersectionObserver(
      ([entry]) => {
        setIsInViewport(entry.isIntersecting);
        if (entry.isIntersecting) {
          setHasEntered(true);
        }
      },
      { threshold: 0.01 }
    );

    if (sectionRef.current) observer.observe(sectionRef.current);

    return () => {
      window.removeEventListener("resize", checkViewport);
      clearTimeout(fallbackTimer);
      observer.disconnect();
    };
  }, []);

  const handleSectionPointerMove = (e) => {
    if (e.pointerType === "touch" || !sectionRef.current) return;
    const rect = sectionRef.current.getBoundingClientRect();
    const nx = ((e.clientX - rect.left) / rect.width) * 2 - 1;
    const ny = -(((e.clientY - rect.top) / rect.height) * 2 - 1);
    pointerRef.current = { x: nx, y: ny, lastMove: performance.now() };
  };

  return (
    <section
      ref={sectionRef}
      className={`fest-events-viewport ${hasEntered ? "section-entered" : ""}`}
      onPointerMove={handleSectionPointerMove}
    >
      <div className="vice-sunset-aura" aria-hidden="true" />
      <div className="section-entry-horizon" aria-hidden="true" />

      <div className="retro-grid-stage" aria-hidden="true">
        <div className="retro-grid-plane" />
        <div className="retro-grid-horizon-fade" />
      </div>

      <div className="fest-foreground-layer">
        <div className="fest-dual-grid">
          <ShowcaseColumn
            columnData={workshops}
            sideOverride="left"
            isCompactViewport={isCompactViewport}
          />

          {/* Render R3F Drone on Desktop Only for Instant Mobile Load & Smooth Scroll */}
          {!isCompactViewport && (
            <CenterDroneStage
              pointerRef={pointerRef}
              isInViewport={isInViewport}
            />
          )}

          <ShowcaseColumn
            columnData={competitions}
            sideOverride="right"
            isCompactViewport={isCompactViewport}
          />
        </div>

        <footer className="fest-bottom-bar">
          <a href={viewMore.link} className="street-sign-btn">
            <span className="sign-slash slash-1" />
            <span className="sign-slash slash-2" />
            <span className="sign-btn-plate">
              <span>{viewMore.label}</span>
              <span className="btn-icon">↗</span>
            </span>
          </a>
        </footer>
      </div>
    </section>
  );
}
import React, { useCallback, useEffect, useMemo, useRef, useState } from 'react';
import { Link } from 'react-router-dom';
import gsap from 'gsap';
import { ScrollTrigger } from 'gsap/ScrollTrigger';
import Lenis from 'lenis';
import { createBeTheChangeGame, GOAL_TRASH, GOAL_TREES } from './game/beTheChangeEngine';
import './ThemeSection.css';
import themeData from './themeConfig.json';

gsap.registerPlugin(ScrollTrigger);
ScrollTrigger.config({ ignoreMobileResize: true });

const SCATTER_PRESETS = [
  { x: -175, y: -110, z: -320, rot: -32, rotX: 22, rotY: -26 },
  { x: -90, y: 135, z: -320, rot: 26, rotX: -24, rotY: 20 },
  { x: 42, y: -155, z: -320, rot: -36, rotX: 28, rotY: 22 },
  { x: -35, y: 160, z: -320, rot: 38, rotX: -20, rotY: -28 },
  { x: 120, y: -125, z: -320, rot: -24, rotX: 26, rotY: 30 },
  { x: 185, y: 110, z: -320, rot: 30, rotX: -30, rotY: -20 },
];

const DEFAULT_CONSOLE_ASSETS = {
  consoleWebp: '/handheld/console-body.webp',
  joystickInnerWebp: '/handheld/joystick-inner.webp',
  joystickOuterWebp: '/handheld/joystick-outer.webp',
  actionButtonWebp: '/handheld/action-button.webp',
};

const clamp01 = (v) => (v < 0 ? 0 : v > 1 ? 1 : v);

// Integrated "BE THE CHANGE" Neon Particle Field
function createChangeParticles(w, h, count) {
  return Array.from({ length: count }, () => ({
    x: Math.random() * w,
    y: Math.random() * h,
    vx: 14 + Math.random() * 24,
    vy: -(10 + Math.random() * 22),
    r: 1.1 + Math.random() * 2.1,
    phase: Math.random() * Math.PI * 2,
    hueIdx: Math.floor(Math.random() * 3),
    spark: 0,
  }));
}

function drawChangeParticles(ctx, particles, w, h, dt, t, mx, my, cleanRatio) {
  ctx.globalCompositeOperation = 'source-over';
  ctx.fillStyle = '#040406';
  ctx.fillRect(0, 0, w, h);

  const isEco = cleanRatio > 0.5;
  const g1 = ctx.createRadialGradient(w * 0.24, h * 0.48, 10, w * 0.24, h * 0.48, w * 0.32);
  g1.addColorStop(0, isEco ? 'rgba(92, 225, 160, 0.08)' : 'rgba(255, 90, 110, 0.09)');
  g1.addColorStop(1, 'rgba(4, 4, 6, 0)');
  ctx.fillStyle = g1;
  ctx.fillRect(0, 0, w, h);

  const g2 = ctx.createRadialGradient(w * 0.72, h * 0.52, 10, w * 0.72, h * 0.52, w * 0.36);
  g2.addColorStop(0, isEco ? 'rgba(42, 188, 214, 0.1)' : 'rgba(98, 40, 245, 0.12)');
  g2.addColorStop(1, 'rgba(4, 4, 6, 0)');
  ctx.fillStyle = g2;
  ctx.fillRect(0, 0, w, h);

  const cursorX = mx * w;
  const cursorY = my * h;
  const catalystR = Math.min(w, h) * 0.24;

  ctx.globalCompositeOperation = 'lighter';

  for (let i = 0; i < particles.length; i++) {
    const p = particles[i];

    p.x += (p.vx + Math.sin(t * 0.9 + p.phase) * 8) * dt;
    p.y += (p.vy + Math.cos(t * 0.7 + p.phase) * 6) * dt;

    if (p.x > w + 16) {
      p.x = -12;
      p.y = Math.random() * h;
      p.spark = 0;
    }
    if (p.y < -16) {
      p.y = h + 12;
      p.x = Math.random() * w;
      p.spark = 0;
    }

    const dx = p.x - cursorX;
    const dy = p.y - cursorY;
    const dist = Math.hypot(dx, dy);

    if (dist < catalystR) {
      const pull = (1 - dist / catalystR) * 0.9;
      p.spark = Math.min(1, p.spark + dt * 3.8);
      p.x += (dx / Math.max(dist, 1)) * pull * 28 * dt;
      p.y += (dy / Math.max(dist, 1)) * pull * 28 * dt;
    } else {
      const stageIgnition = clamp01((p.x / w - 0.18) / 0.55);
      p.spark += (stageIgnition - p.spark) * dt * 1.6;
    }

    const flicker = 0.72 + 0.28 * Math.sin(t * 3.2 + p.phase);
    const s = p.spark;

    let r, g, b;
    if (isEco) {
      const cols = [
        [92, 225, 160],
        [42, 188, 214],
        [156, 255, 210],
      ];
      [r, g, b] = cols[p.hueIdx];
    } else {
      const cols = [
        [255, 92, 118],
        [232, 50, 156],
        [124, 72, 255],
      ];
      [r, g, b] = cols[p.hueIdx];
    }

    const cr = Math.round(110 + (r - 110) * s);
    const cg = Math.round(102 + (g - 102) * s);
    const cb = Math.round(128 + (b - 128) * s);
    const alpha = (0.22 + s * 0.68) * flicker;

    ctx.strokeStyle = `rgba(${cr}, ${cg}, ${cb}, ${(alpha * 0.42).toFixed(3)})`;
    ctx.lineWidth = p.r * 0.85;
    ctx.beginPath();
    ctx.moveTo(p.x, p.y);
    ctx.lineTo(p.x - p.vx * 0.14, p.y - p.vy * 0.14);
    ctx.stroke();

    const haloR = p.r * (3.2 + s * 2.2);
    const halo = ctx.createRadialGradient(p.x, p.y, 0, p.x, p.y, haloR);
    halo.addColorStop(0, `rgba(${cr}, ${cg}, ${cb}, ${(alpha * 0.55).toFixed(3)})`);
    halo.addColorStop(1, `rgba(${cr}, ${cg}, ${cb}, 0)`);
    ctx.fillStyle = halo;
    ctx.beginPath();
    ctx.arc(p.x, p.y, haloR, 0, Math.PI * 2);
    ctx.fill();

    ctx.fillStyle = `rgba(255, 250, 255, ${(alpha * 0.92).toFixed(3)})`;
    ctx.beginPath();
    ctx.arc(p.x, p.y, p.r * 0.65, 0, Math.PI * 2);
    ctx.fill();
  }

  ctx.globalCompositeOperation = 'source-over';
}

const ThemeSection = () => {
  const prefix = themeData.prefix || 'BE THE';
  const word = themeData.word || 'CHANGE';
  const letters = useMemo(() => word.split(''), [word]);

  const consoleAssets = {
    consoleWebp: themeData.deviceAssets?.consoleWebp || DEFAULT_CONSOLE_ASSETS.consoleWebp,
    joystickInnerWebp:
      themeData.deviceAssets?.joystickInnerWebp || DEFAULT_CONSOLE_ASSETS.joystickInnerWebp,
    joystickOuterWebp:
      themeData.deviceAssets?.joystickOuterWebp || DEFAULT_CONSOLE_ASSETS.joystickOuterWebp,
    actionButtonWebp:
      themeData.deviceAssets?.actionButtonWebp || DEFAULT_CONSOLE_ASSETS.actionButtonWebp,
  };

  // DOM Refs
  const sectionRef = useRef(null);
  const stageContentRef = useRef(null);
  const fluidCanvasRef = useRef(null);
  const ambientGlowRef = useRef(null);
  const gameCanvasRef = useRef(null);

  // Unified Title Refs
  const titleSlotRef = useRef(null);
  const titleMoverRef = useRef(null);
  const prefixRef = useRef(null);
  const wordPunchRef = useRef(null);
  const letterSlotRefs = useRef([]);
  const thinCopyRefs = useRef([]);
  const coralCopyRefs = useRef([]);
  const neonCopyRefs = useRef([]);
  const flashRef = useRef(null);

  // Editorial & Handheld Refs
  const editorialBodyRef = useRef(null);
  const deviceEntranceRef = useRef(null);
  const deviceTiltRef = useRef(null);
  const playBtnRef = useRef(null);

  // Interactive Custom Console Layer Refs
  const consoleKnobRef = useRef(null);
  const portraitKnobRef = useRef(null);
  const actionHitboxRef = useRef(null);
  const portraitActionBtnRef = useRef(null);

  // Lock-In Scroll Indicator Refs
  const scrollDockRef = useRef(null);
  const scrollPctRef = useRef(null);
  const scrollFillRef = useRef(null);

  // Runtime Refs
  const lenisRef = useRef(null);
  const gameEngineRef = useRef(null);
  const isInViewRef = useRef(false);
  const isPlayingRef = useRef(false);
  const isIgnitedRef = useRef(false);
  const cleanRatioRef = useRef(0);
  const prevProgressRef = useRef(0);
  const lockInFiredRef = useRef(false);
  const pushedHistoryRef = useRef(false);
  const savedScrollYRef = useRef(0);

  // Analog Joystick + Keyboard State
  const joyDragRef = useRef({ active: false, pointerId: null, cx: 0, cy: 0, maxR: 40 });
  const keyDirRef = useRef({ up: false, down: false, left: false, right: false });

  // 2.5D Tilt + Mouse Position for Particle Catalyst
  const tiltTargetRef = useRef({ rx: -2, ry: -5 });
  const tiltCurrentRef = useRef({ rx: -2, ry: -5 });
  const mouseTargetRef = useRef({ x: 0.5, y: 0.5 });
  const mouseCurrentRef = useRef({ x: 0.5, y: 0.5 });
  const dragStartRef = useRef(null);

  // React UI State
  const [isPlaying, setIsPlaying] = useState(false);
  const [isMobilePlay, setIsMobilePlay] = useState(false);
  const [isIgnited, setIsIgnited] = useState(false);
  const [hasPlayedOnce, setHasPlayedOnce] = useState(false);
  const [isTouchDevice, setIsTouchDevice] = useState(false);
  const [actionPressed, setActionPressed] = useState(false);
  const [hud, setHud] = useState({
    trash: 0,
    totalTrash: GOAL_TRASH,
    trees: 0,
    totalTrees: GOAL_TREES,
    phase: 'clean',
    air: 50,
    score: 0,
    cleanRatio: 0,
    factoryFixed: false,
    state: 'start',
    targetKind: null,
  });
  const [prefersReducedMotion, setPrefersReducedMotion] = useState(() =>
    typeof window !== 'undefined'
      ? window.matchMedia('(prefers-reduced-motion: reduce)').matches
      : false
  );

  const gameWon = hud.factoryFixed;

  const applyJoystickVisual = useCallback((nx, ny) => {
    if (consoleKnobRef.current) {
      consoleKnobRef.current.style.transform = `translate3d(${(nx * 2.2).toFixed(2)}%, ${(
        ny * 3.9
      ).toFixed(2)}%, 0)`;
    }
    if (portraitKnobRef.current) {
      portraitKnobRef.current.style.transform = `translate3d(${(nx * 26).toFixed(1)}px, ${(
        ny * 26
      ).toFixed(1)}px, 0)`;
    }
  }, []);

  const resetControls = useCallback(() => {
    keyDirRef.current = { up: false, down: false, left: false, right: false };
    joyDragRef.current.active = false;
    joyDragRef.current.pointerId = null;
    setActionPressed(false);
    applyJoystickVisual(0, 0);
    const engine = gameEngineRef.current;
    if (engine) {
      engine.setVirtualDir('up', false);
      engine.setVirtualDir('down', false);
      engine.setVirtualDir('left', false);
      engine.setVirtualDir('right', false);
      engine.setVirtualAction(false);
    }
  }, [applyJoystickVisual]);

  useEffect(() => {
    if (typeof window === 'undefined') return;
    setIsTouchDevice(window.matchMedia('(pointer: coarse)').matches);

    const mq = window.matchMedia('(prefers-reduced-motion: reduce)');
    const onChange = (e) => setPrefersReducedMotion(e.matches);
    mq.addEventListener('change', onChange);
    return () => mq.removeEventListener('change', onChange);
  }, []);

  useEffect(() => {
    const el = sectionRef.current;
    if (!el) return;

    const io = new IntersectionObserver(
      ([entry]) => {
        const visible = entry.isIntersecting;
        isInViewRef.current = visible;
        el.classList.toggle('is-offscreen', !visible);

        if (gameEngineRef.current && !isPlayingRef.current) {
          if (visible) gameEngineRef.current.resume();
          else gameEngineRef.current.pause();
        }
      },
      { rootMargin: '140px 0px', threshold: 0.01 }
    );

    io.observe(el);
    return () => io.disconnect();
  }, []);

  useEffect(() => {
    const canvas = gameCanvasRef.current;
    if (!canvas) return;

    const engine = createBeTheChangeGame(canvas, {
      onStateChange: (next) => {
        cleanRatioRef.current = next.cleanRatio;
        setHud(next);
      },
    });

    gameEngineRef.current = engine;
    if (!isInViewRef.current) engine.pause();

    return () => {
      engine.destroy();
      gameEngineRef.current = null;
    };
  }, []);

  const enterPlayMode = useCallback(() => {
    if (isPlayingRef.current) return;
    isPlayingRef.current = true;
    savedScrollYRef.current = window.scrollY || window.pageYOffset || 0;

    const useMobileShell = isTouchDevice || window.innerWidth <= 860;
    setIsMobilePlay(useMobileShell);
    setIsPlaying(true);
    setHasPlayedOnce(true);

    lenisRef.current?.stop();
    document.body.style.overflow = 'hidden';
    tiltTargetRef.current = { rx: 0, ry: 0 };

    if (typeof window !== 'undefined' && !pushedHistoryRef.current) {
      try {
        window.history.pushState({ vidyutGameActive: true }, '');
        pushedHistoryRef.current = true;
      } catch {
        // Ignore
      }
    }

    const engine = gameEngineRef.current;
    if (engine) {
      engine.setZoomMode?.(useMobileShell);
      const cur = engine.getState().state;
      if (cur === 'start' || cur === 'lost' || cur === 'end') {
        engine.start();
      } else {
        engine.resume();
      }
    }
  }, [isTouchDevice]);

  const exitPlayMode = useCallback(
    ({ fromPopState = false } = {}) => {
      if (!isPlayingRef.current) return;
      isPlayingRef.current = false;
      setIsPlaying(false);
      setIsMobilePlay(false);
      resetControls();

      gameEngineRef.current?.setZoomMode?.(false);
      gameEngineRef.current?.pause();
      document.body.style.overflow = '';
      tiltTargetRef.current = { rx: -2, ry: -5 };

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

      const savedY = savedScrollYRef.current;
      requestAnimationFrame(() => {
        window.scrollTo(0, savedY);
        lenisRef.current?.start();
        playBtnRef.current?.focus({ preventScroll: true });
      });
    },
    [resetControls]
  );

  useEffect(() => {
    const syncKeyboardJoystick = () => {
      const d = keyDirRef.current;
      let kx = (d.right ? 1 : 0) - (d.left ? 1 : 0);
      let ky = (d.down ? 1 : 0) - (d.up ? 1 : 0);
      if (kx && ky) {
        kx *= 0.707;
        ky *= 0.707;
      }
      applyJoystickVisual(kx, ky);
    };

    const handleKeyDown = (e) => {
      if (!isPlayingRef.current) return;
      const k = e.key.toLowerCase();

      if (k === 'escape') {
        e.preventDefault();
        exitPlayMode();
        return;
      }

      if ([' ', 'arrowup', 'arrowdown', 'arrowleft', 'arrowright'].includes(k)) {
        e.preventDefault();
      }

      if (k === 'arrowup' || k === 'w') keyDirRef.current.up = true;
      if (k === 'arrowdown' || k === 's') keyDirRef.current.down = true;
      if (k === 'arrowleft' || k === 'a') keyDirRef.current.left = true;
      if (k === 'arrowright' || k === 'd') keyDirRef.current.right = true;
      if (k === ' ') setActionPressed(true);
      syncKeyboardJoystick();

      if (!e.repeat) {
        gameEngineRef.current?.setKey(k, true);
      }
    };

    const handleKeyUp = (e) => {
      if (!isPlayingRef.current) return;
      const k = e.key.toLowerCase();
      if (k === 'arrowup' || k === 'w') keyDirRef.current.up = false;
      if (k === 'arrowdown' || k === 's') keyDirRef.current.down = false;
      if (k === 'arrowleft' || k === 'a') keyDirRef.current.left = false;
      if (k === 'arrowright' || k === 'd') keyDirRef.current.right = false;
      if (k === ' ') setActionPressed(false);
      syncKeyboardJoystick();

      gameEngineRef.current?.setKey(k, false);
    };

    const handlePopState = () => {
      if (isPlayingRef.current) exitPlayMode({ fromPopState: true });
    };

    window.addEventListener('keydown', handleKeyDown, { passive: false });
    window.addEventListener('keyup', handleKeyUp);
    window.addEventListener('popstate', handlePopState);
    return () => {
      window.removeEventListener('keydown', handleKeyDown);
      window.removeEventListener('keyup', handleKeyUp);
      window.removeEventListener('popstate', handlePopState);
    };
  }, [applyJoystickVisual, exitPlayMode]);

  useEffect(() => {
    return () => {
      document.body.style.overflow = '';
      lenisRef.current?.start();
    };
  }, []);

  const updateJoystickFromPointer = useCallback(
    (clientX, clientY) => {
      const drag = joyDragRef.current;
      if (!drag.active) return;

      const dx = clientX - drag.cx;
      const dy = clientY - drag.cy;
      const dist = Math.hypot(dx, dy);
      const clamped = Math.min(dist, drag.maxR);
      const ang = Math.atan2(dy, dx);
      const nx = dist > 0.01 ? (Math.cos(ang) * clamped) / drag.maxR : 0;
      const ny = dist > 0.01 ? (Math.sin(ang) * clamped) / drag.maxR : 0;

      applyJoystickVisual(nx, ny);

      const engine = gameEngineRef.current;
      if (engine) {
        const dead = 0.22;
        engine.setVirtualDir('left', nx < -dead);
        engine.setVirtualDir('right', nx > dead);
        engine.setVirtualDir('up', ny < -dead);
        engine.setVirtualDir('down', ny > dead);
      }
    },
    [applyJoystickVisual]
  );

  const handleJoystickPointerDown = (e) => {
    e.preventDefault();
    e.stopPropagation();

    if (!isPlayingRef.current) {
      enterPlayMode();
      return;
    }

    const rect = e.currentTarget.getBoundingClientRect();
    joyDragRef.current = {
      active: true,
      pointerId: e.pointerId,
      cx: rect.left + rect.width / 2,
      cy: rect.top + rect.height / 2,
      maxR: Math.max(24, Math.min(rect.width, rect.height) * 0.42),
    };

    try {
      e.currentTarget.setPointerCapture(e.pointerId);
    } catch {
      // Ignore
    }

    updateJoystickFromPointer(e.clientX, e.clientY);
  };

  const handleJoystickPointerMove = (e) => {
    if (!joyDragRef.current.active || e.pointerId !== joyDragRef.current.pointerId) return;
    e.preventDefault();
    updateJoystickFromPointer(e.clientX, e.clientY);
  };

  const handleJoystickPointerEnd = (e) => {
    if (!joyDragRef.current.active || e.pointerId !== joyDragRef.current.pointerId) return;
    joyDragRef.current.active = false;
    joyDragRef.current.pointerId = null;
    applyJoystickVisual(0, 0);
    const engine = gameEngineRef.current;
    if (engine) {
      engine.setVirtualDir('up', false);
      engine.setVirtualDir('down', false);
      engine.setVirtualDir('left', false);
      engine.setVirtualDir('right', false);
    }
  };

  const bindActionButton = () => ({
    onPointerDown: (e) => {
      e.preventDefault();
      e.stopPropagation();
      if (!isPlayingRef.current) {
        enterPlayMode();
        return;
      }
      try {
        e.currentTarget.setPointerCapture(e.pointerId);
      } catch {
        // Ignore
      }
      setActionPressed(true);
      gameEngineRef.current?.setVirtualAction(true);
    },
    onPointerUp: (e) => {
      e.stopPropagation();
      setActionPressed(false);
      gameEngineRef.current?.setVirtualAction(false);
    },
    onPointerCancel: () => {
      setActionPressed(false);
      gameEngineRef.current?.setVirtualAction(false);
    },
    onLostPointerCapture: () => {
      setActionPressed(false);
      gameEngineRef.current?.setVirtualAction(false);
    },
  });

  // Unified requestAnimationFrame Loop (Lenis + Sharp Neon Particle Field + Game Engine + 2.5D Tilt)
  useEffect(() => {
    const fCanvas = fluidCanvasRef.current;
    const fCtx = fCanvas ? fCanvas.getContext('2d') : null;
    let cw = window.innerWidth;
    let ch = window.innerHeight;
    let particles = createChangeParticles(cw, ch, cw <= 768 ? 42 : 85);

    const resizeParticles = () => {
      if (!fCanvas || !fCtx) return;
      cw = window.innerWidth;
      ch = window.innerHeight;
      const dpr = Math.min(window.devicePixelRatio || 1, 1.5);
      fCanvas.width = cw * dpr;
      fCanvas.height = ch * dpr;
      fCtx.setTransform(dpr, 0, 0, dpr, 0, 0);
      particles = createChangeParticles(cw, ch, cw <= 768 ? 42 : 85);
    };
    resizeParticles();
    window.addEventListener('resize', resizeParticles);

    let ownsLenis = false;
    if (!prefersReducedMotion && typeof window !== 'undefined') {
      if (window.__vidyutLenisInstance) {
        lenisRef.current = window.__vidyutLenisInstance;
      } else {
        const lenis = new Lenis({
          lerp: 0.085,
          smoothWheel: true,
          wheelMultiplier: 0.95,
        });
        window.__vidyutLenisInstance = lenis;
        lenisRef.current = lenis;
        lenis.on('scroll', ScrollTrigger.update);
        ownsLenis = true;
      }
    }

    let lastTime = performance.now();
    let fluidT = 0;

    const masterTick = (gsapTime) => {
      const now = performance.now();
      const dt = Math.min(0.05, (now - lastTime) / 1000);
      lastTime = now;

      if (ownsLenis && lenisRef.current) {
        lenisRef.current.raf(gsapTime * 1000);
      }

      if (!isInViewRef.current && !isPlayingRef.current) return;

      const mc = mouseCurrentRef.current;
      const mt = mouseTargetRef.current;
      mc.x += (mt.x - mc.x) * 0.1;
      mc.y += (mt.y - mc.y) * 0.1;

      if (fCtx && !isPlayingRef.current) {
        if (!prefersReducedMotion) fluidT += dt;
        drawChangeParticles(
          fCtx,
          particles,
          cw,
          ch,
          prefersReducedMotion ? 0 : dt,
          fluidT,
          mc.x,
          mc.y,
          cleanRatioRef.current
        );
      }

      if (deviceTiltRef.current && !prefersReducedMotion) {
        if (isPlayingRef.current) {
          deviceTiltRef.current.style.transform = 'none';
        } else {
          const cur = tiltCurrentRef.current;
          const tgt = tiltTargetRef.current;
          cur.rx += (tgt.rx - cur.rx) * 0.085;
          cur.ry += (tgt.ry - cur.ry) * 0.085;
          deviceTiltRef.current.style.transform = `perspective(1200px) rotateX(${cur.rx.toFixed(
            2
          )}deg) rotateY(${cur.ry.toFixed(2)}deg)`;
        }
      }

      if (gameEngineRef.current) {
        gameEngineRef.current.step(dt);
        if (isPlayingRef.current && gameEngineRef.current.getHoldProgress) {
          const hp = gameEngineRef.current.getHoldProgress().toFixed(3);
          actionHitboxRef.current?.style.setProperty('--hold-p', hp);
          portraitActionBtnRef.current?.style.setProperty('--hold-p', hp);
        }
      }
    };

    gsap.ticker.add(masterTick);
    gsap.ticker.lagSmoothing(0);

    return () => {
      gsap.ticker.remove(masterTick);
      window.removeEventListener('resize', resizeParticles);
      if (ownsLenis && lenisRef.current) {
        lenisRef.current.destroy();
        window.__vidyutLenisInstance = null;
        lenisRef.current = null;
      }
    };
  }, [prefersReducedMotion]);

  const fireLockInImpact = useCallback(() => {
    if (!wordPunchRef.current || !flashRef.current) return;

    const tl = gsap.timeline();
    tl.to(wordPunchRef.current, { scale: 1.04, duration: 0.16, ease: 'power2.out' }, 0)
      .to(wordPunchRef.current, { scale: 1, duration: 0.42, ease: 'power2.inOut' }, 0.16)
      .fromTo(flashRef.current, { opacity: 0 }, { opacity: 0.58, duration: 0.14, ease: 'power2.out' }, 0)
      .to(flashRef.current, { opacity: 0, duration: 0.55, ease: 'power2.inOut' }, 0.14);
  }, []);

  // GSAP ScrollTrigger Choreography (1:1 Lenis Sync)
  useEffect(() => {
    const section = sectionRef.current;
    if (!section) return;

    if (prefersReducedMotion) {
      isIgnitedRef.current = true;
      setIsIgnited(true);
      gameEngineRef.current?.setVeil(1);
      return;
    }

    const ctx = gsap.context(() => {
      const slots = letterSlotRefs.current.filter(Boolean);
      const thins = thinCopyRefs.current.filter(Boolean);
      const corals = coralCopyRefs.current.filter(Boolean);
      const neons = neonCopyRefs.current.filter(Boolean);

      const getCenterMetrics = () => {
        const secRect = section.getBoundingClientRect();
        const slotRect = titleSlotRef.current
          ? titleSlotRef.current.getBoundingClientRect()
          : { left: secRect.left, top: secRect.top, width: 420, height: 110 };
        const dx = secRect.left + secRect.width / 2 - (slotRect.left + slotRect.width / 2);
        const dy = secRect.top + secRect.height / 2 - (slotRect.top + slotRect.height / 2);
        const maxScale = (secRect.width * 0.84) / Math.max(slotRect.width, 1);
        const targetScale = window.innerWidth <= 960 ? Math.min(1.24, maxScale) : Math.min(1.66, maxScale);
        return { dx, dy, scale: Math.max(1.06, targetScale) };
      };

      const isMobileNow = () => window.innerWidth <= 960;
      const scatterScale = () => Math.min(1, window.innerWidth / 960);

      gsap.set(stageContentRef.current, { opacity: 0 });
      gsap.set(prefixRef.current, { opacity: 0, y: 12 });
      gsap.set(wordPunchRef.current, { scale: 1 });
      gsap.set(flashRef.current, { opacity: 0 });
      gsap.set(ambientGlowRef.current, { opacity: 0 });
      gsap.set(editorialBodyRef.current, { opacity: 0, y: 24, pointerEvents: 'none' });
      gsap.set(scrollDockRef.current, { opacity: 0 });

      const entryTl = gsap.timeline({
        scrollTrigger: {
          trigger: section,
          start: 'top 85%',
          end: 'top top',
          scrub: true,
        },
      });

      entryTl
        .to(stageContentRef.current, { opacity: 1, ease: 'none', duration: 0.85 }, 0)
        .to(prefixRef.current, { opacity: 1, y: 0, ease: 'none', duration: 0.85 }, 0.1)
        .to(scrollDockRef.current, { opacity: 1, ease: 'none', duration: 0.35 }, 0.05);

      const tl = gsap.timeline({
        scrollTrigger: {
          trigger: section,
          start: 'top top',
          end: () => (window.innerWidth <= 768 ? '+=145%' : '+=300%'),
          pin: true,
          scrub: true,
          anticipatePin: 1,
          invalidateOnRefresh: true,
          onToggle: (self) => {
            section.classList.toggle('is-pinned', self.isActive);
          },
          onUpdate: (self) => {
            const p = self.progress;
            const prev = prevProgressRef.current;

            if (prev < 0.31 && p >= 0.31 && !lockInFiredRef.current) {
              lockInFiredRef.current = true;
              isIgnitedRef.current = true;
              setIsIgnited(true);
              fireLockInImpact();
            } else if (p < 0.27 && lockInFiredRef.current) {
              lockInFiredRef.current = false;
              isIgnitedRef.current = false;
              setIsIgnited(false);
            }

            const veilP = clamp01(p / 0.66);
            gameEngineRef.current?.setVeil(veilP);

            const lockP = clamp01(p / 0.31);
            const pct = Math.round(lockP * 100);
            if (scrollFillRef.current) {
              scrollFillRef.current.style.transform = `scaleX(${lockP.toFixed(3)})`;
            }
            if (scrollPctRef.current) {
              scrollPctRef.current.textContent = `${pct}%`;
            }

            prevProgressRef.current = p;
          },
        },
      });

      const count = slots.length;
      const letterDur = 0.14;
      const staggerStep = count > 1 ? (0.3 - letterDur) / (count - 1) : 0;

      slots.forEach((slot, i) => {
        const preset = SCATTER_PRESETS[i % SCATTER_PRESETS.length];
        const startAt = i * staggerStep;

        tl.fromTo(
          slot,
          {
            x: () => preset.x * scatterScale(),
            y: () => preset.y * scatterScale(),
            z: () => preset.z * scatterScale(),
            rotation: preset.rot,
            rotationX: preset.rotX,
            rotationY: preset.rotY,
            opacity: 0.22,
          },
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

        tl.fromTo(
          thins[i],
          { opacity: 1 },
          { opacity: 0, duration: letterDur * 0.7, ease: 'power2.inOut' },
          startAt + letterDur * 0.24
        );

        tl.fromTo(
          corals[i],
          { opacity: 0 },
          { opacity: 1, duration: letterDur * 0.7, ease: 'power2.inOut' },
          startAt + letterDur * 0.24
        );

        gsap.set(neons[i], { opacity: 0 });
      });

      tl.to(corals, { opacity: 0, duration: 0.12, ease: 'power2.inOut' }, 0.31)
        .to(neons, { opacity: 1, duration: 0.12, ease: 'power2.inOut' }, 0.31)
        .to(ambientGlowRef.current, { opacity: 1, duration: 0.24, ease: 'power2.out' }, 0.31)
        .fromTo(
          titleMoverRef.current,
          {
            x: () => getCenterMetrics().dx,
            y: () => getCenterMetrics().dy,
            scale: () => getCenterMetrics().scale,
          },
          {
            x: 0,
            y: 0,
            scale: 1,
            duration: 0.18,
            ease: 'power3.inOut',
          },
          0.33
        )
        .fromTo(
          deviceEntranceRef.current,
          {
            opacity: 0,
            x: () => (isMobileNow() ? 0 : 84),
            y: () => (isMobileNow() ? 42 : 18),
            scale: 0.94,
            pointerEvents: 'none',
          },
          {
            opacity: 1,
            x: 0,
            y: 0,
            scale: 1,
            pointerEvents: 'auto',
            duration: 0.18,
            ease: 'power3.out',
          },
          0.46
        )
        .to(
          editorialBodyRef.current,
          {
            opacity: 1,
            y: 0,
            pointerEvents: 'auto',
            duration: 0.16,
            ease: 'power3.out',
          },
          0.49
        )
        .to({}, { duration: 0.26 }, 0.64)
        .to(scrollDockRef.current, { opacity: 0, y: 12, duration: 0.08, ease: 'power2.out' }, 0.33);
    }, section);

    return () => {
      section.classList.remove('is-pinned');
      ctx.revert();
    };
  }, [letters, prefersReducedMotion, fireLockInImpact]);

  const handleSectionPointerMove = (e) => {
    if (isPlayingRef.current || prefersReducedMotion) return;
    if (e.pointerType === 'touch') return;
    const rxNorm = e.clientX / Math.max(1, window.innerWidth);
    const ryNorm = e.clientY / Math.max(1, window.innerHeight);
    mouseTargetRef.current = { x: rxNorm, y: ryNorm };
    const nx = (rxNorm - 0.5) * 2;
    const ny = (ryNorm - 0.5) * 2;
    tiltTargetRef.current = {
      rx: -2 - ny * 5,
      ry: -4 + nx * 6,
    };
  };

  const handleSectionPointerLeave = () => {
    if (isPlayingRef.current) return;
    mouseTargetRef.current = { x: 0.5, y: 0.5 };
    tiltTargetRef.current = { rx: -2, ry: -5 };
  };

  const handleDeviceTouchStart = (e) => {
    if (isPlayingRef.current || e.target.closest('button')) return;
    const touch = e.touches?.[0];
    if (!touch) return;
    dragStartRef.current = { x: touch.clientX, y: touch.clientY };
  };

  const handleDeviceTouchMove = (e) => {
    if (!dragStartRef.current || isPlayingRef.current) return;
    const touch = e.touches?.[0];
    if (!touch) return;
    const dx = Math.max(-90, Math.min(90, touch.clientX - dragStartRef.current.x));
    const dy = Math.max(-90, Math.min(90, touch.clientY - dragStartRef.current.y));
    tiltTargetRef.current = {
      rx: -(dy / 90) * 6,
      ry: (dx / 90) * 6,
    };
  };

  const handleDeviceTouchEnd = () => {
    dragStartRef.current = null;
    if (!isPlayingRef.current) {
      tiltTargetRef.current = { rx: -2, ry: -5 };
    }
  };

  const trashDone = hud.trash >= hud.totalTrash;
  const treesDone = hud.trees >= hud.totalTrees;

  const actionButtonLabel =
    hud.targetKind === 'trash'
      ? 'PICK UP'
      : hud.targetKind === 'spot'
      ? 'HOLD\nPLANT'
      : hud.targetKind === 'filter'
      ? 'HOLD\nFILTER'
      : 'ACT';

  return (
    <div className={`vhh-seamless-bridge ${isPlaying ? 'is-playing' : ''}`}>
      <section
        ref={sectionRef}
        className={`vhh-section ${isIgnited ? 'is-ignited' : ''} ${
          isPlaying ? 'is-playing' : ''
        } ${isMobilePlay ? 'is-mobile-play' : ''} ${
          gameWon ? 'is-complete' : ''
        } ${prefersReducedMotion ? 'is-reduced-motion' : ''}`}
        onPointerMove={handleSectionPointerMove}
        onPointerLeave={handleSectionPointerLeave}
        aria-label={`${prefix} ${word} Interactive Experience`}
      >
        <div className="vhh-bg-entry-glow" aria-hidden="true" />

        {/* Sharp Neon Particle Transformation Field */}
        <div ref={ambientGlowRef} className="vhh-fluid-bg" aria-hidden="true">
          <canvas ref={fluidCanvasRef} className="vhh-fluid-canvas" />
        </div>

        <div ref={flashRef} className="vhh-flash-overlay" aria-hidden="true" />

        <div ref={stageContentRef} className="vhh-split-grid">
          <div className="vhh-editorial-col">
            <div ref={titleSlotRef} className="vhh-title-slot">
              <div ref={titleMoverRef} className="vhh-title-mover">
                <span ref={prefixRef} className="vhh-col-prefix">
                  {prefix}
                </span>

                <div ref={wordPunchRef} className="vhh-word-punch">
                  <h2 className="vhh-col-word" aria-label={word}>
                    {letters.map((char, idx) => (
                      <span
                        key={`${char}-${idx}`}
                        ref={(el) => (letterSlotRefs.current[idx] = el)}
                        className="vhh-letter-slot"
                        aria-hidden="true"
                      >
                        <span
                          ref={(el) => (thinCopyRefs.current[idx] = el)}
                          className="vhh-letter-copy vhh-copy-thin"
                        >
                          {char}
                        </span>
                        <span
                          ref={(el) => (coralCopyRefs.current[idx] = el)}
                          className="vhh-letter-copy vhh-copy-coral"
                        >
                          {char}
                        </span>
                        <span
                          ref={(el) => (neonCopyRefs.current[idx] = el)}
                          className="vhh-letter-copy vhh-copy-neon"
                        >
                          {char}
                        </span>
                      </span>
                    ))}
                  </h2>
                </div>
              </div>
            </div>

            <div ref={editorialBodyRef} className="vhh-editorial-body">
              <div className="vhh-story-block">
                <p className="vhh-story-paragraph">{themeData.paragraph}</p>
              </div>

              <button
                ref={playBtnRef}
                type="button"
                className="vhh-game-callout"
                onClick={enterPlayMode}
              >
                <span className="vhh-callout-title">
                  {hasPlayedOnce
                    ? themeData.resumeCtaTitle || 'RESUME GAME'
                    : themeData.gameCtaTitle || 'PLAY OUR GAME'}
                </span>
                <span className="vhh-callout-arrow" aria-hidden="true">
                  →
                </span>
              </button>
            </div>
          </div>

          <div
            ref={deviceEntranceRef}
            className="vhh-device-col"
            onTouchStart={handleDeviceTouchStart}
            onTouchMove={handleDeviceTouchMove}
            onTouchEnd={handleDeviceTouchEnd}
          >
            <div className={isPlaying && isMobilePlay ? 'vhh-mobile-handheld-shell' : 'vhh-play-inner'}>
              {isPlaying && (
                <div className="vhh-play-topbar">
                  <div className="vhh-play-hud-pill" aria-live="polite">
                    <span className={trashDone ? 'is-done' : ''}>
                      TRASH {hud.trash}/{hud.totalTrash}
                    </span>
                    <span className="vhh-sep">·</span>
                    <span className={treesDone ? 'is-done' : ''}>
                      TREES {hud.trees}/{hud.totalTrees}
                    </span>
                    <span className="vhh-sep">·</span>
                    <span>AIR {hud.air}%</span>
                  </div>

                  <button
                    type="button"
                    className="vhh-exit-btn"
                    onClick={() => exitPlayMode()}
                    aria-label="Exit Play Mode"
                  >
                    <span>{themeData.exitLabel || 'EXIT'}</span>
                    <span aria-hidden="true">✕</span>
                  </button>
                </div>
              )}

              <div ref={deviceTiltRef} className="vhh-handheld-tilt-rig">
                <div
                  className="vhh-device-glow glow-neon"
                  style={{ opacity: (1 - hud.cleanRatio * 0.85).toFixed(3) }}
                  aria-hidden="true"
                />
                <div
                  className="vhh-device-glow glow-clean"
                  style={{ opacity: (hud.cleanRatio * 0.95).toFixed(3) }}
                  aria-hidden="true"
                />

                <div className="vhh-custom-console">
                  <div className="vhh-screen-cutout">
                    <canvas
                      ref={gameCanvasRef}
                      className="vhh-game-canvas"
                      aria-label="Be The Change Pixel Game Screen"
                    />
                    <div className="vhh-glass-sheen" aria-hidden="true" />
                  </div>

                  <img
                    src={consoleAssets.consoleWebp}
                    alt=""
                    decoding="async"
                    draggable="false"
                    className="vhh-art-layer vhh-art-console"
                  />

                  <img
                    src={consoleAssets.joystickInnerWebp}
                    alt=""
                    decoding="async"
                    draggable="false"
                    className="vhh-art-layer vhh-art-joy-inner"
                  />

                  <img
                    ref={consoleKnobRef}
                    src={consoleAssets.joystickOuterWebp}
                    alt=""
                    decoding="async"
                    draggable="false"
                    className="vhh-art-layer vhh-art-joy-outer"
                  />

                  <img
                    src={consoleAssets.actionButtonWebp}
                    alt=""
                    decoding="async"
                    draggable="false"
                    className={`vhh-art-layer vhh-art-action ${actionPressed ? 'is-lit' : ''}`}
                  />

                  {!isPlaying && (
                    <button
                      type="button"
                      className="vhh-screen-play-overlay"
                      onClick={enterPlayMode}
                      aria-label="Play our game: Be The Change"
                    >
                      <span className="vhh-screen-play-badge">
                        <span aria-hidden="true">▶</span>
                        <span>{hasPlayedOnce ? 'RESUME' : 'PLAY'}</span>
                      </span>
                    </button>
                  )}

                  <div
                    className="vhh-joy-hitbox"
                    role="slider"
                    aria-label="Analog Joystick"
                    aria-valuemin={-1}
                    aria-valuemax={1}
                    aria-valuenow={0}
                    onPointerDown={handleJoystickPointerDown}
                    onPointerMove={handleJoystickPointerMove}
                    onPointerUp={handleJoystickPointerEnd}
                    onPointerCancel={handleJoystickPointerEnd}
                  />

                  <button
                    ref={actionHitboxRef}
                    type="button"
                    className={`vhh-action-hitbox ${hud.targetKind ? 'is-ready' : ''}`}
                    aria-label="Action Button"
                    {...bindActionButton()}
                  />
                </div>
              </div>

              {isPlaying && isMobilePlay && (
                <>
                  <div className="vhh-mobile-shell-brand" aria-hidden="true">
                    <span>VIDYUT 2027</span>
                    <span className="vhh-brand-sep">·</span>
                    <span>GAME BOY</span>
                  </div>

                  <div className="vhh-portrait-deck">
                    <div
                      className="vhh-portrait-joy-well"
                      onPointerDown={handleJoystickPointerDown}
                      onPointerMove={handleJoystickPointerMove}
                      onPointerUp={handleJoystickPointerEnd}
                      onPointerCancel={handleJoystickPointerEnd}
                    >
                      <div ref={portraitKnobRef} className="vhh-portrait-joy-knob" />
                    </div>

                    <button
                      ref={portraitActionBtnRef}
                      type="button"
                      className={`vhh-portrait-act-btn ${actionPressed ? 'is-lit' : ''} ${
                        hud.targetKind ? 'is-ready' : ''
                      }`}
                      aria-label="Action Button"
                      {...bindActionButton()}
                    >
                      <span>{actionButtonLabel}</span>
                    </button>
                  </div>
                </>
              )}

              {isPlaying && gameWon && (
                <div className="vhh-win-banner" role="status">
                  <span>{themeData.winMessage}</span>
                  <Link
                    to={themeData.registerLink || '/register'}
                    className="vhh-win-register-link"
                    onClick={() => exitPlayMode()}
                  >
                    {themeData.registerLabel || 'REGISTER'} →
                  </Link>
                </div>
              )}
            </div>
          </div>
        </div>

        <div ref={scrollDockRef} className="vhh-scroll-dock" aria-hidden="true">
          <div className="vhh-scroll-head">
            <span className="vhh-scroll-prompt">SCROLL</span>
            <span ref={scrollPctRef} className="vhh-scroll-pct">
              0%
            </span>
          </div>
          <div className="vhh-scroll-track">
            <span ref={scrollFillRef} className="vhh-scroll-fill" />
          </div>
        </div>
      </section>
    </div>
  );
};

export default ThemeSection;
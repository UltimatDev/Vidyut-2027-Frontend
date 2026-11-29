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

// Pixel runner sprite (matches the playable character from BE_THE_CHANGE_GAME_v2.html)
const RUNNER_PAL = {
  R: '#e0533d',
  r: '#a8392b',
  H: '#3b2a20',
  S: '#f2c08e',
  E: '#1e1a1c',
  G: '#3d9bd6',
  g: '#2b6f9e',
  B: '#34416e',
  K: '#231c18',
};

const RUNNER_SIDE_BODY = [
  '..RRRRRR..',
  '.RRRRRRRRR',
  '.HHHrrrrrr',
  '.HHSSSSS..',
  '.HSSSSES..',
  '..SSSSSS..',
  '..GGGGG...',
  '..GGGGGG..',
  '..GGSGGG..',
  '..gGGGGg..',
  '..BBBBBB..',
];

const RUNNER_LITTER_POSITIONS = [0.14, 0.28, 0.44, 0.59, 0.74, 0.88];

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
  const marqueeWrapRef = useRef(null);
  const retroFloorRef = useRef(null);
  const cartridgeChromeRef = useRef(null);
  const fxCanvasRef = useRef(null);
  const gameCanvasRef = useRef(null);

  // Unified Title Refs (thin grey -> molten orange -> orange/pink/violet neon)
  const titleSlotRef = useRef(null);
  const titleMoverRef = useRef(null);
  const prefixRef = useRef(null);
  const wordPunchRef = useRef(null);
  const letterSlotRefs = useRef([]);
  const thinCopyRefs = useRef([]);
  const orangeCopyRefs = useRef([]);
  const neonCopyRefs = useRef([]);
  const flashRef = useRef(null);
  const shockwaveRef = useRef(null);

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

  // Scroll Progress Guide Refs
  const scrollDockRef = useRef(null);
  const scrollPromptRef = useRef(null);
  const scrollPctRef = useRef(null);
  const scrollFillRef = useRef(null);

  // Runtime Refs
  const lenisRef = useRef(null);
  const gameEngineRef = useRef(null);
  const isInViewRef = useRef(false);
  const isPlayingRef = useRef(false);
  const isIgnitedRef = useRef(false);
  const cleanRatioRef = useRef(0);
  const factoryFixedRef = useRef(false);
  const prevProgressRef = useRef(0);
  const scrollProgressRef = useRef(0);
  const scrollDirRef = useRef(1);
  const runnerStepRef = useRef(0);
  const lockInFiredRef = useRef(false);
  const pushedHistoryRef = useRef(false);
  const burstRequestRef = useRef(false);
  const savedScrollYRef = useRef(0);
  const needsRefreshOnExitRef = useRef(false);
  const mobileModeRef = useRef('none');

  // Analog Joystick + Keyboard State
  const joyDragRef = useRef({ active: false, pointerId: null, cx: 0, cy: 0, maxR: 40, mode: 'console' });
  const keyDirRef = useRef({ up: false, down: false, left: false, right: false });

  // 2.5D Tilt State
  const tiltTargetRef = useRef({ rx: -2, ry: -5 });
  const tiltCurrentRef = useRef({ rx: -2, ry: -5 });
  const dragStartRef = useRef(null);
  const gyroActiveRef = useRef(false);

  // React UI State
  const [isPlaying, setIsPlaying] = useState(false);
  const [mobileMode, setMobileMode] = useState('none');
  const [isIgnited, setIsIgnited] = useState(false);
  const [hasPlayedOnce, setHasPlayedOnce] = useState(false);
  const [isTouchDevice, setIsTouchDevice] = useState(false);
  const [gyroEnabled, setGyroEnabled] = useState(false);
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

  const setMobileModeSynced = useCallback((nextMode) => {
    mobileModeRef.current = nextMode;
    setMobileMode(nextMode);
  }, []);

  const applyJoystickVisual = useCallback((nx, ny) => {
    if (consoleKnobRef.current) {
      consoleKnobRef.current.style.transform = `translate3d(${(nx * 2.2).toFixed(2)}%, ${(
        ny * 3.9
      ).toFixed(2)}%, 0)`;
    }
    if (portraitKnobRef.current) {
      portraitKnobRef.current.style.transform = `translate3d(${(nx * 28).toFixed(1)}px, ${(
        ny * 28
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

  // Pause game & particles off-screen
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
      { rootMargin: '120px 0px', threshold: 0.01 }
    );

    io.observe(el);
    return () => io.disconnect();
  }, []);

  // Mount Direct-Canvas Game Engine Once
  useEffect(() => {
    const canvas = gameCanvasRef.current;
    if (!canvas) return;

    const engine = createBeTheChangeGame(canvas, {
      onStateChange: (next) => {
        cleanRatioRef.current = next.cleanRatio;
        factoryFixedRef.current = next.factoryFixed;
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

  const launchGameplay = useCallback((usePortraitZoom) => {
    const engine = gameEngineRef.current;
    if (!engine) return;
    engine.setZoomMode?.(usePortraitZoom);
    const cur = engine.getState().state;
    if (cur === 'start' || cur === 'lost' || cur === 'end') {
      engine.start();
    } else {
      engine.resume();
    }
  }, []);

  const chooseLandscapeMode = useCallback(async () => {
    const isAlreadyLandscape = window.innerWidth > window.innerHeight;
    if (isAlreadyLandscape) {
      setMobileModeSynced('landscape');
      launchGameplay(false);
      return;
    }

    let locked = false;
    try {
      const target = sectionRef.current || document.documentElement;
      if (target.requestFullscreen && !document.fullscreenElement) {
        await target.requestFullscreen();
      }
      if (window.screen?.orientation?.lock) {
        await window.screen.orientation.lock('landscape');
        locked = true;
      }
    } catch {
      locked = false;
    }

    if (locked || window.innerWidth > window.innerHeight) {
      setMobileModeSynced('landscape');
      launchGameplay(false);
    } else {
      gameEngineRef.current?.pause();
      setMobileModeSynced('rotate-wait');
    }
  }, [launchGameplay, setMobileModeSynced]);

  const choosePortraitZoomMode = useCallback(() => {
    if (document.fullscreenElement && document.exitFullscreen) {
      document.exitFullscreen().catch(() => {});
    }
    try {
      window.screen?.orientation?.unlock?.();
    } catch {
      // Ignore
    }
    setMobileModeSynced('portrait-zoom');
    launchGameplay(true);
  }, [launchGameplay, setMobileModeSynced]);

  const enterPlayMode = useCallback(() => {
    if (isPlayingRef.current) return;
    isPlayingRef.current = true;
    savedScrollYRef.current = window.scrollY || window.pageYOffset || 0;
    needsRefreshOnExitRef.current = false;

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

    const isMobilePortrait =
      (isTouchDevice || window.innerWidth <= 820) && window.innerHeight > window.innerWidth;

    if (isMobilePortrait) {
      gameEngineRef.current?.pause();
      setMobileModeSynced('choose');
    } else if (isTouchDevice || window.innerWidth <= 920) {
      setMobileModeSynced('landscape');
      launchGameplay(false);
    } else {
      setMobileModeSynced('none');
      launchGameplay(false);
    }
  }, [isTouchDevice, launchGameplay, setMobileModeSynced]);

  const exitPlayMode = useCallback(
    ({ fromPopState = false } = {}) => {
      if (!isPlayingRef.current) return;
      isPlayingRef.current = false;
      setIsPlaying(false);
      setMobileModeSynced('none');
      resetControls();

      if (document.fullscreenElement && document.exitFullscreen) {
        document.exitFullscreen().catch(() => {});
      }
      try {
        window.screen?.orientation?.unlock?.();
      } catch {
        // Ignore
      }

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
      const shouldRefresh = needsRefreshOnExitRef.current;
      needsRefreshOnExitRef.current = false;

      requestAnimationFrame(() => {
        if (shouldRefresh) {
          ScrollTrigger.refresh();
        }
        window.scrollTo(0, savedY);
        lenisRef.current?.start();
        playBtnRef.current?.focus({ preventScroll: true });
      });
    },
    [resetControls, setMobileModeSynced]
  );

  // Rotation-Safe Orientation Adaptation While Playing
  useEffect(() => {
    const handleViewportOrientation = () => {
      if (!isPlayingRef.current) return;
      needsRefreshOnExitRef.current = true;

      const isLandscape = window.innerWidth > window.innerHeight;
      const mode = mobileModeRef.current;

      if (isLandscape && (mode === 'rotate-wait' || mode === 'choose' || mode === 'portrait-zoom')) {
        setMobileModeSynced('landscape');
        launchGameplay(false);
      } else if (!isLandscape && mode === 'landscape' && (isTouchDevice || window.innerWidth <= 820)) {
        setMobileModeSynced('portrait-zoom');
        gameEngineRef.current?.setZoomMode?.(true);
      }
    };

    window.addEventListener('resize', handleViewportOrientation);
    window.addEventListener('orientationchange', handleViewportOrientation);
    return () => {
      window.removeEventListener('resize', handleViewportOrientation);
      window.removeEventListener('orientationchange', handleViewportOrientation);
    };
  }, [isTouchDevice, launchGameplay, setMobileModeSynced]);

  // Keyboard Controls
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

      if (mobileModeRef.current === 'choose' || mobileModeRef.current === 'rotate-wait') return;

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

  // Analog Pointer/Touch Drag Handlers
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

  const handleJoystickPointerDown = (e, mode = 'console') => {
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
      mode,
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

  // Opt-In Mobile Gyroscope Tilt
  const toggleGyro = async () => {
    if (gyroEnabled) {
      gyroActiveRef.current = false;
      setGyroEnabled(false);
      tiltTargetRef.current = { rx: -2, ry: -5 };
      return;
    }
    try {
      if (
        typeof DeviceOrientationEvent !== 'undefined' &&
        typeof DeviceOrientationEvent.requestPermission === 'function'
      ) {
        const res = await DeviceOrientationEvent.requestPermission();
        if (res !== 'granted') return;
      }
      gyroActiveRef.current = true;
      setGyroEnabled(true);
    } catch {
      // Ignore
    }
  };

  useEffect(() => {
    if (!gyroEnabled) return;
    const onOrient = (e) => {
      if (!gyroActiveRef.current || isPlayingRef.current) return;
      const gamma = Math.max(-25, Math.min(25, e.gamma || 0));
      const beta = Math.max(-25, Math.min(25, (e.beta || 45) - 45));
      tiltTargetRef.current = {
        rx: -(beta / 25) * 6,
        ry: (gamma / 25) * 6,
      };
    };
    window.addEventListener('deviceorientation', onOrient, { passive: true });
    return () => window.removeEventListener('deviceorientation', onOrient);
  }, [gyroEnabled]);

  // ONE UNIFIED requestAnimationFrame LOOP (gsap.ticker)
  // Drives: Lenis + Game Engine + 2.5D Tilt + Starfield + Sparks + Chimney Smoke + Scroll Pixel Runner
  useEffect(() => {
    const fxCanvas = fxCanvasRef.current;
    const fxCtx = fxCanvas ? fxCanvas.getContext('2d') : null;

    let fxW = window.innerWidth;
    let fxH = window.innerHeight;
    const isPhone = fxW <= 768;

    const resizeFx = () => {
      if (!fxCanvas || !fxCtx) return;
      fxW = window.innerWidth;
      fxH = window.innerHeight;
      const dpr = Math.min(window.devicePixelRatio || 1, 1.5);
      fxCanvas.width = fxW * dpr;
      fxCanvas.height = fxH * dpr;
      fxCtx.setTransform(dpr, 0, 0, dpr, 0, 0);
      fxCtx.imageSmoothingEnabled = false;
    };
    resizeFx();
    window.addEventListener('resize', resizeFx);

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

    // 16-bit twinkling starfield
    const starCount = isPhone ? 24 : 52;
    const stars = Array.from({ length: starCount }, (_, i) => ({
      x: Math.random() * fxW,
      y: Math.random() * (fxH * 0.68),
      size: i % 5 === 0 ? 3 : 2,
      phase: Math.random() * Math.PI * 2,
      speed: 0.002 + Math.random() * 0.003,
      cross: i % 7 === 0,
    }));

    // Rising sparks: orange -> neon pink/cyan/yellow -> eco green
    const particleCount = isPhone ? 20 : 44;
    const particles = Array.from({ length: particleCount }, () => ({
      x: Math.random() * fxW,
      y: Math.random() * fxH,
      vx: (Math.random() - 0.5) * 0.45,
      vy: -(0.45 + Math.random() * 1.05),
      size: 2 + Math.floor(Math.random() * 2.2),
      phase: Math.random() * Math.PI * 2,
      alpha: 0.3 + Math.random() * 0.55,
      isBurst: false,
    }));

    // Pixelated chimney puffs leaking upward from the console
    const smokeWisps = Array.from({ length: isPhone ? 5 : 9 }, (_, i) => ({
      x: fxW * (isPhone ? 0.62 : 0.74) + (Math.random() - 0.5) * 28,
      y: fxH * 0.44 - i * 22,
      size: 6 + Math.floor(Math.random() * 6),
      life: Math.random(),
      speed: 0.16 + Math.random() * 0.09,
      drift: 0.22 + Math.random() * 0.28,
    }));

    // Scroll-driven pixel runner litter items & pickup popups
    const runnerLitter = RUNNER_LITTER_POSITIONS.map((pos, idx) => ({
      pos,
      type: idx % 3,
      picked: false,
    }));
    const pickupPops = [];

    const drawPixelLitter = (g, x, groundY, type, px) => {
      const ix = Math.round(x);
      const iy = Math.round(groundY);
      if (type === 0) {
        g.fillStyle = '#140c24';
        g.fillRect(ix - px, iy - px * 5, px * 4, px * 5);
        g.fillStyle = '#4ad66d';
        g.fillRect(ix, iy - px * 4, px * 2, px * 3);
        g.fillStyle = '#b4ff9f';
        g.fillRect(ix, iy - px * 5, px, px);
      } else if (type === 1) {
        g.fillStyle = '#140c24';
        g.fillRect(ix - px, iy - px * 4, px * 5, px * 4);
        g.fillStyle = '#ff2e97';
        g.fillRect(ix, iy - px * 3, px * 3, px * 2);
        g.fillStyle = '#f5e625';
        g.fillRect(ix, iy - px * 2, px * 3, px);
      } else {
        g.fillStyle = '#140c24';
        g.fillRect(ix - px, iy - px * 4, px * 5, px * 4);
        g.fillStyle = '#00e5ff';
        g.fillRect(ix, iy - px * 3, px * 3, px * 2);
        g.fillStyle = '#ffffff';
        g.fillRect(ix + px, iy - px * 3, px, px);
      }
    };

    const drawPixelRunner = (g, cx, groundY, stepVal, facingRight, px) => {
      const frame = Math.floor(stepVal) % 2;
      const bob = frame === 1 ? -px : 0;
      const ox = Math.round(cx - 5 * px);
      const oy = Math.round(groundY - 15 * px);

      g.fillStyle = 'rgba(0, 0, 0, 0.45)';
      g.fillRect(ox + px, Math.round(groundY) - px, 8 * px, px * 2);

      const legs = frame === 0 ? [[2, 0], [6, 0]] : [[3, 1], [5, 0]];
      for (const [lc, lift] of legs) {
        const col = facingRight ? lc : 8 - lc;
        g.fillStyle = RUNNER_PAL.B;
        g.fillRect(ox + col * px, oy + (11 - lift) * px, 2 * px, 3 * px);
        g.fillStyle = RUNNER_PAL.K;
        g.fillRect(ox + col * px, oy + (14 - lift) * px, 2 * px, px);
      }

      for (let r = 0; r < RUNNER_SIDE_BODY.length; r++) {
        const row = RUNNER_SIDE_BODY[r];
        const yy = oy + r * px + bob;
        for (let c = 0; c < 10; c++) {
          const ch = row[c];
          if (ch === '.') continue;
          const col = facingRight ? c : 9 - c;
          g.fillStyle = RUNNER_PAL[ch];
          g.fillRect(ox + col * px, yy, px, px);
        }
      }
    };

    let lastTime = performance.now();

    const masterTick = (gsapTime) => {
      const now = performance.now();
      const dt = Math.min(0.05, (now - lastTime) / 1000);
      lastTime = now;

      if (ownsLenis && lenisRef.current) {
        lenisRef.current.raf(gsapTime * 1000);
      }

      if (!isInViewRef.current && !isPlayingRef.current) return;

      // 2.5D Tilt
      if (deviceTiltRef.current && !prefersReducedMotion) {
        if (isPlayingRef.current) {
          deviceTiltRef.current.style.transform = 'none';
        } else {
          const cur = tiltCurrentRef.current;
          const tgt = tiltTargetRef.current;
          cur.rx += (tgt.rx - cur.rx) * 0.09;
          cur.ry += (tgt.ry - cur.ry) * 0.09;
          deviceTiltRef.current.style.transform = `perspective(1200px) rotateX(${cur.rx.toFixed(
            2
          )}deg) rotateY(${cur.ry.toFixed(2)}deg)`;
        }
      }

      // Step direct-canvas pixel game
      if (gameEngineRef.current) {
        gameEngineRef.current.step(dt);
        if (isPlayingRef.current && gameEngineRef.current.getHoldProgress) {
          const hp = gameEngineRef.current.getHoldProgress().toFixed(3);
          actionHitboxRef.current?.style.setProperty('--hold-p', hp);
          portraitActionBtnRef.current?.style.setProperty('--hold-p', hp);
        }
      }

      // Unified FX Pass: Starfield + Chimney Puffs + Neon Sparks + Scroll Pixel Runner
      if (fxCtx && !prefersReducedMotion && !(isPlayingRef.current && fxW <= 920)) {
        fxCtx.clearRect(0, 0, fxW, fxH);
        const clean = cleanRatioRef.current;
        const ignited = isIgnitedRef.current;

        if (burstRequestRef.current) {
          burstRequestRef.current = false;
          for (let i = 0; i < Math.min(28, particles.length); i++) {
            const p = particles[i];
            const ang = Math.random() * Math.PI * 2;
            const spd = 2.4 + Math.random() * 4.2;
            p.x = fxW * 0.5 + (Math.random() - 0.5) * 200;
            p.y = fxH * 0.5 + (Math.random() - 0.5) * 40;
            p.vx = Math.cos(ang) * spd;
            p.vy = Math.sin(ang) * spd - 1.2;
            p.alpha = 1;
            p.isBurst = true;
          }
        }

        // 1. Twinkling 16-bit Starfield (cyan, hot pink, acid yellow)
        if (ignited) {
          for (let i = 0; i < stars.length; i++) {
            const st = stars[i];
            const twinkle = 0.25 + 0.75 * (0.5 + 0.5 * Math.sin(now * st.speed + st.phase));
            const sx = Math.round(st.x);
            const sy = Math.round(st.y);

            if (clean > 0.5 && i % 3 === 0) {
              fxCtx.fillStyle = `rgba(176, 255, 148, ${(twinkle * 0.68).toFixed(3)})`;
            } else if (i % 5 === 0) {
              fxCtx.fillStyle = `rgba(255, 46, 151, ${(twinkle * 0.72).toFixed(3)})`;
            } else if (i % 4 === 0) {
              fxCtx.fillStyle = `rgba(245, 230, 37, ${(twinkle * 0.68).toFixed(3)})`;
            } else {
              fxCtx.fillStyle = `rgba(0, 229, 255, ${(twinkle * 0.62).toFixed(3)})`;
            }

            if (st.cross && twinkle > 0.68) {
              fxCtx.fillRect(sx - 2, sy, 6, 2);
              fxCtx.fillRect(sx, sy - 2, 2, 6);
            } else {
              fxCtx.fillRect(sx, sy, st.size, st.size);
            }
          }
        }

        // 2. Pixel Chimney Puffs leaking upward from the console
        if (ignited && !factoryFixedRef.current) {
          const originX = fxW <= 960 ? fxW * 0.62 : fxW * 0.75;
          const originY = fxW <= 960 ? fxH * 0.54 : fxH * 0.43;
          const smokeScale = Math.max(0.12, 1 - clean * 0.88);

          for (let i = 0; i < smokeWisps.length; i++) {
            const s = smokeWisps[i];
            s.life += dt * s.speed;
            if (s.life >= 1) {
              s.life = 0;
              s.x = originX + (Math.random() - 0.5) * 28;
              s.y = originY;
              s.size = 6 + Math.floor(Math.random() * 6);
            }
            s.x += s.drift;
            s.y -= 0.52;
            const fade = Math.sin(s.life * Math.PI) * 0.16 * smokeScale;
            const pxSize = Math.round(s.size * (0.9 + s.life * 1.15));

            fxCtx.fillStyle = `rgba(142, 92, 210, ${fade.toFixed(3)})`;
            fxCtx.fillRect(Math.round(s.x), Math.round(s.y), pxSize, pxSize);
          }
        }

        // 3. Rising Pixel Sparks (Orange pre lock-in -> Hot Pink / Cyan / Yellow post -> Green clean)
        for (let i = 0; i < particles.length; i++) {
          const p = particles[i];
          if (p.isBurst) {
            p.x += p.vx;
            p.y += p.vy;
            p.vx *= 0.96;
            p.vy = p.vy * 0.96 - 0.04;
            p.alpha -= 0.015;
            if (p.alpha <= 0.05) {
              p.isBurst = false;
              p.y = fxH + 10;
              p.x = Math.random() * fxW;
              p.vx = (Math.random() - 0.5) * 0.45;
              p.vy = -(0.45 + Math.random() * 1.05);
              p.alpha = 0.3 + Math.random() * 0.55;
            }
          } else {
            p.x += p.vx + Math.sin(now * 0.0014 + p.phase) * 0.3;
            p.y += p.vy;
            if (p.y < -12) {
              p.y = fxH + 10;
              p.x = Math.random() * fxW;
            }
            if (p.x < -12) p.x = fxW + 10;
            if (p.x > fxW + 12) p.x = -10;
          }

          const isLeaf = i / particles.length < clean;
          const flicker = 0.6 + 0.4 * Math.sin(now * 0.005 + p.phase);
          const a = p.alpha * flicker;

          if (isLeaf) {
            fxCtx.fillStyle =
              i % 2 === 0
                ? `rgba(122, 217, 87, ${a.toFixed(3)})`
                : `rgba(214, 255, 168, ${(a * 0.9).toFixed(3)})`;
          } else if (ignited) {
            const mod = i % 3;
            if (mod === 0) fxCtx.fillStyle = `rgba(255, 46, 151, ${a.toFixed(3)})`;
            else if (mod === 1) fxCtx.fillStyle = `rgba(0, 229, 255, ${(a * 0.92).toFixed(3)})`;
            else fxCtx.fillStyle = `rgba(245, 230, 37, ${a.toFixed(3)})`;
          } else {
            fxCtx.fillStyle =
              i % 3 === 0
                ? `rgba(255, 224, 140, ${(a * 0.9).toFixed(3)})`
                : `rgba(255, 122, 26, ${(a * 0.88).toFixed(3)})`;
          }

          fxCtx.fillRect(Math.round(p.x), Math.round(p.y), p.size, p.size);
        }

        // 4. Scroll-Driven Pixel Runner & Litter Pickup Along the Bottom Edge
        if (!isPlayingRef.current) {
          const p = scrollProgressRef.current;
          const px = fxW <= 640 ? 1.5 : 2;
          const margin = fxW <= 640 ? 20 : 34;
          const trackW = Math.max(120, fxW - margin * 2);
          const groundY = fxH - (fxW <= 640 ? 10 : 12);
          const runnerX = margin + p * trackW;

          fxCtx.fillStyle = ignited
            ? clean > 0.6
              ? 'rgba(122, 217, 87, 0.32)'
              : 'rgba(0, 229, 255, 0.28)'
            : 'rgba(255, 122, 26, 0.28)';
          fxCtx.fillRect(margin, groundY, trackW, 2);

          for (let i = 0; i < runnerLitter.length; i++) {
            const item = runnerLitter[i];
            const ix = margin + item.pos * trackW;
            if (!item.picked && p >= item.pos - 0.012) {
              item.picked = true;
              pickupPops.push({
                x: ix,
                y: groundY - 12,
                life: 0,
                maxLife: 0.72,
                sparks: Array.from({ length: 6 }, (_, s) => {
                  const a = (s / 6) * Math.PI * 2 + 0.3;
                  return { vx: Math.cos(a) * 34, vy: Math.sin(a) * 28 - 22 };
                }),
              });
            } else if (item.picked && p < item.pos - 0.03) {
              item.picked = false;
            }

            if (!item.picked) {
              drawPixelLitter(fxCtx, ix, groundY, item.type, px);
            }
          }

          drawPixelRunner(fxCtx, runnerX, groundY, runnerStepRef.current, scrollDirRef.current >= 0, px);

          for (let i = pickupPops.length - 1; i >= 0; i--) {
            const pop = pickupPops[i];
            pop.life += dt;
            if (pop.life >= pop.maxLife) {
              pickupPops.splice(i, 1);
              continue;
            }
            const k = pop.life / pop.maxLife;
            const alpha = Math.max(0, 1 - k);

            fxCtx.fillStyle = `rgba(245, 230, 37, ${alpha.toFixed(3)})`;
            for (let s = 0; s < pop.sparks.length; s++) {
              const sp = pop.sparks[s];
              const sx = pop.x + sp.vx * pop.life;
              const sy = pop.y + sp.vy * pop.life + 45 * pop.life * pop.life;
              fxCtx.fillRect(Math.round(sx), Math.round(sy), 3, 3);
            }

            fxCtx.font = '700 9px "Press Start 2P", monospace';
            fxCtx.textAlign = 'center';
            fxCtx.fillStyle = `rgba(122, 217, 87, ${alpha.toFixed(3)})`;
            fxCtx.fillText('+10', Math.round(pop.x), Math.round(pop.y - 6 - k * 18));
          }
        }
      }
    };

    gsap.ticker.add(masterTick);
    gsap.ticker.lagSmoothing(0);

    return () => {
      gsap.ticker.remove(masterTick);
      window.removeEventListener('resize', resizeFx);
      if (ownsLenis && lenisRef.current) {
        lenisRef.current.destroy();
        window.__vidyutLenisInstance = null;
        lenisRef.current = null;
      }
    };
  }, [prefersReducedMotion]);

  // One-Shot Timed Lock-In Impact
  const fireLockInImpact = useCallback(() => {
    burstRequestRef.current = true;
    if (!wordPunchRef.current || !flashRef.current) return;

    const tl = gsap.timeline();
    tl.to(wordPunchRef.current, { scale: 1.055, duration: 0.14, ease: 'power2.out' }, 0)
      .to(wordPunchRef.current, { scale: 1, duration: 0.36, ease: 'power2.inOut' }, 0.14)
      .fromTo(flashRef.current, { opacity: 0 }, { opacity: 0.9, duration: 0.12, ease: 'power2.out' }, 0)
      .to(flashRef.current, { opacity: 0, duration: 0.42, ease: 'power2.inOut' }, 0.12);

    if (shockwaveRef.current) {
      tl.fromTo(
        shockwaveRef.current,
        { scale: 0.25, opacity: 0.95 },
        { scale: 2.35, opacity: 0, duration: 0.62, ease: 'power2.out' },
        0
      );
    }
  }, []);

  // GSAP ScrollTrigger Choreography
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
      const oranges = orangeCopyRefs.current.filter(Boolean);
      const neons = neonCopyRefs.current.filter(Boolean);

      const getCenterMetrics = () => {
        const secRect = section.getBoundingClientRect();
        const slotRect = titleSlotRef.current
          ? titleSlotRef.current.getBoundingClientRect()
          : { left: secRect.left, top: secRect.top, width: 420, height: 110 };
        const dx = secRect.left + secRect.width / 2 - (slotRect.left + slotRect.width / 2);
        const dy = secRect.top + secRect.height / 2 - (slotRect.top + slotRect.height / 2);
        const maxScale = (secRect.width * 0.84) / Math.max(slotRect.width, 1);
        const targetScale = window.innerWidth <= 960 ? Math.min(1.28, maxScale) : Math.min(1.78, maxScale);
        return { dx, dy, scale: Math.max(1.08, targetScale) };
      };

      const isMobileNow = () => window.innerWidth <= 960;
      const scatterScale = () => Math.min(1, window.innerWidth / 960);

      gsap.set(prefixRef.current, { opacity: 0, y: 12 });
      gsap.set(wordPunchRef.current, { scale: 1 });
      gsap.set(flashRef.current, { opacity: 0 });
      gsap.set(shockwaveRef.current, { opacity: 0, scale: 0.25 });

      gsap.set(marqueeWrapRef.current, { opacity: 0 });
      gsap.set(retroFloorRef.current, { opacity: 0 });
      gsap.set(cartridgeChromeRef.current, { opacity: 0 });
      gsap.set(editorialBodyRef.current, { opacity: 0, y: 26, pointerEvents: 'none' });
      gsap.set(scrollDockRef.current, { opacity: 1 });

      gsap.to(prefixRef.current, {
        opacity: 1,
        y: 0,
        ease: 'power2.out',
        scrollTrigger: {
          trigger: section,
          start: 'top 80%',
          end: 'top 12%',
          scrub: 0.7,
        },
      });

      const tl = gsap.timeline({
        scrollTrigger: {
          trigger: section,
          start: 'top top',
          end: () => (window.innerWidth <= 768 ? '+=280%' : '+=360%'),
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
            const delta = p - prev;

            scrollProgressRef.current = p;
            if (Math.abs(delta) > 0.0005) {
              scrollDirRef.current = delta > 0 ? 1 : -1;
              runnerStepRef.current += Math.abs(delta) * 48;
            }

            if (prev < 0.34 && p >= 0.34 && !lockInFiredRef.current) {
              lockInFiredRef.current = true;
              isIgnitedRef.current = true;
              setIsIgnited(true);
              fireLockInImpact();
            } else if (p < 0.3 && lockInFiredRef.current) {
              lockInFiredRef.current = false;
              isIgnitedRef.current = false;
              setIsIgnited(false);
            }

            const veilP = Math.max(0, Math.min(1, p / 0.72));
            gameEngineRef.current?.setVeil(veilP);

            const pct = Math.round(veilP * 100);
            if (scrollFillRef.current) {
              scrollFillRef.current.style.transform = `scaleX(${veilP.toFixed(3)})`;
            }
            if (scrollPctRef.current) {
              scrollPctRef.current.textContent = `${pct}%`;
            }
            if (scrollPromptRef.current) {
              if (p < 0.34) scrollPromptRef.current.textContent = 'SCROLL TO IGNITE';
              else if (p < 0.72) scrollPromptRef.current.textContent = 'ARCADE MODE ON';
              else scrollPromptRef.current.textContent = 'PLAY OR SCROLL';
            }

            prevProgressRef.current = p;
          },
        },
      });

      tl.fromTo(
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
          duration: 0.32,
          ease: 'power3.inOut',
        },
        0.38
      );

      // Phase 1 (0-34%): Assemble & crossfade thin-grey -> heavy MOLTEN ORANGE
      const count = slots.length;
      const letterDur = 0.16;
      const staggerStep = count > 1 ? (0.34 - letterDur) / (count - 1) : 0;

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
          oranges[i],
          { opacity: 0 },
          { opacity: 1, duration: letterDur * 0.7, ease: 'power2.inOut' },
          startAt + letterDur * 0.24
        );

        gsap.set(neons[i], { opacity: 0 });
      });

      // Phase 2 (35-46%): Crossfade CHANGE from Molten Orange -> Orange->Pink->Violet Neon Gradient
      tl.to(oranges, { opacity: 0, duration: 0.11, ease: 'power2.inOut' }, 0.35)
        .to(neons, { opacity: 1, duration: 0.11, ease: 'power2.inOut' }, 0.35)
        .to(retroFloorRef.current, { opacity: 1, duration: 0.26, ease: 'power2.out' }, 0.36)
        .to(marqueeWrapRef.current, { opacity: 1, duration: 0.3, ease: 'power2.out' }, 0.38)
        .to(cartridgeChromeRef.current, { opacity: 1, duration: 0.28, ease: 'power2.out' }, 0.44)
        .fromTo(
          deviceEntranceRef.current,
          {
            opacity: 0,
            x: () => (isMobileNow() ? 0 : 95),
            y: () => (isMobileNow() ? 56 : 28),
            scale: 0.94,
            pointerEvents: 'none',
          },
          {
            opacity: 1,
            x: 0,
            y: 0,
            scale: 1,
            pointerEvents: 'auto',
            duration: 0.32,
            ease: 'power3.out',
          },
          0.42
        )
        .to(
          editorialBodyRef.current,
          {
            opacity: 1,
            y: 0,
            pointerEvents: 'auto',
            duration: 0.26,
            ease: 'power3.out',
          },
          0.52
        )
        .to(scrollDockRef.current, { opacity: 0, duration: 0.1, ease: 'power1.out' }, 0.88);
    }, section);

    return () => {
      section.classList.remove('is-pinned');
      ctx.revert();
    };
  }, [letters, prefersReducedMotion, fireLockInImpact]);

  // Idle Pointer / Touch Tilt
  const handleSectionPointerMove = (e) => {
    if (isPlayingRef.current || prefersReducedMotion || gyroActiveRef.current) return;
    if (e.pointerType === 'touch') return;
    const nx = (e.clientX / window.innerWidth - 0.5) * 2;
    const ny = (e.clientY / window.innerHeight - 0.5) * 2;
    tiltTargetRef.current = {
      rx: -2 - ny * 5,
      ry: -4 + nx * 6,
    };
  };

  const handleSectionPointerLeave = () => {
    if (isPlayingRef.current || gyroActiveRef.current) return;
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
    if (!isPlayingRef.current && !gyroActiveRef.current) {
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
    <div className="vhh-seamless-bridge">
      <section
        ref={sectionRef}
        className={`vhh-section ${isIgnited ? 'is-ignited' : ''} ${
          isPlaying ? 'is-playing' : ''
        } ${mobileMode !== 'none' ? `mode-${mobileMode}` : ''} ${
          gameWon ? 'is-complete' : ''
        } ${prefersReducedMotion ? 'is-reduced-motion' : ''}`}
        onPointerMove={handleSectionPointerMove}
        onPointerLeave={handleSectionPointerLeave}
        aria-label={`${prefix} ${word} Interactive Experience`}
      >
        {/* Background Color Story: Warm Hero Orange (0-34%) -> Neon Pink/Cyan/Violet Arcade (34%+) -> Eco Green */}
        <div className="vhh-bg-layer vhh-bg-ember" aria-hidden="true" />
        <div
          className="vhh-bg-layer vhh-bg-arcade"
          style={{ opacity: isIgnited ? (1 - hud.cleanRatio * 0.85).toFixed(3) : 0 }}
          aria-hidden="true"
        />
        <div
          className="vhh-bg-layer vhh-bg-green"
          style={{ opacity: isIgnited ? (hud.cleanRatio * 0.95).toFixed(3) : 0 }}
          aria-hidden="true"
        />

        {/* Nostalgic Handheld Dot-Matrix Upper Texture */}
        <div className="vhh-dotmatrix-bg" aria-hidden="true" />

        {/* GPU-Animated 16-Bit Perspective Floor Grid + Neon Horizon Line */}
        <div ref={retroFloorRef} className="vhh-retro-floor-wrap" aria-hidden="true">
          <div className="vhh-horizon-line" />
          <div className="vhh-retro-floor-plane">
            <div className="vhh-retro-floor-grid" />
          </div>
        </div>

        {/* Crisp Pixel-Font Corner Cartridge Labels (Press Start 2P) */}
        <div ref={cartridgeChromeRef} className="vhh-cartridge-chrome" aria-hidden="true">
          <span className="vhh-cart-tag tag-tl">SYS // V-27 CARTRIDGE</span>
          <span className="vhh-cart-tag tag-tr">16-BIT ECO EDITION</span>
          <span className="vhh-cart-tag tag-bl">CH-01 · INSERT COIN</span>
          <span className="vhh-cart-tag tag-br">AMRITA · 22–24 JAN 2027</span>
        </div>

        {/* Opposing Outlined "CHANGE" Background Marquee (Cyan + Hot Pink) */}
        <div ref={marqueeWrapRef} className="vhh-bg-marquee" aria-hidden="true">
          <div className="vhh-marquee-row row-left">
            <span>CHANGE · CHANGE · CHANGE · CHANGE · </span>
            <span>CHANGE · CHANGE · CHANGE · CHANGE · </span>
          </div>
          <div className="vhh-marquee-row row-right">
            <span>BE THE CHANGE · BE THE CHANGE · BE THE CHANGE · </span>
            <span>BE THE CHANGE · BE THE CHANGE · BE THE CHANGE · </span>
          </div>
        </div>

        {/* Unified Canvas: Twinkling Stars + Neon Sparks + Chimney Puffs + Scroll Pixel Runner */}
        <canvas ref={fxCanvasRef} className="vhh-fx-canvas" aria-hidden="true" />

        {/* Low-Opacity Scanlines + Soft Screen Curve Vignette */}
        <div className="vhh-scanlines" aria-hidden="true" />

        {/* One-Shot Lock-In Shockwave + Flash */}
        <div ref={shockwaveRef} className="vhh-shockwave-ring" aria-hidden="true" />
        <div ref={flashRef} className="vhh-flash-overlay" aria-hidden="true" />

        {/* EDITORIAL + CUSTOM VIDYUT GAME BOY SPLIT GRID */}
        <div className="vhh-split-grid">
          {/* LEFT COLUMN */}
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
                          ref={(el) => (orangeCopyRefs.current[idx] = el)}
                          className="vhh-letter-copy vhh-copy-orange"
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

              {/* Stepped Pixel-Style Launch Card with Tactile Press-Down */}
              <button
                ref={playBtnRef}
                type="button"
                className="vhh-game-callout"
                onClick={enterPlayMode}
              >
                <span className="vhh-callout-top">
                  <span className={`vhh-callout-dot ${gameWon ? 'is-green' : ''}`} aria-hidden="true" />
                  <span className="vhh-callout-eyebrow">
                    {themeData.gameEyebrow || 'INTERACTIVE EDITION'}
                  </span>
                </span>

                <span className="vhh-callout-main">
                  <span className="vhh-callout-title">
                    {hasPlayedOnce
                      ? themeData.resumeCtaTitle || 'RESUME GAME'
                      : themeData.gameCtaTitle || 'PLAY OUR GAME'}
                  </span>
                  <span className="vhh-callout-arrow" aria-hidden="true">
                    →
                  </span>
                </span>

                <span className="vhh-callout-sub">
                  {gameWon
                    ? themeData.winMessage
                    : themeData.gameCtaSubtitle || 'Restore the town before the air runs out'}
                </span>
              </button>

              <div className="vhh-meta-footer">
                <div className="vhh-footer-actions">
                  <Link
                    to={themeData.registerLink || '/register'}
                    className={`vhh-register-btn ${gameWon ? 'is-complete-cta' : ''}`}
                  >
                    <span>{themeData.registerLabel || 'REGISTER'}</span>
                    <span aria-hidden="true">→</span>
                  </Link>

                  {isTouchDevice && !isPlaying && (
                    <button
                      type="button"
                      className={`vhh-gyro-btn ${gyroEnabled ? 'is-on' : ''}`}
                      onClick={toggleGyro}
                    >
                      {gyroEnabled ? 'GYRO ON' : 'TILT GYRO'}
                    </button>
                  )}
                </div>

                <p className="vhh-dates-line">
                  {gameWon ? themeData.winMessage : themeData.dates}
                </p>

                <p className="vhh-controls-help">
                  {isTouchDevice ? themeData.mobileControlsHint : themeData.controlsHint}
                </p>
              </div>
            </div>
          </div>

          {/* RIGHT COLUMN / FULLSCREEN PLAY STAGE */}
          <div
            ref={deviceEntranceRef}
            className="vhh-device-col"
            onTouchStart={handleDeviceTouchStart}
            onTouchMove={handleDeviceTouchMove}
            onTouchEnd={handleDeviceTouchEnd}
          >
            {isPlaying && mobileMode !== 'choose' && mobileMode !== 'rotate-wait' && (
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

                <div className="vhh-topbar-actions">
                  {mobileMode === 'portrait-zoom' && (
                    <button
                      type="button"
                      className="vhh-mode-switch-btn"
                      onClick={chooseLandscapeMode}
                    >
                      LANDSCAPE
                    </button>
                  )}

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
              </div>
            )}

            {/* 2.5D Tilting Custom Vidyut 2027 Game Boy Assembly */}
            <div ref={deviceTiltRef} className="vhh-handheld-tilt-rig">
              {/* Soft Pulsing Neon Edge Glow Behind Console (Opacity-Only Keyframe) */}
              <div
                className="vhh-device-pulse-glow glow-arcade"
                style={{ opacity: (1 - hud.cleanRatio * 0.85).toFixed(3) }}
                aria-hidden="true"
              >
                <div className="vhh-device-pulse-inner" />
              </div>
              <div
                className="vhh-device-pulse-glow glow-clean"
                style={{ opacity: (hud.cleanRatio * 0.95).toFixed(3) }}
                aria-hidden="true"
              >
                <div className="vhh-device-pulse-inner" />
              </div>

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
                      <span>{hasPlayedOnce ? 'RESUME' : 'PLAY OUR GAME'}</span>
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
                  onPointerDown={(e) => handleJoystickPointerDown(e, 'console')}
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

            {isPlaying && mobileMode === 'portrait-zoom' && (
              <div className="vhh-portrait-deck">
                <div
                  className="vhh-portrait-joy-well"
                  onPointerDown={(e) => handleJoystickPointerDown(e, 'portrait')}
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

            {isPlaying && (mobileMode === 'choose' || mobileMode === 'rotate-wait') && (
              <div className="vhh-mobile-picker-backdrop" role="dialog" aria-modal="true">
                <div className="vhh-mobile-picker-card">
                  <div className="vhh-picker-header">
                    <span className="vhh-picker-eyebrow">BE THE CHANGE</span>
                    <button
                      type="button"
                      className="vhh-picker-close"
                      onClick={() => exitPlayMode()}
                      aria-label="Close game"
                    >
                      ✕
                    </button>
                  </div>

                  {mobileMode === 'choose' ? (
                    <>
                      <h3 className="vhh-picker-title">CHOOSE HOW TO PLAY</h3>

                      <button
                        type="button"
                        className="vhh-picker-option is-primary"
                        onClick={chooseLandscapeMode}
                      >
                        <span className="vhh-opt-icon" aria-hidden="true">▭</span>
                        <span className="vhh-opt-copy">
                          <strong>SWITCH TO LANDSCAPE</strong>
                          <small>Full Vidyut Game Boy console · full map view</small>
                        </span>
                      </button>

                      <button
                        type="button"
                        className="vhh-picker-option"
                        onClick={choosePortraitZoomMode}
                      >
                        <span className="vhh-opt-icon" aria-hidden="true">▯</span>
                        <span className="vhh-opt-copy">
                          <strong>STAY IN PORTRAIT (ZOOM)</strong>
                          <small>Close follow-camera · large joystick &amp; button below</small>
                        </span>
                      </button>
                    </>
                  ) : (
                    <div className="vhh-rotate-wait-box">
                      <div className="vhh-rotate-phone-icon" aria-hidden="true">📱</div>
                      <h3 className="vhh-picker-title">ROTATE YOUR PHONE</h3>
                      <p className="vhh-rotate-desc">
                        Turn your phone sideways to play on the full-screen Vidyut Game Boy.
                      </p>
                      <button
                        type="button"
                        className="vhh-picker-option"
                        onClick={choosePortraitZoomMode}
                      >
                        <span className="vhh-opt-copy">
                          <strong>USE PORTRAIT ZOOM INSTEAD</strong>
                          <small>Play right now without rotating</small>
                        </span>
                      </button>
                    </div>
                  )}
                </div>
              </div>
            )}
          </div>
        </div>

        {/* Bottom Scroll Guide (Lifted Above the Pixel Runner Track) */}
        <div ref={scrollDockRef} className="vhh-scroll-dock" aria-hidden="true">
          <div className="vhh-scroll-head">
            <span className="vhh-scroll-arrow">↓</span>
            <span ref={scrollPromptRef} className="vhh-scroll-prompt">
              SCROLL TO IGNITE
            </span>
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
import React, { useCallback, useEffect, useMemo, useRef, useState } from 'react';
import { Link } from 'react-router-dom';
import gsap from 'gsap';
import { ScrollTrigger } from 'gsap/ScrollTrigger';
import Lenis from 'lenis';
import { createBeTheChangeGame, GOAL_TRASH, GOAL_TREES } from './game/beTheChangeEngine';
import './ThemeSection.css';
import themeData from './themeConfig.json';

gsap.registerPlugin(ScrollTrigger);

const SCATTER_PRESETS = [
  { x: -175, y: -110, z: -320, rot: -32, rotX: 22, rotY: -26 },
  { x: -90, y: 135, z: -320, rot: 26, rotX: -24, rotY: 20 },
  { x: 42, y: -155, z: -320, rot: -36, rotX: 28, rotY: 22 },
  { x: -35, y: 160, z: -320, rot: 38, rotX: -20, rotY: -28 },
  { x: 120, y: -125, z: -320, rot: -24, rotX: 26, rotY: 30 },
  { x: 185, y: 110, z: -320, rot: 30, rotX: -30, rotY: -20 },
];

const ThemeSection = () => {
  const prefix = themeData.prefix || 'BE THE';
  const word = themeData.word || 'CHANGE';
  const letters = useMemo(() => word.split(''), [word]);
  const deviceAssets = themeData.deviceAssets || {};
  const useCustomRenders = Boolean(deviceAssets.useCustomRenders);

  // DOM Refs
  const sectionRef = useRef(null);
  const marqueeWrapRef = useRef(null);
  const skylineRef = useRef(null);
  const fxCanvasRef = useRef(null);
  const gameCanvasRef = useRef(null);

  // Single Unified Title Refs (glides seamlessly from viewport center into left column)
  const titleSlotRef = useRef(null);
  const titleMoverRef = useRef(null);
  const prefixRef = useRef(null);
  const wordPunchRef = useRef(null);
  const letterSlotRefs = useRef([]);
  const thinCopyRefs = useRef([]);
  const heavyCopyRefs = useRef([]);
  const flashRef = useRef(null);
  const shockwaveRef = useRef(null);

  // Editorial Body & Handheld Refs
  const editorialBodyRef = useRef(null);
  const deviceEntranceRef = useRef(null);
  const deviceTiltRef = useRef(null);
  const playBtnRef = useRef(null);

  // Scroll Progress Guide Refs (direct DOM updates, zero React re-renders)
  const scrollDockRef = useRef(null);
  const scrollPromptRef = useRef(null);
  const scrollPctRef = useRef(null);
  const scrollFillRef = useRef(null);

  // Runtime Refs (read inside the single unified gsap.ticker loop)
  const lenisRef = useRef(null);
  const gameEngineRef = useRef(null);
  const isInViewRef = useRef(false);
  const isPlayingRef = useRef(false);
  const isIgnitedRef = useRef(false);
  const cleanRatioRef = useRef(0);
  const factoryFixedRef = useRef(false);
  const prevProgressRef = useRef(0);
  const lockInFiredRef = useRef(false);
  const pushedHistoryRef = useRef(false);
  const burstRequestRef = useRef(false);

  // 2.5D Tilt State (mouse / touch drag / opt-in gyro)
  const tiltTargetRef = useRef({ rx: -2, ry: -5 });
  const tiltCurrentRef = useRef({ rx: -2, ry: -5 });
  const dragStartRef = useRef(null);
  const gyroActiveRef = useRef(false);

  // React UI State
  const [isPlaying, setIsPlaying] = useState(false);
  const [isIgnited, setIsIgnited] = useState(false);
  const [hasPlayedOnce, setHasPlayedOnce] = useState(false);
  const [isTouchDevice, setIsTouchDevice] = useState(false);
  const [gyroEnabled, setGyroEnabled] = useState(false);
  const [pressedBtns, setPressedBtns] = useState({
    up: false,
    down: false,
    left: false,
    right: false,
    act: false,
  });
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
  });
  const [prefersReducedMotion, setPrefersReducedMotion] = useState(() =>
    typeof window !== 'undefined'
      ? window.matchMedia('(prefers-reduced-motion: reduce)').matches
      : false
  );

  const gameWon = hud.factoryFixed;

  useEffect(() => {
    if (typeof window === 'undefined') return;
    setIsTouchDevice(window.matchMedia('(pointer: coarse)').matches);

    const mq = window.matchMedia('(prefers-reduced-motion: reduce)');
    const onChange = (e) => setPrefersReducedMotion(e.matches);
    mq.addEventListener('change', onChange);
    return () => mq.removeEventListener('change', onChange);
  }, []);

  // Single IntersectionObserver pauses game, particles, smoke, and tilt off-screen
  useEffect(() => {
    const el = sectionRef.current;
    if (!el) return;

    const io = new IntersectionObserver(
      ([entry]) => {
        const visible = entry.isIntersecting;
        isInViewRef.current = visible;
        el.classList.toggle('is-offscreen', !visible);

        if (gameEngineRef.current) {
          if (visible) gameEngineRef.current.resume();
          else gameEngineRef.current.pause();
        }
      },
      { rootMargin: '120px 0px', threshold: 0.01 }
    );

    io.observe(el);
    return () => io.disconnect();
  }, []);

  // Mount Direct-Canvas Game Engine Once (Zero iframe, Instant First Frame)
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

  // Enter & Exit Play Mode (Stops/Restarts Lenis + Handles Android Back + Focus Return)
  const enterPlayMode = useCallback(() => {
    if (isPlayingRef.current) return;
    isPlayingRef.current = true;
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
        // Ignore restricted history contexts
      }
    }

    const engine = gameEngineRef.current;
    if (engine) {
      const cur = engine.getState().state;
      if (cur === 'start' || cur === 'lost' || cur === 'end') {
        engine.start();
      } else {
        engine.resume();
      }
    }
  }, []);

  const exitPlayMode = useCallback(({ fromPopState = false } = {}) => {
    if (!isPlayingRef.current) return;
    isPlayingRef.current = false;
    setIsPlaying(false);
    setPressedBtns({ up: false, down: false, left: false, right: false, act: false });

    document.body.style.overflow = '';
    lenisRef.current?.start();
    gameEngineRef.current?.pause();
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

    requestAnimationFrame(() => {
      playBtnRef.current?.focus({ preventScroll: true });
    });
  }, []);

  // Keyboard Controls (Strictly active during Play Mode)
  useEffect(() => {
    const mapKeyToVisual = (k) => {
      if (k === 'arrowup' || k === 'w') return 'up';
      if (k === 'arrowdown' || k === 's') return 'down';
      if (k === 'arrowleft' || k === 'a') return 'left';
      if (k === 'arrowright' || k === 'd') return 'right';
      if (k === ' ') return 'act';
      return null;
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

      const vis = mapKeyToVisual(k);
      if (vis) {
        setPressedBtns((prev) => (prev[vis] ? prev : { ...prev, [vis]: true }));
      }

      if (!e.repeat) {
        gameEngineRef.current?.setKey(k, true);
      }
    };

    const handleKeyUp = (e) => {
      if (!isPlayingRef.current) return;
      const k = e.key.toLowerCase();
      const vis = mapKeyToVisual(k);
      if (vis) {
        setPressedBtns((prev) => (!prev[vis] ? prev : { ...prev, [vis]: false }));
      }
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
  }, [exitPlayMode]);

  useEffect(() => {
    return () => {
      document.body.style.overflow = '';
      lenisRef.current?.start();
    };
  }, []);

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
      // Ignore unsupported gyro permissions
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
  // Drives: Lenis + Direct Game Canvas + Reactive Embers/Leaves/Chimney Smoke + 2.5D Tilt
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

    const particleCount = isPhone ? 24 : 56;
    const particles = Array.from({ length: particleCount }, () => ({
      x: Math.random() * fxW,
      y: Math.random() * fxH,
      vx: (Math.random() - 0.5) * 0.5,
      vy: -(0.45 + Math.random() * 1.1),
      size: 1.4 + Math.random() * 2.1,
      phase: Math.random() * Math.PI * 2,
      alpha: 0.25 + Math.random() * 0.62,
      isBurst: false,
    }));

    const smokeWisps = Array.from({ length: isPhone ? 5 : 10 }, (_, i) => ({
      x: fxW * (isPhone ? 0.62 : 0.76) + (Math.random() - 0.5) * 36,
      y: fxH * 0.45 - i * 24,
      r: 14 + Math.random() * 15,
      life: Math.random(),
      speed: 0.14 + Math.random() * 0.09,
      drift: 0.25 + Math.random() * 0.3,
    }));

    let lastTime = performance.now();

    const masterTick = (gsapTime) => {
      const now = performance.now();
      const dt = Math.min(0.05, (now - lastTime) / 1000);
      lastTime = now;

      if (ownsLenis && lenisRef.current) {
        lenisRef.current.raf(gsapTime * 1000);
      }

      if (!isInViewRef.current) return;

      if (deviceTiltRef.current && !prefersReducedMotion) {
        const cur = tiltCurrentRef.current;
        const tgt = tiltTargetRef.current;
        cur.rx += (tgt.rx - cur.rx) * 0.09;
        cur.ry += (tgt.ry - cur.ry) * 0.09;
        deviceTiltRef.current.style.transform = `perspective(1200px) rotateX(${cur.rx.toFixed(
          2
        )}deg) rotateY(${cur.ry.toFixed(2)}deg)`;
      }

      if (gameEngineRef.current) {
        gameEngineRef.current.step(dt);
      }

      if (fxCtx && !prefersReducedMotion) {
        fxCtx.clearRect(0, 0, fxW, fxH);
        const clean = cleanRatioRef.current;

        if (burstRequestRef.current) {
          burstRequestRef.current = false;
          for (let i = 0; i < Math.min(26, particles.length); i++) {
            const p = particles[i];
            const ang = Math.random() * Math.PI * 2;
            const spd = 2.2 + Math.random() * 3.6;
            p.x = fxW * 0.5 + (Math.random() - 0.5) * 180;
            p.y = fxH * 0.5 + (Math.random() - 0.5) * 40;
            p.vx = Math.cos(ang) * spd;
            p.vy = Math.sin(ang) * spd - 1.4;
            p.alpha = 1;
            p.isBurst = true;
          }
        }

        // Leaking chimney smoke from the handheld area (stops when factory is fixed)
        if (isIgnitedRef.current && !factoryFixedRef.current) {
          const originX = fxW <= 960 ? fxW * 0.62 : fxW * 0.75;
          const originY = fxW <= 960 ? fxH * 0.54 : fxH * 0.44;
          const smokeOpacityScale = Math.max(0.15, 1 - clean * 0.85);

          for (let i = 0; i < smokeWisps.length; i++) {
            const s = smokeWisps[i];
            s.life += dt * s.speed;
            if (s.life >= 1) {
              s.life = 0;
              s.x = originX + (Math.random() - 0.5) * 34;
              s.y = originY;
              s.r = 12 + Math.random() * 14;
            }
            s.x += s.drift;
            s.y -= 0.52;
            const fade = Math.sin(s.life * Math.PI) * 0.13 * smokeOpacityScale;
            const radius = s.r * (0.8 + s.life * 1.35);

            fxCtx.fillStyle = `rgba(115, 102, 92, ${fade.toFixed(3)})`;
            fxCtx.beginPath();
            fxCtx.arc(s.x, s.y, radius, 0, Math.PI * 2);
            fxCtx.fill();
          }
        }

        // Reactive Embers (orange sparks -> green leaves/fireflies)
        fxCtx.globalCompositeOperation = 'lighter';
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
              p.vx = (Math.random() - 0.5) * 0.5;
              p.vy = -(0.45 + Math.random() * 1.1);
              p.alpha = 0.25 + Math.random() * 0.62;
            }
          } else {
            p.x += p.vx + Math.sin(now * 0.0014 + p.phase) * 0.34;
            p.y += p.vy;
            if (p.y < -12) {
              p.y = fxH + 10;
              p.x = Math.random() * fxW;
            }
            if (p.x < -12) p.x = fxW + 10;
            if (p.x > fxW + 12) p.x = -10;
          }

          const isLeaf = i / particles.length < clean;
          const flicker = 0.65 + 0.35 * Math.sin(now * 0.005 + p.phase);
          const a = p.alpha * flicker;

          if (isLeaf) {
            fxCtx.fillStyle =
              i % 2 === 0
                ? `rgba(155, 232, 106, ${a.toFixed(3)})`
                : `rgba(214, 255, 168, ${(a * 0.9).toFixed(3)})`;
            fxCtx.fillRect(p.x, p.y, p.size * 1.35, p.size * 0.95);
          } else {
            fxCtx.fillStyle =
              i % 3 === 0
                ? `rgba(255, 224, 140, ${a.toFixed(3)})`
                : `rgba(255, 118, 28, ${(a * 0.85).toFixed(3)})`;
            fxCtx.beginPath();
            fxCtx.arc(p.x, p.y, p.size * 0.72, 0, Math.PI * 2);
            fxCtx.fill();
          }
        }
        fxCtx.globalCompositeOperation = 'source-over';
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

  // One-Shot Timed Lock-In Impact on inner wordPunchRef (never conflicts with outer glide tween)
  const fireLockInImpact = useCallback(() => {
    burstRequestRef.current = true;
    if (!wordPunchRef.current || !flashRef.current) return;

    const tl = gsap.timeline();
    tl.to(wordPunchRef.current, { scale: 1.05, duration: 0.14, ease: 'power2.out' }, 0)
      .to(wordPunchRef.current, { scale: 1, duration: 0.36, ease: 'power2.inOut' }, 0.14)
      .fromTo(flashRef.current, { opacity: 0 }, { opacity: 0.85, duration: 0.12, ease: 'power2.out' }, 0)
      .to(flashRef.current, { opacity: 0, duration: 0.38, ease: 'power2.inOut' }, 0.12);

    if (shockwaveRef.current) {
      tl.fromTo(
        shockwaveRef.current,
        { scale: 0.25, opacity: 0.85 },
        { scale: 2.2, opacity: 0, duration: 0.58, ease: 'power2.out' },
        0
      );
    }
  }, []);

  // GSAP ScrollTrigger Choreography:
  // Single "BE THE CHANGE" assembles dead-center -> locks in -> glides smoothly into left column
  // while handheld glides in from the right & editorial paragraph + "PLAY OUR GAME" reveal below.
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
      const heavies = heavyCopyRefs.current.filter(Boolean);

      // Compute exact center offset from the un-transformed .vhh-title-slot anchor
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

      // Initial States
      gsap.set(prefixRef.current, { opacity: 0, y: 12 });
      gsap.set(wordPunchRef.current, { scale: 1 });
      gsap.set(flashRef.current, { opacity: 0 });
      gsap.set(shockwaveRef.current, { opacity: 0, scale: 0.25 });

      gsap.set(marqueeWrapRef.current, { opacity: 0 });
      gsap.set(skylineRef.current, { opacity: 0, yPercent: 35 });
      gsap.set(editorialBodyRef.current, { opacity: 0, y: 26, pointerEvents: 'none' });
      gsap.set(scrollDockRef.current, { opacity: 1 });

      // Smooth prefix fade-in before pin locks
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

      // Main Pinned Timeline (360vh desktop / 280vh mobile)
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

            // One-shot lock-in at 34%
            if (prev < 0.34 && p >= 0.34 && !lockInFiredRef.current) {
              lockInFiredRef.current = true;
              isIgnitedRef.current = true;
              setIsIgnited(true);
              fireLockInImpact();
            } else if (p < 0.28 && lockInFiredRef.current) {
              lockInFiredRef.current = false;
              isIgnitedRef.current = false;
              setIsIgnited(false);
            }

            // Thin smog inside live pixel game continuously across 0..70%
            const veilP = Math.max(0, Math.min(1, p / 0.7));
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
              else if (p < 0.7) scrollPromptRef.current.textContent = 'SCROLL TO ENTER THE WORLD';
              else scrollPromptRef.current.textContent = 'PLAY OUR GAME · OR KEEP SCROLLING';
            }

            prevProgressRef.current = p;
          },
        },
      });

      // Position unified title mover dead-center for 0..38%, then glide cleanly to (0, 0, scale: 1)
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

      // 0–34%: Scattered thin-grey letters converge left-to-right & crossfade via opacity to molten heavy copy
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
          heavies[i],
          { opacity: 0 },
          { opacity: 1, duration: letterDur * 0.7, ease: 'power2.inOut' },
          startAt + letterDur * 0.24
        );
      });

      // 40–72%: Coordinated Split Reveal — handheld glides in from right as title settles on left
      tl.to(marqueeWrapRef.current, { opacity: 1, duration: 0.3, ease: 'power2.out' }, 0.4)
        .to(skylineRef.current, { opacity: 1, yPercent: 0, duration: 0.32, ease: 'power2.out' }, 0.44)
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
        // 72–94%: Calm playable hold + subtle skyline parallax
        .to(skylineRef.current, { yPercent: -6, duration: 0.26, ease: 'none' }, 0.72)
        // 88–98%: Fade out bottom scroll dock cleanly before handing off to Highlights
        .to(scrollDockRef.current, { opacity: 0, duration: 0.1, ease: 'power1.out' }, 0.88);
    }, section);

    return () => {
      section.classList.remove('is-pinned');
      ctx.revert();
    };
  }, [letters, prefersReducedMotion, fireLockInImpact]);

  // Desktop mouse tilt (±6°) + Mobile finger-drag tilt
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

  // Tactile Hardware D-Pad & A-Button Handlers
  const bindDirButton = (dir) => ({
    onPointerDown: (e) => {
      e.preventDefault();
      e.stopPropagation();
      if (!isPlayingRef.current) enterPlayMode();
      setPressedBtns((prev) => ({ ...prev, [dir]: true }));
      gameEngineRef.current?.setVirtualDir(dir, true);
    },
    onPointerUp: (e) => {
      e.stopPropagation();
      setPressedBtns((prev) => ({ ...prev, [dir]: false }));
      gameEngineRef.current?.setVirtualDir(dir, false);
    },
    onPointerLeave: () => {
      setPressedBtns((prev) => ({ ...prev, [dir]: false }));
      gameEngineRef.current?.setVirtualDir(dir, false);
    },
    onPointerCancel: () => {
      setPressedBtns((prev) => ({ ...prev, [dir]: false }));
      gameEngineRef.current?.setVirtualDir(dir, false);
    },
  });

  const bindActionButton = () => ({
    onPointerDown: (e) => {
      e.preventDefault();
      e.stopPropagation();
      if (!isPlayingRef.current) {
        enterPlayMode();
        return;
      }
      setPressedBtns((prev) => ({ ...prev, act: true }));
      gameEngineRef.current?.setVirtualAction(true);
    },
    onPointerUp: (e) => {
      e.stopPropagation();
      setPressedBtns((prev) => ({ ...prev, act: false }));
      gameEngineRef.current?.setVirtualAction(false);
    },
    onPointerLeave: () => {
      setPressedBtns((prev) => ({ ...prev, act: false }));
      gameEngineRef.current?.setVirtualAction(false);
    },
    onPointerCancel: () => {
      setPressedBtns((prev) => ({ ...prev, act: false }));
      gameEngineRef.current?.setVirtualAction(false);
    },
  });

  const trashDone = hud.trash >= hud.totalTrash;
  const treesDone = hud.trees >= hud.totalTrees;

  const screenHoleStyle =
    useCustomRenders && deviceAssets.screenHole
      ? {
          position: 'absolute',
          left: `${deviceAssets.screenHole.left}%`,
          top: `${deviceAssets.screenHole.top}%`,
          width: `${deviceAssets.screenHole.width}%`,
          height: `${deviceAssets.screenHole.height}%`,
        }
      : undefined;

  return (
    <div className="vhh-seamless-bridge">
      <section
        ref={sectionRef}
        className={`vhh-section ${isIgnited ? 'is-ignited' : ''} ${
          isPlaying ? 'is-playing' : ''
        } ${gameWon ? 'is-complete' : ''} ${
          prefersReducedMotion ? 'is-reduced-motion' : ''
        }`}
        onPointerMove={handleSectionPointerMove}
        onPointerLeave={handleSectionPointerLeave}
        aria-label={`${prefix} ${word} Interactive Experience`}
      >
        {/* Unified Color Story: Cold Ash -> Molten Fire -> Eco Green (Opacity Only) */}
        <div className="vhh-bg-layer vhh-bg-cold" aria-hidden="true" />
        <div
          className="vhh-bg-layer vhh-bg-fire"
          style={{ opacity: isIgnited ? (1 - hud.cleanRatio * 0.85).toFixed(3) : 0 }}
          aria-hidden="true"
        />
        <div
          className="vhh-bg-layer vhh-bg-green"
          style={{ opacity: isIgnited ? (hud.cleanRatio * 0.95).toFixed(3) : 0 }}
          aria-hidden="true"
        />

        {/* Opposing Outlined "CHANGE" Background Marquee (~8% Opacity) */}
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

        {/* Bottom Pixel Skyline Silhouette Extending the Game World */}
        <div ref={skylineRef} className="vhh-pixel-skyline" aria-hidden="true">
          <svg
            className="vhh-skyline-svg vhh-skyline-ember"
            style={{ opacity: (1 - hud.cleanRatio * 0.8).toFixed(3) }}
            viewBox="0 0 1200 120"
            preserveAspectRatio="none"
          >
            <path d="M0 120V82h24V68h18v14h26V58l22-18 22 18v24h36V74h12V64h16v10h12v14h34V52l24-20 24 20v36h44V60h56V46l18-14v14l18-14v14l18-14v28h14V24h14v36h38V74h22V62h16v12h20v14h42V56l26-22 26 22v32h48V78h16V66h20v12h16v10h36V54l22-18 22 18v34h44V62h54V48l18-14v14l18-14v14l18-14v28h14V26h14v36h44V70h26V56l24-20 24 20v34h40v30H0Z" />
          </svg>
          <svg
            className="vhh-skyline-svg vhh-skyline-green"
            style={{ opacity: (hud.cleanRatio * 0.95).toFixed(3) }}
            viewBox="0 0 1200 120"
            preserveAspectRatio="none"
          >
            <path d="M0 120V82h24V68h18v14h26V58l22-18 22 18v24h36V74h12V64h16v10h12v14h34V52l24-20 24 20v36h44V60h56V46l18-14v14l18-14v14l18-14v28h14V24h14v36h38V74h22V62h16v12h20v14h42V56l26-22 26 22v32h48V78h16V66h20v12h16v10h36V54l22-18 22 18v34h44V62h54V48l18-14v14l18-14v14l18-14v28h14V26h14v36h44V70h26V56l24-20 24 20v34h40v30H0Z" />
          </svg>
        </div>

        {/* Reactive Embers -> Green Fireflies/Leaves + Leaking Chimney Smoke Canvas */}
        <canvas ref={fxCanvasRef} className="vhh-fx-canvas" aria-hidden="true" />

        <div className="vhh-vignette" aria-hidden="true" />

        {/* One-Shot Lock-In Shockwave + Flash */}
        <div ref={shockwaveRef} className="vhh-shockwave-ring" aria-hidden="true" />
        <div ref={flashRef} className="vhh-flash-overlay" aria-hidden="true" />

        {/* UNIFIED EDITORIAL + HANDHELD SPLIT GRID */}
        <div className="vhh-split-grid">
          {/* LEFT COLUMN: Single Gliding Title + Integrated Paragraph + "PLAY OUR GAME" Callout */}
          <div className="vhh-editorial-col">
            {/* Static Un-Transformed Anchor Slot for Exact Center->Left Glide Math */}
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
                          ref={(el) => (heavyCopyRefs.current[idx] = el)}
                          className="vhh-letter-copy vhh-copy-heavy"
                        >
                          {char}
                        </span>
                      </span>
                    ))}
                  </h2>
                </div>
              </div>
            </div>

            {/* Editorial Copy + "PLAY OUR GAME" Card (Fades in cleanly once title glides left) */}
            <div ref={editorialBodyRef} className="vhh-editorial-body">
              <div className="vhh-story-block">
                <p className="vhh-story-paragraph">{themeData.paragraph}</p>
              </div>

              {/* Integrated "PLAY OUR GAME" Launch Card */}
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

              {/* Footer Row: Dates + Register + Mobile Gyro */}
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

          {/* RIGHT COLUMN (DESKTOP) / CENTER (MOBILE): 2.5D WIDE HANDHELD */}
          <div
            ref={deviceEntranceRef}
            className="vhh-device-col"
            onTouchStart={handleDeviceTouchStart}
            onTouchMove={handleDeviceTouchMove}
            onTouchEnd={handleDeviceTouchEnd}
          >
            {/* Play Mode Top Bar (Live Stats Appear Strictly During Active Play) */}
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

            {isPlaying && isTouchDevice && (
              <p className="vhh-rotate-hint" aria-hidden="true">
                ROTATE PHONE FOR WIDER VIEW · USE D-PAD + A
              </p>
            )}

            {/* 2.5D Tilting Handheld Assembly */}
            <div ref={deviceTiltRef} className="vhh-handheld-tilt-rig">
              {/* Directional Screen Glow Cast Onto Page (Orange -> Green) */}
              <div
                className="vhh-screen-spill spill-polluted"
                style={{ opacity: (1 - hud.cleanRatio * 0.85).toFixed(3) }}
                aria-hidden="true"
              />
              <div
                className="vhh-screen-spill spill-clean"
                style={{ opacity: (hud.cleanRatio * 0.95).toFixed(3) }}
                aria-hidden="true"
              />

              <div className={`vhh-handheld-body ${useCustomRenders ? 'is-custom-art' : ''}`}>
                {useCustomRenders && deviceAssets.shadowWebp && (
                  <img src={deviceAssets.shadowWebp} alt="" className="vhh-art-layer vhh-art-shadow" />
                )}
                {useCustomRenders && deviceAssets.bodyWebp && (
                  <img src={deviceAssets.bodyWebp} alt="" className="vhh-art-layer vhh-art-body" />
                )}

                {/* Left Control Wing: Tactile D-Pad */}
                <div className="vhh-wing vhh-wing-left">
                  <div className="vhh-speaker-grille" aria-hidden="true">
                    <span />
                    <span />
                    <span />
                    <span />
                  </div>

                  <div className="vhh-dpad" role="group" aria-label="Directional Pad">
                    <button
                      type="button"
                      className={`vhh-dpad-arm dpad-up ${pressedBtns.up ? 'is-lit' : ''}`}
                      aria-label="Move Up"
                      {...bindDirButton('up')}
                    />
                    <button
                      type="button"
                      className={`vhh-dpad-arm dpad-right ${pressedBtns.right ? 'is-lit' : ''}`}
                      aria-label="Move Right"
                      {...bindDirButton('right')}
                    />
                    <button
                      type="button"
                      className={`vhh-dpad-arm dpad-down ${pressedBtns.down ? 'is-lit' : ''}`}
                      aria-label="Move Down"
                      {...bindDirButton('down')}
                    />
                    <button
                      type="button"
                      className={`vhh-dpad-arm dpad-left ${pressedBtns.left ? 'is-lit' : ''}`}
                      aria-label="Move Left"
                      {...bindDirButton('left')}
                    />
                    <span className="vhh-dpad-pivot" aria-hidden="true" />
                  </div>
                </div>

                {/* Recessed 480x272 Live Pixel Canvas */}
                <div className="vhh-screen-bezel" style={screenHoleStyle}>
                  <canvas
                    ref={gameCanvasRef}
                    className="vhh-game-canvas"
                    aria-label="Be The Change Pixel Game Screen"
                  />

                  {useCustomRenders && deviceAssets.glassWebp ? (
                    <img src={deviceAssets.glassWebp} alt="" className="vhh-art-glass" />
                  ) : (
                    <div className="vhh-glass-sheen" aria-hidden="true" />
                  )}

                  {/* Clean Idle Screen Prompt */}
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
                </div>

                {/* Right Control Wing: Power LED + Physical "A" Button */}
                <div className="vhh-wing vhh-wing-right">
                  <div className="vhh-status-led-row" aria-hidden="true">
                    <span className={`vhh-led ${gameWon ? 'is-green' : 'is-ember'}`} />
                    <span className="vhh-model-mark">V·27</span>
                  </div>

                  <button
                    type="button"
                    className={`vhh-action-btn ${pressedBtns.act ? 'is-lit' : ''}`}
                    aria-label="Action Button A"
                    {...bindActionButton()}
                  >
                    <span>A</span>
                  </button>

                  <div className="vhh-speaker-grille" aria-hidden="true">
                    <span />
                    <span />
                    <span />
                    <span />
                  </div>
                </div>
              </div>
            </div>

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

        {/* Bottom Scroll Guide (Fades cleanly out before unpinning into Highlights) */}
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
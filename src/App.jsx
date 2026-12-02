import React, { lazy, Suspense, useCallback, useEffect, useRef, useState } from 'react';
import { Routes, Route, useLocation } from 'react-router-dom';
import gsap from 'gsap';
import { ScrollTrigger } from 'gsap/ScrollTrigger';
import RitualLoader from './RitualLoader';
import HeroParallax from './HeroParallax';
import Navbar from './Navbar';
import ThemeSection from './ThemeSection';
import { DEFAULT_REVEL_LINEUP } from './revelLineupConfig';
import { showcaseConfig } from './components/showcaseConfig';
import Footer from './components/Footer/Footer';

gsap.registerPlugin(ScrollTrigger);

// Code-split heavy below-the-fold sections (Three.js, Gallery, etc.)
const HighlightsSection = lazy(() => import('./components/HighlightsSection'));
const RevelCRTStage = lazy(() => import('./RevelCRTStage'));
const ArcShowcaseSection = lazy(() => import('./components/ArcShowcaseSection'));
const ElasticGallery = lazy(() => import('./components/gallery/ElasticGallery'));
const EventCatalogPage = lazy(() =>
  import('./components/events/EventCatalogPage')
);

// Mounts a lazy section when the user scrolls within rootMargin of it
function LazySection({ id, minHeight = '60vh', rootMargin = '700px 0px', children }) {
  const containerRef = useRef(null);
  const [shouldMount, setShouldMount] = useState(false);

  useEffect(() => {
    const el = containerRef.current;
    if (!el || shouldMount) return;

    if (!('IntersectionObserver' in window)) {
      setShouldMount(true);
      return;
    }

    const observer = new IntersectionObserver(
      ([entry]) => {
        if (entry.isIntersecting) {
          setShouldMount(true);
          observer.disconnect();
        }
      },
      { rootMargin }
    );

    observer.observe(el);
    return () => observer.disconnect();
  }, [shouldMount, rootMargin]);

  // Recalculate ScrollTrigger positions once a lazy section mounts
  useEffect(() => {
    if (!shouldMount) return;
    const timer = setTimeout(() => ScrollTrigger.refresh(), 200);
    return () => clearTimeout(timer);
  }, [shouldMount]);

  return (
    <div
      id={id}
      ref={containerRef}
      style={{
        scrollMarginTop: '80px',
        minHeight: shouldMount ? undefined : minHeight,
      }}
    >
      {shouldMount ? (
        <Suspense fallback={<div style={{ minHeight }} />}>{children}</Suspense>
      ) : null}
    </div>
  );
}

// Resets scroll position on route change without re-triggering smooth scroll lag
function ScrollManager() {
  const { pathname, hash } = useLocation();

  useEffect(() => {
    if (!hash) {
      window.scrollTo(0, 0);
    }
  }, [pathname, hash]);

  return null;
}

function HomePage({ hasEntered, onHeroReady }) {
  useEffect(() => {
    if (!hasEntered) return;

    const timer = setTimeout(() => {
      ScrollTrigger.refresh();
    }, 150);

    // Background warm-up after user enters (never delays RitualLoader)
    const isDesktop = window.innerWidth > 768;
    let warmDroneVideo = null;
    let warmLoopVideo = null;

    if (isDesktop) {
      warmDroneVideo = document.createElement('video');
      warmDroneVideo.preload = 'auto';
      warmDroneVideo.muted = true;
      warmDroneVideo.playsInline = true;
      warmDroneVideo.src = '/drone_8s_web.mp4';
      warmDroneVideo.load();
    }

    warmLoopVideo = document.createElement('video');
    warmLoopVideo.preload = 'metadata';
    warmLoopVideo.muted = true;
    warmLoopVideo.playsInline = true;
    warmLoopVideo.src = '/loop_video.mp4';
    warmLoopVideo.load();

    return () => {
      clearTimeout(timer);
      if (warmDroneVideo) {
        warmDroneVideo.removeAttribute('src');
        warmDroneVideo.load();
      }
      if (warmLoopVideo) {
        warmLoopVideo.removeAttribute('src');
        warmLoopVideo.load();
      }
    };
  }, [hasEntered]);

  return (
    <>
      <HeroParallax isActive={hasEntered} onReady={onHeroReady} />

      <ThemeSection />

      {/* Solid background wrapper at z-index: 5 so downstream sections cleanly cover fixed backdrop */}
      <div style={{ position: 'relative', zIndex: 5, backgroundColor: '#050505' }}>
        <LazySection id="highlights" minHeight="80vh">
          <HighlightsSection />
        </LazySection>

        {/* Revel CRT Stage: starts loading 1400px before viewport */}
        <LazySection id="revel" minHeight="100vh" rootMargin="1400px 0px">
          <RevelCRTStage
            droneSrc="/drone_8s_web.mp4"
            mobileDroneSrc="/drone_8s_mobile.mp4"
            loopSrc="/loop_video.mp4"
            lineup={DEFAULT_REVEL_LINEUP}
          />
        </LazySection>

        <LazySection id="showcase" minHeight="90vh">
          <ArcShowcaseSection
            id="showcase-inner"
            workshops={showcaseConfig.workshops}
            competitions={showcaseConfig.competitions}
          />
        </LazySection>

        {/* AutoExpo / Gallery anchor */}
        <LazySection id="autoexpo" minHeight="80vh">
          <ElasticGallery />
        </LazySection>
      </div>
    </>
  );
}

function BlankPage({ title }) {
  return (
    <main
      style={{
        minHeight: '100vh',
        background: '#080507',
        color: '#fff',
        display: 'grid',
        placeItems: 'center',
        paddingTop: '80px',
      }}
    >
      <h1 style={{ letterSpacing: '0.16em', textTransform: 'uppercase' }}>{title}</h1>
    </main>
  );
}

function App() {
  const location = useLocation();
  const isInitialHome = location.pathname === '/';

  const [showLoader] = useState(isInitialHome);
  const [hasEntered, setHasEntered] = useState(!isInitialHome);
  const [loadProgress, setLoadProgress] = useState(15);
  const [readyFlags, setReadyFlags] = useState({
    hero: !isInitialHome,
    criticalAssets: false,
  });

  const handleHeroReady = useCallback(() => {
    setReadyFlags((prev) => ({ ...prev, hero: true }));
    setLoadProgress((prev) => Math.max(prev, 65));
  }, []);

  // Critical path ONLY: eager images + fonts (never blocked by videos)
  useEffect(() => {
    let cancelled = false;

    const verifyCriticalAssets = async () => {
      await new Promise((resolve) =>
        requestAnimationFrame(() => requestAnimationFrame(resolve))
      );

      const eagerImages = Array.from(document.querySelectorAll('img')).filter(
        (img) => img.loading !== 'lazy'
      );

      const imgPromises = eagerImages.map((img) => {
        if (img.complete && img.naturalWidth > 0) return Promise.resolve();
        return new Promise((resolve) => {
          img.addEventListener('load', resolve, { once: true });
          img.addEventListener('error', resolve, { once: true });
        });
      });

      const fontPromise = document.fonts ? document.fonts.ready : Promise.resolve();
      const emergencyTimeout = new Promise((resolve) => setTimeout(resolve, 4000));

      await Promise.race([
        Promise.all([...imgPromises, fontPromise]),
        emergencyTimeout,
      ]);

      if (!cancelled) {
        setLoadProgress(100);
        setReadyFlags((prev) => ({ ...prev, criticalAssets: true }));
      }
    };

    verifyCriticalAssets();
    return () => {
      cancelled = true;
    };
  }, []);

  const allReady = readyFlags.hero && readyFlags.criticalAssets;

  return (
    <>
      <ScrollManager />

      {/* RitualLoader unmounts itself after its 650ms exit transition */}
      {showLoader && (
        <RitualLoader
          isSceneReady={allReady}
          progressValue={loadProgress}
          onEnter={() => setHasEntered(true)}
        />
      )}

      <Navbar />

      <Routes>
        <Route
          path="/"
          element={
            <HomePage
              hasEntered={hasEntered}
              onHeroReady={handleHeroReady}
            />
          }
        />
        <Route
          path="/workshops"
          element={
            <Suspense fallback={<div style={{ minHeight: '100vh', background: '#0a0808' }} />}>
              <EventCatalogPage mode="workshops" />
            </Suspense>
          }
        />
        <Route
          path="/competitions"
          element={
            <Suspense fallback={<div style={{ minHeight: '100vh', background: '#0a0808' }} />}>
              <EventCatalogPage mode="competitions" />
            </Suspense>
          }
        />
        <Route path="/register" element={<BlankPage title="Register" />} />
      </Routes>

      <Footer />
    </>
  );
}

export default App;
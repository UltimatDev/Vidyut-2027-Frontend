import React, { Component, lazy, Suspense, useCallback, useEffect, useRef, useState } from 'react';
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

import oldTvFrameImg from './old-tv-frame.webp';

gsap.registerPlugin(ScrollTrigger);

// Code-split heavy below-the-fold sections
const HighlightsSection = lazy(() => import('./components/HighlightsSection'));
const RevelCRTStage = lazy(() => import('./RevelCRTStage'));
const ArcShowcaseSection = lazy(() => import('./components/ArcShowcaseSection'));
const ElasticGallery = lazy(() => import('./components/gallery/ElasticGallery'));
const EventCatalogPage = lazy(() =>
  import('./components/events/EventCatalogPage')
);

// Prevents a single route error from unmounting Navbar, Footer, and the whole app
class RouteErrorBoundary extends Component {
  constructor(props) {
    super(props);
    this.state = { error: null };
  }

  static getDerivedStateFromError(error) {
    return { error };
  }

  render() {
    if (this.state.error) {
      return (
        <main
          style={{
            minHeight: '100vh',
            background: '#0c061a',
            color: '#f8fafc',
            padding: '120px 24px 64px',
            fontFamily: 'monospace',
          }}
        >
          <div
            style={{
              maxWidth: '760px',
              margin: '0 auto',
              padding: '24px',
              background: '#160b2e',
              border: '1.5px solid #ff2a6d',
            }}
          >
            <h2 style={{ margin: '0 0 12px', color: '#ff2a6d' }}>
              ROUTE RENDER ERROR
            </h2>
            <p style={{ margin: '0 0 16px', color: '#fbbf24' }}>
              {this.state.error.message}
            </p>
            <button
              type="button"
              onClick={() => this.setState({ error: null })}
              style={{
                padding: '10px 16px',
                background: '#ff2a6d',
                color: '#fff',
                border: '1px solid #00f0ff',
                cursor: 'pointer',
                fontFamily: 'monospace',
                fontWeight: 700,
              }}
            >
              RETRY RENDER
            </button>
          </div>
        </main>
      );
    }

    return this.props.children;
  }
}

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

      <div style={{ position: 'relative', zIndex: 5, backgroundColor: '#050505' }}>
        <LazySection id="highlights" minHeight="80vh">
          <HighlightsSection />
        </LazySection>

        <LazySection id="revel" minHeight="100vh" rootMargin="1400px 0px">
          <RevelCRTStage
            droneSrc="/drone_8s_web.mp4"
            mobileDroneSrc="/drone_8s_mobile.mp4"
            loopSrc="/loop_video.mp4"
            tvFrameSrc={oldTvFrameImg}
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
        background: '#0c061a',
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

      {showLoader && (
        <RitualLoader
          isSceneReady={allReady}
          progressValue={loadProgress}
          onEnter={() => setHasEntered(true)}
        />
      )}

      <Navbar />

      <RouteErrorBoundary key={location.pathname}>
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
          <Route path="/about" element={<BlankPage title="About" />} />
          <Route
            path="/workshops"
            element={
              <Suspense fallback={<div style={{ minHeight: '100vh', background: '#0c061a' }} />}>
                <EventCatalogPage mode="workshops" />
              </Suspense>
            }
          />
          <Route
            path="/competitions"
            element={
              <Suspense fallback={<div style={{ minHeight: '100vh', background: '#0c061a' }} />}>
                <EventCatalogPage mode="competitions" />
              </Suspense>
            }
          />
          <Route path="/register" element={<BlankPage title="Register" />} />
        </Routes>
      </RouteErrorBoundary>

      <Footer />
    </>
  );
}

export default App;
import { useState, useEffect, useRef } from 'react';
import { NavLink, Link, useLocation, useNavigate } from 'react-router-dom';
import { motion, AnimatePresence, useReducedMotion } from 'framer-motion';
import defaultLogo from './logo.svg';
import './Navbar.css';

const DEFAULT_LINKS = [
  { label: 'HOME', to: '/' },
  { label: 'ABOUT', to: '/about' },
  { label: 'WORKSHOPS', to: '/workshops' },
  { label: 'COMPETITIONS', to: '/competitions' },
  { label: 'REVEL', to: '/#revel' },
  { label: 'AUTOEXPO', to: '/#autoexpo' },
  { label: 'HIGHLIGHTS', to: '/#highlights' },
];

const REGISTER_LINK = { label: 'REGISTER', to: '/register' };

const SPARKS = [
  { id: 1, left: '22%', size: 3, duration: 3.4, delay: 0.1 },
  { id: 2, left: '50%', size: 4, duration: 3.8, delay: 0.35 },
  { id: 3, left: '78%', size: 3, duration: 3.2, delay: 0.2 },
];

export default function Navbar({
  links = DEFAULT_LINKS,
  registerLink = REGISTER_LINK,
  logoSrc = defaultLogo,
}) {
  const [isScrolled, setIsScrolled] = useState(false);
  const [menuOpen, setMenuOpen] = useState(false);
  const tickingRef = useRef(false);

  const prefersReducedMotion = useReducedMotion();
  const location = useLocation();
  const navigate = useNavigate();

  const navItems = Array.isArray(links)
    ? links
    : [...(links?.left || []), ...(links?.right || [])];

  useEffect(() => {
    const updateScroll = () => {
      const scrolled = window.scrollY > 40;
      setIsScrolled((prev) => (prev !== scrolled ? scrolled : prev));
      tickingRef.current = false;
    };

    updateScroll();

    const onScroll = () => {
      if (!tickingRef.current) {
        window.requestAnimationFrame(updateScroll);
        tickingRef.current = true;
      }
    };

    window.addEventListener('scroll', onScroll, { passive: true });
    return () => window.removeEventListener('scroll', onScroll);
  }, []);

  useEffect(() => {
    setMenuOpen(false);
  }, [location.pathname]);

  useEffect(() => {
    if (!menuOpen) return;

    const prevOverflow = document.body.style.overflow;
    document.body.style.overflow = 'hidden';

    const onKeyDown = (e) => {
      if (e.key === 'Escape') setMenuOpen(false);
    };

    window.addEventListener('keydown', onKeyDown);
    return () => {
      document.body.style.overflow = prevOverflow;
      window.removeEventListener('keydown', onKeyDown);
    };
  }, [menuOpen]);

  const triggerRevelScroll = () => {
    if (typeof window.scrollToRevelCards === 'function') {
      window.scrollToRevelCards();
    } else {
      window.dispatchEvent(new Event('revel:jump-to-cards'));
    }
  };

  const scrollToTarget = (targetId) => {
    if (targetId === 'revel') {
      triggerRevelScroll();
      return;
    }
    const element = document.getElementById(targetId);
    if (element) {
      element.scrollIntoView({ behavior: 'smooth', block: 'start' });
    }
  };

  const handleNavClick = (e, to) => {
    // Unlock body overflow immediately so smooth scroll isn't blocked while drawer closes
    document.body.style.overflow = '';
    setMenuOpen(false);

    if (to === '/' && location.pathname === '/') {
      e.preventDefault();
      window.scrollTo({ top: 0, behavior: 'smooth' });
      return;
    }

    if (to.startsWith('/#')) {
      e.preventDefault();
      const targetId = to.replace('/#', '');

      if (location.pathname === '/') {
        // Wait 1 frame for drawer overflow unlock to apply
        requestAnimationFrame(() => scrollToTarget(targetId));
      } else {
        navigate('/');
        // Wait for HomePage routes to mount before scrolling
        setTimeout(() => scrollToTarget(targetId), 150);
      }
    }
  };

  const drawerVariants = prefersReducedMotion
    ? {
        closed: { opacity: 0 },
        open: { opacity: 1, transition: { duration: 0.18 } },
        exit: { opacity: 0, transition: { duration: 0.15 } },
      }
    : {
        closed: { opacity: 0, y: -14 },
        open: {
          opacity: 1,
          y: 0,
          transition: { duration: 0.32, ease: [0.22, 1, 0.36, 1] },
        },
        exit: {
          opacity: 0,
          y: -10,
          transition: { duration: 0.22, ease: [0.4, 0, 1, 1] },
        },
      };

  return (
    <>
      <header className={`navbar ${isScrolled ? 'navbar--scrolled' : ''}`}>
        <nav className="navbar__inner" aria-label="Main">
          <div className="navbar__left">
            <button
              type="button"
              className="navbar__menu-btn"
              aria-label="Open menu"
              aria-expanded={menuOpen}
              aria-controls="ember-nav-drawer"
              onClick={() => setMenuOpen(true)}
            >
              <span className="navbar__menu-bars" aria-hidden="true">
                <span className="navbar__menu-bar" />
                <span className="navbar__menu-bar" />
              </span>
            </button>
          </div>

          <Link
            to="/"
            className="navbar__logo"
            aria-label="Vidyut Home"
            onClick={(e) => handleNavClick(e, '/')}
          >
            <img src={logoSrc} alt="Vidyut Logo" />
          </Link>

          <div className="navbar__right">
            <Link to={registerLink.to} className="navbar__register">
              {registerLink.label}
            </Link>
          </div>
        </nav>
      </header>

      <AnimatePresence>
        {menuOpen && (
          <motion.div
            id="ember-nav-drawer"
            className="ember-drawer"
            role="dialog"
            aria-modal="true"
            aria-label="Site Navigation"
            variants={drawerVariants}
            initial="closed"
            animate="open"
            exit="exit"
          >
            {!prefersReducedMotion && (
              <div className="ember-drawer__sparks" aria-hidden="true">
                {SPARKS.map((spark) => (
                  <motion.span
                    key={spark.id}
                    className="ember-spark"
                    style={{
                      left: spark.left,
                      width: spark.size,
                      height: spark.size,
                    }}
                    initial={{ y: 0, opacity: 0 }}
                    animate={{
                      y: '-90vh',
                      opacity: [0, 0.75, 0],
                    }}
                    transition={{
                      duration: spark.duration,
                      delay: spark.delay,
                      repeat: Infinity,
                      ease: 'linear',
                    }}
                  />
                ))}
              </div>
            )}

            <div className="ember-drawer__top">
              <button
                type="button"
                className="ember-drawer__close"
                aria-label="Close menu"
                onClick={() => setMenuOpen(false)}
              >
                &times;
              </button>

              <Link
                to="/"
                className="navbar__logo"
                aria-label="Vidyut Home"
                onClick={(e) => handleNavClick(e, '/')}
              >
                <img src={logoSrc} alt="Vidyut Logo" />
              </Link>

              <div />
            </div>

            <nav className="ember-drawer__nav" aria-label="Full Menu">
              <ul className="ember-drawer__list">
                {navItems.map((item, idx) => {
                  const isHashLink = item.to.startsWith('/#');

                  return (
                    <motion.li
                      key={item.label}
                      initial={
                        prefersReducedMotion ? false : { opacity: 0, y: 12 }
                      }
                      animate={{ opacity: 1, y: 0 }}
                      transition={{
                        duration: 0.25,
                        delay: prefersReducedMotion ? 0 : 0.05 + idx * 0.04,
                        ease: [0.22, 1, 0.36, 1],
                      }}
                    >
                      {isHashLink ? (
                        <a
                          href={item.to}
                          className="ember-drawer__link"
                          onClick={(e) => handleNavClick(e, item.to)}
                        >
                          {item.label}
                        </a>
                      ) : (
                        <NavLink
                          to={item.to}
                          end={item.to === '/'}
                          className={({ isActive }) =>
                            `ember-drawer__link ${isActive ? 'active' : ''}`
                          }
                          onClick={(e) => handleNavClick(e, item.to)}
                        >
                          {item.label}
                        </NavLink>
                      )}
                    </motion.li>
                  );
                })}
              </ul>
            </nav>

            <div className="ember-drawer__bottom">
              <Link
                to={registerLink.to}
                className="navbar__register"
                onClick={() => setMenuOpen(false)}
              >
                {registerLink.label}
              </Link>
            </div>
          </motion.div>
        )}
      </AnimatePresence>
    </>
  );
}
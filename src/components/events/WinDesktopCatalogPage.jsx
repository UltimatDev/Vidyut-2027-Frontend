import React, { useDeferredValue, useEffect, useMemo, useState } from 'react';
import { Link, useNavigate, useSearchParams } from 'react-router-dom';
import { getEventsByType } from '../../data/eventsData';
import CommandSearchBar from './CommandSearchBar';
import WinEventCard from './WinEventCard';
import WinEventModal from './WinEventModal';
import './WinDesktopCatalog.css';

export default function WinDesktopCatalogPage({ mode = 'competitions' }) {
  const isWorkshop = mode === 'workshops';
  const eventType = isWorkshop ? 'workshop' : 'competition';
  const navigate = useNavigate();

  const allItems = useMemo(() => getEventsByType(eventType), [eventType]);

  const categories = useMemo(() => {
    const counts = allItems.reduce((acc, item) => {
      acc[item.category] = (acc[item.category] || 0) + 1;
      return acc;
    }, {});
    return [
      { label: 'ALL', count: allItems.length },
      ...Object.entries(counts).map(([label, count]) => ({ label, count })),
    ];
  }, [allItems]);

  const [searchParams, setSearchParams] = useSearchParams();
  const [query, setQuery] = useState(searchParams.get('q') || '');
  const activeCat = searchParams.get('cat') || 'ALL';
  const activeDay = searchParams.get('day') || 'ALL';
  const [selectedEvent, setSelectedEvent] = useState(null);
  const [startOpen, setStartOpen] = useState(false);
  const [clock, setClock] = useState('09:00 AM');

  useEffect(() => {
    const updateClock = () => {
      const now = new Date();
      setClock(
        now.toLocaleTimeString([], { hour: '2-digit', minute: '2-digit' })
      );
    };
    updateClock();
    const timer = setInterval(updateClock, 30000);
    return () => clearInterval(timer);
  }, []);

  const deferredQuery = useDeferredValue(query.trim().toLowerCase());

  const updateFilter = (key, value) => {
    const next = new URLSearchParams(searchParams);
    if (!value || value === 'ALL') {
      next.delete(key);
    } else {
      next.set(key, value);
    }
    setSearchParams(next, { replace: true });
  };

  const filteredEvents = useMemo(() => {
    return allItems.filter((item) => {
      if (activeCat !== 'ALL' && item.category !== activeCat) return false;
      if (activeDay !== 'ALL' && item.day !== activeDay) return false;
      if (deferredQuery && !item._searchIndex.includes(deferredQuery)) {
        return false;
      }
      return true;
    });
  }, [allItems, activeCat, activeDay, deferredQuery]);

  const resetAll = () => {
    setQuery('');
    setSearchParams({}, { replace: true });
  };

  return (
    <main
      className={`win-desktop ${
        isWorkshop ? 'win-desktop--workshops' : 'win-desktop--competitions'
      }`}
      onClick={() => {
        if (startOpen) setStartOpen(false);
      }}
    >
      {/* Subtle Dithered Desktop Wallpaper Texture */}
      <div className="win-desktop__dither" aria-hidden="true" />

      <div className="win-desktop__workspace">
        {/* Left Desktop Shortcut Icons */}
        <aside className="win-shortcuts" aria-label="Desktop shortcuts">
          <button
            type="button"
            className={`win-shortcut ${!isWorkshop ? 'win-shortcut--active' : ''}`}
            onClick={() => navigate('/competitions')}
          >
            <span className="win-shortcut__icon" aria-hidden="true">
              [⚔]
            </span>
            <span className="win-shortcut__label">Competitions.dir</span>
          </button>

          <button
            type="button"
            className={`win-shortcut ${isWorkshop ? 'win-shortcut--active' : ''}`}
            onClick={() => navigate('/workshops')}
          >
            <span className="win-shortcut__icon" aria-hidden="true">
              [⚙]
            </span>
            <span className="win-shortcut__label">Workshops.dir</span>
          </button>

          <button
            type="button"
            className="win-shortcut"
            onClick={resetAll}
          >
            <span className="win-shortcut__icon" aria-hidden="true">
              [↻]
            </span>
            <span className="win-shortcut__label">Reset_View.bat</span>
          </button>

          <Link to="/register" className="win-shortcut">
            <span className="win-shortcut__icon" aria-hidden="true">
              [★]
            </span>
            <span className="win-shortcut__label">Register.exe</span>
          </Link>
        </aside>

        {/* Main Content Column: CMD Bar + 3-to-4 Column Grid */}
        <div className="win-desktop__main">
          <CommandSearchBar
            mode={mode}
            query={query}
            onQueryChange={(val) => {
              setQuery(val);
              updateFilter('q', val);
            }}
            activeDay={activeDay}
            onDayChange={(day) => updateFilter('day', day)}
            activeCat={activeCat}
            onCatChange={(cat) => updateFilter('cat', cat)}
            categories={categories}
            totalCount={allItems.length}
            filteredCount={filteredEvents.length}
            onReset={resetAll}
          />

          {filteredEvents.length > 0 ? (
            <section className="win-grid" aria-label="Event windows">
              {filteredEvents.map((event, idx) => (
                <WinEventCard
                  key={event.id}
                  event={event}
                  index={idx}
                  onSelect={setSelectedEvent}
                />
              ))}
            </section>
          ) : (
            <div className="win-window win-empty">
              <div className="win-titlebar">
                <span className="win-titlebar__text">FIND.EXE — Alert</span>
              </div>
              <div className="win-empty__body">
                <p>
                  &gt; ERROR 404: No matching programs found in C:\VIDYUT27\
                  {isWorkshop ? 'WORKSHOPS' : 'COMPETITIONS'}.
                </p>
                <button
                  type="button"
                  className="win-btn win-btn--primary"
                  onClick={resetAll}
                >
                  RUN RESET_VIEW.BAT
                </button>
              </div>
            </div>
          )}
        </div>
      </div>

      {/* Bottom Windows Taskbar */}
      <footer
        className="win-taskbar"
        onClick={(e) => e.stopPropagation()}
        aria-label="Desktop taskbar"
      >
        <div className="win-taskbar__left">
          <button
            type="button"
            className={`win-start-btn ${startOpen ? 'win-start-btn--active' : ''}`}
            onClick={() => setStartOpen((prev) => !prev)}
            aria-expanded={startOpen}
          >
            <span aria-hidden="true">⊞</span>
            <span>Start</span>
          </button>

          <div className="win-taskbar__divider" />

          <div className="win-task-tab win-task-tab--active">
            C:\VIDYUT27\{isWorkshop ? 'WORKSHOPS' : 'COMPETITIONS'}
          </div>

          {selectedEvent && (
            <div className="win-task-tab win-task-tab--active">
              {selectedEvent.title} — Properties
            </div>
          )}
        </div>

        <div className="win-taskbar__tray">
          <span>VIDYUT &apos;27</span>
          <span>{clock}</span>
        </div>

        {/* Classic Windows Start Menu Popup */}
        {startOpen && (
          <div className="win-start-menu" role="menu">
            <div className="win-start-menu__banner">
              <span>VIDYUT OS &apos;27</span>
            </div>
            <ul className="win-start-menu__list">
              <li>
                <Link to="/" onClick={() => setStartOpen(false)}>
                  Home_Desktop.exe
                </Link>
              </li>
              <li>
                <Link to="/workshops" onClick={() => setStartOpen(false)}>
                  Workshops_Folder.dir
                </Link>
              </li>
              <li>
                <Link to="/competitions" onClick={() => setStartOpen(false)}>
                  Competitions_Folder.dir
                </Link>
              </li>
              <li>
                <Link to="/#revel" onClick={() => setStartOpen(false)}>
                  Revel_CRT_Player.exe
                </Link>
              </li>
              <li>
                <Link to="/#autoexpo" onClick={() => setStartOpen(false)}>
                  AutoExpo_Gallery.exe
                </Link>
              </li>
              <li className="win-start-menu__sep" />
              <li>
                <Link to="/register" onClick={() => setStartOpen(false)}>
                  Register_Now.bat
                </Link>
              </li>
            </ul>
          </div>
        )}
      </footer>

      {/* Single Shared Properties Modal */}
      <WinEventModal
        event={selectedEvent}
        onClose={() => setSelectedEvent(null)}
      />
    </main>
  );
}
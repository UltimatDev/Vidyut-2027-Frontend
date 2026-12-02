import React, { useDeferredValue, useMemo, useState } from 'react';
import { NavLink, useSearchParams } from 'react-router-dom';
import { EVENTS_DATA, getEventsByType } from '../../data/eventsData';
import CommandSearchBar from './CommandSearchBar';
import WinEventCard from './WinEventCard';
import WinEventModal from './WinEventModal';
import './WinDesktopCatalog.css';

export default function WinDesktopCatalogPage({ mode = 'competitions' }) {
  const isWorkshop = mode === 'workshops';
  const eventType = isWorkshop ? 'workshop' : 'competition';

  const allItems = useMemo(() => getEventsByType(eventType), [eventType]);

  const totalCompetitions = useMemo(
    () => EVENTS_DATA.filter((e) => e.type === 'competition').length,
    []
  );
  const totalWorkshops = useMemo(
    () => EVENTS_DATA.filter((e) => e.type === 'workshop').length,
    []
  );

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

  const hasActiveFilters =
    Boolean(query.trim()) || activeCat !== 'ALL' || activeDay !== 'ALL';

  const resetAll = () => {
    setQuery('');
    setSearchParams({}, { replace: true });
  };

  return (
    <main
      className={`win-desktop ${
        isWorkshop ? 'win-desktop--workshops' : 'win-desktop--competitions'
      }`}
    >
      {/* Subtle Halftone Wallpaper Texture */}
      <div className="win-desktop__dither" aria-hidden="true" />

      <div className="win-desktop__container">
        {/* Single Centered Windows Explorer Window */}
        <section
          className="win-explorer-window"
          aria-label="Vidyut 27 Event Explorer"
        >
          {/* Classic Windows Title Bar */}
          <div className="win-titlebar">
            <div className="win-titlebar__left">
              <span className="win-titlebar__badge" aria-hidden="true">
                V27
              </span>
              <span className="win-titlebar__text">
                Vidyut &apos;27 Event Explorer — 22–24 Jan 2027
              </span>
            </div>

            <div className="win-titlebar__controls" aria-hidden="true">
              <span className="win-ctrl-box">_</span>
              <span className="win-ctrl-box">□</span>
              <span className="win-ctrl-box">×</span>
            </div>
          </div>

          {/* Clear One-Click Directory Tabs */}
          <nav
            className="win-folder-tabs"
            aria-label="Switch between Competitions and Workshops"
          >
            <NavLink
              to="/competitions"
              className={({ isActive }) =>
                `win-folder-tab ${isActive ? 'win-folder-tab--active' : ''}`
              }
            >
              <span>Competitions</span>
              <span className="win-folder-tab__count">{totalCompetitions}</span>
            </NavLink>

            <NavLink
              to="/workshops"
              className={({ isActive }) =>
                `win-folder-tab ${isActive ? 'win-folder-tab--active' : ''}`
              }
            >
              <span>Workshops</span>
              <span className="win-folder-tab__count">{totalWorkshops}</span>
            </NavLink>
          </nav>

          {/* Command-Line Search + Easy Filters */}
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
            hasActiveFilters={hasActiveFilters}
            onReset={resetAll}
          />

          {/* 3-to-4 Column Event Card Grid */}
          <div className="win-explorer-content">
            {filteredEvents.length > 0 ? (
              <div className="win-grid">
                {filteredEvents.map((event, idx) => (
                  <WinEventCard
                    key={event.id}
                    event={event}
                    index={idx}
                    onSelect={setSelectedEvent}
                  />
                ))}
              </div>
            ) : (
              <div className="win-empty">
                <p>No {mode} matched your current search or filters.</p>
                <button
                  type="button"
                  className="win-btn win-btn--primary"
                  onClick={resetAll}
                >
                  Show All {isWorkshop ? 'Workshops' : 'Competitions'}
                </button>
              </div>
            )}
          </div>
        </section>
      </div>

      {/* Single Shared Event Detail Modal */}
      <WinEventModal
        event={selectedEvent}
        onClose={() => setSelectedEvent(null)}
      />
    </main>
  );
}
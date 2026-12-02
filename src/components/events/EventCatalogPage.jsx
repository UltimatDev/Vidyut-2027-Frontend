import React, { useMemo } from 'react';
import { useNavigate } from 'react-router-dom';
import { EVENTS_DATA, getEventsByType } from '../../data/eventsData';
import { useEventFilters } from '../../hooks/useEventFilters';
import { useSavedEvents } from '../../hooks/useSavedEvents';
import { findTimeClashes } from '../../utils/eventUtils';
import CommandSearchBar from './CommandSearchBar';
import EventCard from './EventCard';
import EventDetailSheet from './EventDetailSheet';
import EventErrorBoundary from './EventErrorBoundary';
import './EventCatalog.css';

const DAY_GROUPS = [
  { key: 'DAY 1', heading: 'Day 1 · 22 Jan 2027' },
  { key: 'DAY 2', heading: 'Day 2 · 23 Jan 2027' },
  { key: 'DAY 3', heading: 'Day 3 · 24 Jan 2027' },
];

export default function EventCatalogPage({ mode = 'competitions' }) {
  const isWorkshop = mode === 'workshops';
  const eventType = isWorkshop ? 'workshop' : 'competition';
  const navigate = useNavigate();

  const allItems = useMemo(() => getEventsByType(eventType), [eventType]);

  const compCount = useMemo(
    () => EVENTS_DATA.filter((e) => e.type === 'competition').length,
    []
  );
  const wsCount = useMemo(
    () => EVENTS_DATA.filter((e) => e.type === 'workshop').length,
    []
  );

  const { savedIds, toggleSaved, isSaved } = useSavedEvents();
  const filters = useEventFilters(allItems, savedIds);

  const selectedEvent = useMemo(
    () =>
      filters.deepLinkedSlug
        ? allItems.find((e) => e.slug === filters.deepLinkedSlug) || null
        : null,
    [allItems, filters.deepLinkedSlug]
  );

  const handleTabKeyDown = (e) => {
    if (e.key === 'ArrowRight' || e.key === 'ArrowLeft') {
      e.preventDefault();
      navigate(isWorkshop ? '/competitions' : '/workshops');
    }
  };

  return (
    <main className="v-catalog">
      {/* Full-Viewport Dither + Header Glow + Vignette */}
      <div className="v-catalog__dither" aria-hidden="true" />
      <div className="v-catalog__vignette" aria-hidden="true" />

      <div className="v-catalog__wrap">
        {/* Unified Windows Explorer Frame */}
        <section
          className="v-explorer"
          aria-label="Vidyut 27 Event Directory"
        >
          {/* Sleek Dark-Crimson Gradient Window Title Bar */}
          <header className="v-window-bar">
            <div className="v-window-bar__left">
              <span className="v-window-bar__dot" aria-hidden="true" />
              <h1 className="v-window-bar__title">
                VIDYUT &apos;27 // EVENT EXPLORER — 22–24 JAN 2027
              </h1>
            </div>

            <div className="v-window-controls" aria-hidden="true">
              <span>_</span>
              <span>□</span>
              <span>×</span>
            </div>
          </header>

          {/* Accessible Directory Tabs (Competitions / Workshops) */}
          <div
            className="v-tabs"
            role="tablist"
            aria-label="Event categories"
          >
            <button
              type="button"
              role="tab"
              id="tab-competitions"
              aria-selected={!isWorkshop}
              aria-controls="panel-events"
              tabIndex={!isWorkshop ? 0 : -1}
              className={`v-tab ${!isWorkshop ? 'is-active' : ''}`}
              onClick={() => navigate('/competitions')}
              onKeyDown={handleTabKeyDown}
            >
              <span>Competitions</span>
              <span className="v-tab__badge">{compCount}</span>
            </button>

            <button
              type="button"
              role="tab"
              id="tab-workshops"
              aria-selected={isWorkshop}
              aria-controls="panel-events"
              tabIndex={isWorkshop ? 0 : -1}
              className={`v-tab ${isWorkshop ? 'is-active' : ''}`}
              onClick={() => navigate('/workshops')}
              onKeyDown={handleTabKeyDown}
            >
              <span>Workshops</span>
              <span className="v-tab__badge">{wsCount}</span>
            </button>
          </div>

          {/* Search & Filters */}
          <CommandSearchBar
            mode={mode}
            query={filters.query}
            onQueryChange={filters.handleQueryChange}
            activeDay={filters.activeDay}
            onDayChange={filters.setDay}
            activeCat={filters.activeCat}
            onCatChange={filters.setCat}
            categories={filters.categories}
            onlySaved={filters.onlySaved}
            onToggleSaved={filters.toggleOnlySaved}
            savedCount={savedIds.length}
            sortBy={filters.sortBy}
            onSortChange={filters.setSortBy}
            viewMode={filters.viewMode}
            onViewModeChange={filters.setViewMode}
            filteredCount={filters.filteredEvents.length}
            totalCount={allItems.length}
            hasActiveFilters={filters.hasActiveFilters}
            onReset={filters.resetAll}
          />

          {/* Directory Panel */}
          <div
            id="panel-events"
            role="tabpanel"
            aria-labelledby={
              isWorkshop ? 'tab-workshops' : 'tab-competitions'
            }
            className="v-explorer__body"
          >
            <EventErrorBoundary>
              {filters.filteredEvents.length === 0 ? (
                <div className="v-empty">
                  <p className="v-empty__title">
                    &gt; No {mode} match your current query.
                  </p>
                  <p className="v-empty__sub">
                    Try clearing a day or category filter, or reset the terminal.
                  </p>
                  <button
                    type="button"
                    className="v-btn v-btn--primary"
                    onClick={filters.resetAll}
                  >
                    Clear filters
                  </button>
                </div>
              ) : filters.viewMode === 'schedule' ? (
                <div className="v-schedule">
                  {DAY_GROUPS.map((group) => {
                    const groupEvents = filters.filteredEvents
                      .filter((e) => e.day === group.key)
                      .sort((a, b) => a.startMinutes - b.startMinutes);

                    if (groupEvents.length === 0) return null;

                    return (
                      <section
                        key={group.key}
                        className="v-schedule__group"
                        aria-label={group.heading}
                      >
                        <h2 className="v-schedule__heading">
                          <span>{group.heading}</span>
                          <span className="v-schedule__count">
                            {groupEvents.length}{' '}
                            {groupEvents.length === 1 ? 'event' : 'events'}
                          </span>
                        </h2>

                        <div className="v-grid">
                          {groupEvents.map((event, idx) => (
                            <EventCard
                              key={event.id}
                              event={event}
                              index={idx}
                              saved={isSaved(event.id)}
                              clashes={findTimeClashes(
                                event,
                                EVENTS_DATA,
                                savedIds
                              )}
                              onToggleSave={toggleSaved}
                              onSelect={(ev) =>
                                filters.setDeepLinkedSlug(ev.slug)
                              }
                            />
                          ))}
                        </div>
                      </section>
                    );
                  })}
                </div>
              ) : (
                <div className="v-grid">
                  {filters.filteredEvents.map((event, idx) => (
                    <EventCard
                      key={event.id}
                      event={event}
                      index={idx}
                      saved={isSaved(event.id)}
                      clashes={findTimeClashes(event, EVENTS_DATA, savedIds)}
                      onToggleSave={toggleSaved}
                      onSelect={(ev) => filters.setDeepLinkedSlug(ev.slug)}
                    />
                  ))}
                </div>
              )}
            </EventErrorBoundary>
          </div>
        </section>
      </div>

      {/* Adaptive Modal (Desktop) / Slide-Up Sheet (Mobile) */}
      <EventDetailSheet
        event={selectedEvent}
        saved={selectedEvent ? isSaved(selectedEvent.id) : false}
        clashes={
          selectedEvent
            ? findTimeClashes(selectedEvent, EVENTS_DATA, savedIds)
            : []
        }
        onToggleSave={toggleSaved}
        onClose={() => filters.setDeepLinkedSlug('')}
      />
    </main>
  );
}
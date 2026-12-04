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
  { key: 'DAY 1', heading: 'DAY 1 • 22 JAN 2027' },
  { key: 'DAY 2', heading: 'DAY 2 • 23 JAN 2027' },
  { key: 'DAY 3', heading: 'DAY 3 • 24 JAN 2027' },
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
    <main className="px-catalog">
      {/* Top Pixel Checkerboard Frieze + Ambient Dithered Canvas */}
      <div className="px-catalog__frieze" aria-hidden="true" />
      <div className="px-catalog__checker-bg" aria-hidden="true" />
      <div className="px-catalog__stars" aria-hidden="true" />

      <div className="px-catalog__wrap">
        {/* Neon Double-Pill Directory Switcher */}
        <header className="px-hero">
          <div className="px-hero__kicker">
            <span>VIDYUT &apos;27 // 22–24 JAN 2027</span>
            <span>AMRITA VISHWA VIDYAPEETHAM</span>
          </div>

          <div
            className="px-dir-tabs"
            role="tablist"
            aria-label="Event directories"
          >
            <button
              type="button"
              role="tab"
              id="tab-workshops"
              aria-selected={isWorkshop}
              aria-controls="panel-events"
              tabIndex={isWorkshop ? 0 : -1}
              className={`px-dir-tab ${isWorkshop ? 'is-active' : ''}`}
              onClick={() => navigate('/workshops')}
              onKeyDown={handleTabKeyDown}
            >
              <span className="px-dir-tab__bars" aria-hidden="true">
                <i />
                <i />
              </span>
              <span className="px-dir-tab__box">
                <span>WORKSHOPS</span>
                <small>{wsCount}</small>
              </span>
            </button>

            <button
              type="button"
              role="tab"
              id="tab-competitions"
              aria-selected={!isWorkshop}
              aria-controls="panel-events"
              tabIndex={!isWorkshop ? 0 : -1}
              className={`px-dir-tab ${!isWorkshop ? 'is-active' : ''}`}
              onClick={() => navigate('/competitions')}
              onKeyDown={handleTabKeyDown}
            >
              <span className="px-dir-tab__box">
                <span>COMPETITIONS</span>
                <small>{compCount}</small>
              </span>
              <span className="px-dir-tab__bars" aria-hidden="true">
                <i />
                <i />
              </span>
            </button>
          </div>
        </header>

        {/* Terminal CLI Search & Filter Deck */}
        <section className="px-deck" aria-label="Search and filter events">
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

          {/* Event Grid / Schedule View */}
          <div
            id="panel-events"
            role="tabpanel"
            aria-labelledby={
              isWorkshop ? 'tab-workshops' : 'tab-competitions'
            }
            className="px-deck__body"
          >
            <EventErrorBoundary>
              {filters.filteredEvents.length === 0 ? (
                <div className="v-empty">
                  <p className="v-empty__title">
                    &gt; 0 {mode.toUpperCase()} MATCH YOUR QUERY.
                  </p>
                  <p className="v-empty__sub">
                    Clear a day or domain filter to restore the full grid.
                  </p>
                  <button
                    type="button"
                    className="v-btn v-btn--primary"
                    onClick={filters.resetAll}
                  >
                    RESET DIRECTORY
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
                            {groupEvents.length === 1 ? 'EVENT' : 'EVENTS'}
                          </span>
                        </h2>

                        <div className="px-grid">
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
                <div className="px-grid">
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

      {/* Adaptive Desktop Modal / Mobile Bottom Sheet */}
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
import React, { useDeferredValue, useMemo, useState } from 'react';
import { useSearchParams } from 'react-router-dom';
import { getEventsByType } from '../../data/eventsData';
import EventCard from './EventCard';
import EventDetailModal from './EventDetailModal';
import './EventCatalog.css';

const DAYS = ['ALL', 'DAY 1', 'DAY 2', 'DAY 3'];

export default function EventCatalogPage({ mode = 'competitions' }) {
  const isWorkshop = mode === 'workshops';
  const eventType = isWorkshop ? 'workshop' : 'competition';

  const allItems = useMemo(() => getEventsByType(eventType), [eventType]);

  // Derive category pills dynamically from your dataset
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

  // Keeps typing instant even while filtering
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
      className={`catalog-page ${
        isWorkshop ? 'catalog-page--workshops' : 'catalog-page--competitions'
      }`}
    >
      {/* Dithered Backdrop Grid */}
      <div className="catalog-page__dither-bg" aria-hidden="true" />

      <div className="catalog-page__container">
        {/* Header Hero */}
        <header className="catalog-hero">
          <div className="catalog-hero__kicker">
            <span>VIDYUT &apos;27 // 22–24 JAN 2027</span>
            <span>
              SHOWING {filteredEvents.length} OF {allItems.length}
            </span>
          </div>

          <h1 className="catalog-hero__title">
            {isWorkshop ? 'WORKSHOPS' : 'COMPETITIONS'}
          </h1>

          <p className="catalog-hero__sub">
            {isWorkshop
              ? 'Hands-on technical labs, creative sprints, and industry-led build sessions.'
              : 'High-stakes arenas, hackathons, robotics battles, and flagship campus showdowns.'}
          </p>
        </header>

        {/* Arcade Search & Filter Command Bar */}
        <section className="catalog-controls" aria-label="Filter events">
          <div className="catalog-controls__top">
            <div className="catalog-search">
              <span className="catalog-search__prompt" aria-hidden="true">
                &gt;_
              </span>
              <input
                type="search"
                value={query}
                onChange={(e) => {
                  setQuery(e.target.value);
                  updateFilter('q', e.target.value);
                }}
                placeholder={`SEARCH ${
                  isWorkshop ? 'WORKSHOPS' : 'COMPETITIONS'
                }, DOMAINS, VENUES...`}
                className="catalog-search__input"
                aria-label="Search events"
              />
              {query && (
                <button
                  type="button"
                  className="catalog-search__clear"
                  onClick={() => {
                    setQuery('');
                    updateFilter('q', '');
                  }}
                >
                  CLEAR
                </button>
              )}
            </div>

            {/* Day Selector Pills */}
            <div className="catalog-days" role="group" aria-label="Filter by day">
              {DAYS.map((day) => (
                <button
                  key={day}
                  type="button"
                  onClick={() => updateFilter('day', day)}
                  className={`arcade-pill ${
                    activeDay === day ? 'arcade-pill--active' : ''
                  }`}
                >
                  {day}
                </button>
              ))}
            </div>
          </div>

          {/* Domain / Category Filter Bar */}
          <div
            className="catalog-cats"
            role="group"
            aria-label="Filter by category"
          >
            {categories.map(({ label, count }) => (
              <button
                key={label}
                type="button"
                onClick={() => updateFilter('cat', label)}
                className={`arcade-chip ${
                  activeCat === label ? 'arcade-chip--active' : ''
                }`}
              >
                <span>{label}</span>
                <span className="arcade-chip__count">{count}</span>
              </button>
            ))}
          </div>
        </section>

        {/* 3-to-4 Column Event Card Grid */}
        {filteredEvents.length > 0 ? (
          <section className="catalog-grid" aria-label="Event cards">
            {filteredEvents.map((event, idx) => (
              <EventCard
                key={event.id}
                event={event}
                index={idx}
                onSelect={setSelectedEvent}
              />
            ))}
          </section>
        ) : (
          <div className="catalog-empty">
            <p>NO MATCHING EVENTS FOUND IN THIS SECTOR.</p>
            <button
              type="button"
              className="arcade-pill arcade-pill--active"
              onClick={resetAll}
            >
              RESET FILTERS
            </button>
          </div>
        )}
      </div>

      {/* Single Shared Modal */}
      <EventDetailModal
        event={selectedEvent}
        onClose={() => setSelectedEvent(null)}
      />
    </main>
  );
}
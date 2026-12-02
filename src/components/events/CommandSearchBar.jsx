import React, { useRef } from 'react';

const DAYS = [
  { value: 'ALL', label: 'All Days' },
  { value: 'DAY 1', label: 'Day 1 · 22 Jan' },
  { value: 'DAY 2', label: 'Day 2 · 23 Jan' },
  { value: 'DAY 3', label: 'Day 3 · 24 Jan' },
];

export default function CommandSearchBar({
  mode,
  query,
  onQueryChange,
  activeDay,
  onDayChange,
  activeCat,
  onCatChange,
  categories,
  onlySaved,
  onToggleSaved,
  savedCount,
  sortBy,
  onSortChange,
  viewMode,
  onViewModeChange,
  filteredCount,
  totalCount,
  hasActiveFilters,
  onReset,
}) {
  const inputRef = useRef(null);
  const dirLabel = mode === 'workshops' ? 'WORKSHOPS' : 'COMPETITIONS';

  const handleKeyDown = (e) => {
    if (e.key === 'Enter') {
      const cmd = query.trim().toLowerCase();
      if (cmd === 'cls' || cmd === 'clear' || cmd === 'reset') {
        e.preventDefault();
        onReset();
      }
    } else if (e.key === 'Escape') {
      onQueryChange('');
    }
  };

  return (
    <div className="v-toolbar">
      {/* Terminal Command Search + View/Sort Controls */}
      <div className="v-toolbar__top">
        <div
          className="v-cli"
          onClick={() => inputRef.current?.focus()}
        >
          <label htmlFor="vidyut-cli-search" className="v-cli__prompt">
            C:\VIDYUT27\{dirLabel}&gt;
          </label>
          <input
            id="vidyut-cli-search"
            ref={inputRef}
            type="search"
            value={query}
            onChange={(e) => onQueryChange(e.target.value)}
            onKeyDown={handleKeyDown}
            placeholder={`Search ${mode} by title, domain, or venue...`}
            className="v-cli__input"
            autoComplete="off"
            spellCheck="false"
          />
          {query && (
            <button
              type="button"
              className="v-cli__clear"
              aria-label="Clear search"
              onClick={(e) => {
                e.stopPropagation();
                onQueryChange('');
              }}
            >
              &times;
            </button>
          )}
        </div>

        <div className="v-toolbar__actions">
          <label className="v-select-wrap">
            <span className="sr-only">Sort events</span>
            <select
              value={sortBy}
              onChange={(e) => onSortChange(e.target.value)}
              className="v-select"
              aria-label="Sort events"
            >
              <option value="featured">Sort: Featured</option>
              <option value="time">Sort: Schedule Time</option>
              {mode === 'competitions' && (
                <option value="prize">Sort: Prize Pool</option>
              )}
              <option value="team">Sort: Team Size</option>
            </select>
          </label>

          <div
            className="v-view-toggle"
            role="group"
            aria-label="Layout view mode"
          >
            <button
              type="button"
              aria-pressed={viewMode === 'grid'}
              className={`v-view-btn ${viewMode === 'grid' ? 'is-active' : ''}`}
              onClick={() => onViewModeChange('grid')}
            >
              Grid
            </button>
            <button
              type="button"
              aria-pressed={viewMode === 'schedule'}
              className={`v-view-btn ${
                viewMode === 'schedule' ? 'is-active' : ''
              }`}
              onClick={() => onViewModeChange('schedule')}
            >
              By Day
            </button>
          </div>
        </div>
      </div>

      {/* Aligned 2-Column Filter Matrix */}
      <div className="v-filter-grid">
        <span className="v-filter-label" id="filter-day-label">
          Day
        </span>
        <div
          className="v-filter-row v-filter-row--sticky"
          role="group"
          aria-labelledby="filter-day-label"
        >
          {DAYS.map((day) => {
            const active = activeDay === day.value;
            return (
              <button
                key={day.value}
                type="button"
                aria-pressed={active}
                onClick={() => onDayChange(day.value)}
                className={`v-chip ${active ? 'is-active' : ''}`}
              >
                {day.label}
              </button>
            );
          })}

          <button
            type="button"
            aria-pressed={onlySaved}
            onClick={onToggleSaved}
            className={`v-chip v-chip--saved ${onlySaved ? 'is-active' : ''}`}
          >
            <span>★ My List</span>
            <span className="v-chip__count">{savedCount}</span>
          </button>
        </div>

        <span className="v-filter-label" id="filter-cat-label">
          Category
        </span>
        <div
          className="v-filter-row"
          role="group"
          aria-labelledby="filter-cat-label"
        >
          {categories.map(({ label, count }) => {
            const active = activeCat === label;
            return (
              <button
                key={label}
                type="button"
                aria-pressed={active}
                onClick={() => onCatChange(label)}
                className={`v-chip ${active ? 'is-active' : ''}`}
              >
                <span>{label === 'ALL' ? 'All' : label}</span>
                <span className="v-chip__count">{count}</span>
              </button>
            );
          })}
        </div>
      </div>

      {/* Live Terminal Result Strip */}
      <div className="v-status-bar">
        <p className="v-status-bar__output" aria-live="polite">
          <span className="v-status-bar__caret">&gt;</span>{' '}
          <strong>
            {filteredCount} {filteredCount === 1 ? 'result' : 'results'} found
          </strong>{' '}
          <span className="v-status-bar__total">
            (of {totalCount} {mode})
          </span>
        </p>

        {hasActiveFilters && (
          <button
            type="button"
            className="v-clear-link"
            onClick={onReset}
          >
            Clear filters
          </button>
        )}
      </div>
    </div>
  );
}
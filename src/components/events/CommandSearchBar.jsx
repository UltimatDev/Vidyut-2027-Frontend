import React, { useRef } from 'react';

const DAYS = ['ALL', 'DAY 1', 'DAY 2', 'DAY 3'];

export default function CommandSearchBar({
  mode,
  query,
  onQueryChange,
  activeDay,
  onDayChange,
  activeCat,
  onCatChange,
  categories,
  totalCount,
  filteredCount,
  onReset,
}) {
  const inputRef = useRef(null);
  const dirName = mode === 'workshops' ? 'WORKSHOPS' : 'COMPETITIONS';

  const handleKeyDown = (e) => {
    if (e.key === 'Enter') {
      const cmd = query.trim().toLowerCase();
      if (cmd === 'cls' || cmd === 'clear' || cmd === 'reset') {
        e.preventDefault();
        onReset();
      } else if (cmd === 'day 1' || cmd === '--day=1') {
        e.preventDefault();
        onDayChange('DAY 1');
        onQueryChange('');
      } else if (cmd === 'day 2' || cmd === '--day=2') {
        e.preventDefault();
        onDayChange('DAY 2');
        onQueryChange('');
      } else if (cmd === 'day 3' || cmd === '--day=3') {
        e.preventDefault();
        onDayChange('DAY 3');
        onQueryChange('');
      }
    } else if (e.key === 'Escape') {
      onQueryChange('');
    }
  };

  return (
    <section className="win-window win-cmd" aria-label="Command line event search">
      {/* Classic Windows Title Bar */}
      <div className="win-titlebar">
        <div className="win-titlebar__left">
          <span className="win-titlebar__icon" aria-hidden="true">
            C:\
          </span>
          <span className="win-titlebar__text">
            Command Prompt — C:\VIDYUT27\{dirName}\FIND.EXE
          </span>
        </div>
        <div className="win-titlebar__controls" aria-hidden="true">
          <span className="win-ctrl-btn">_</span>
          <span className="win-ctrl-btn">□</span>
          <span className="win-ctrl-btn">×</span>
        </div>
      </div>

      {/* Terminal Body */}
      <div
        className="win-cmd__body"
        onClick={() => inputRef.current?.focus()}
      >
        <div className="win-cmd__boot">
          <span>Microsoft(R) VidyutOS [Version 27.01.2027]</span>
          <span>
            Status: {filteredCount} of {totalCount} executables matched. Type to
            search or type &quot;cls&quot; + Enter to reset.
          </span>
        </div>

        {/* Interactive Command Line Input */}
        <div className="win-cmd__prompt-row">
          <label htmlFor="vidyut-cli-input" className="win-cmd__path">
            C:\VIDYUT27\{dirName}&gt;
          </label>
          <span className="win-cmd__verb">find</span>
          <input
            id="vidyut-cli-input"
            ref={inputRef}
            type="text"
            value={query}
            onChange={(e) => onQueryChange(e.target.value)}
            onKeyDown={handleKeyDown}
            placeholder="type event name, domain, or venue..."
            className="win-cmd__input"
            autoComplete="off"
            spellCheck="false"
          />
          {query && (
            <button
              type="button"
              className="win-btn win-btn--sm"
              onClick={(e) => {
                e.stopPropagation();
                onQueryChange('');
              }}
            >
              CLR
            </button>
          )}
        </div>

        {/* Quick CLI Flag Switches (Day + Domain) */}
        <div className="win-cmd__flags">
          <div className="win-cmd__flag-group" role="group" aria-label="Filter by day">
            <span className="win-cmd__flag-label">--day:</span>
            {DAYS.map((day) => (
              <button
                key={day}
                type="button"
                onClick={(e) => {
                  e.stopPropagation();
                  onDayChange(day);
                }}
                className={`win-flag-btn ${
                  activeDay === day ? 'win-flag-btn--active' : ''
                }`}
              >
                {day}
              </button>
            ))}
          </div>

          <div
            className="win-cmd__flag-group"
            role="group"
            aria-label="Filter by domain"
          >
            <span className="win-cmd__flag-label">--domain:</span>
            {categories.map(({ label, count }) => (
              <button
                key={label}
                type="button"
                onClick={(e) => {
                  e.stopPropagation();
                  onCatChange(label);
                }}
                className={`win-flag-btn ${
                  activeCat === label ? 'win-flag-btn--active' : ''
                }`}
              >
                {label} [{count}]
              </button>
            ))}
          </div>
        </div>
      </div>
    </section>
  );
}
import { useEffect, useMemo, useState } from 'react';
import { useSearchParams } from 'react-router-dom';

function useDebouncedValue(value, delay = 180) {
  const [debounced, setDebounced] = useState(value);

  useEffect(() => {
    const timer = setTimeout(() => setDebounced(value), delay);
    return () => clearTimeout(timer);
  }, [value, delay]);

  return debounced;
}

export function useEventFilters(items, savedIds) {
  const [searchParams, setSearchParams] = useSearchParams();

  const initialQuery = searchParams.get('q') || '';
  const [query, setQuery] = useState(initialQuery);
  const debouncedQuery = useDebouncedValue(query.trim().toLowerCase(), 180);

  const activeDay = searchParams.get('day') || 'ALL';
  const activeCat = searchParams.get('cat') || 'ALL';
  const onlySaved = searchParams.get('saved') === '1';
  const sortBy = searchParams.get('sort') || 'featured';
  const viewMode = searchParams.get('view') || 'grid'; // 'grid' | 'schedule'
  const deepLinkedSlug = searchParams.get('event') || '';

  // Keep input synced on browser back/forward navigation
  useEffect(() => {
    setQuery(searchParams.get('q') || '');
  }, [searchParams]);

  const setFilter = (key, value) => {
    setSearchParams(
      (prev) => {
        const next = new URLSearchParams(prev);
        if (!value || value === 'ALL' || value === 'featured' || value === 'grid') {
          next.delete(key);
        } else {
          next.set(key, value);
        }
        return next;
      },
      { replace: true }
    );
  };

  const handleQueryChange = (val) => {
    setQuery(val);
    setFilter('q', val.trim());
  };

  // Compute category counts based on current type + day filter
  const categories = useMemo(() => {
    const dayScoped = items.filter(
      (item) => activeDay === 'ALL' || item.day === activeDay
    );
    const counts = dayScoped.reduce((acc, item) => {
      acc[item.category] = (acc[item.category] || 0) + 1;
      return acc;
    }, {});

    return [
      { label: 'ALL', count: dayScoped.length },
      ...Object.entries(counts).map(([label, count]) => ({ label, count })),
    ];
  }, [items, activeDay]);

  const filteredEvents = useMemo(() => {
    const matches = items.filter((item) => {
      if (onlySaved && !savedIds.includes(item.id)) return false;
      if (activeDay !== 'ALL' && item.day !== activeDay) return false;
      if (activeCat !== 'ALL' && item.category !== activeCat) return false;
      if (debouncedQuery && !item._searchIndex.includes(debouncedQuery)) {
        return false;
      }
      return true;
    });

    const sorted = [...matches];
    if (sortBy === 'time') {
      sorted.sort((a, b) => a.isoDate.localeCompare(b.isoDate) || a.startMinutes - b.startMinutes);
    } else if (sortBy === 'prize') {
      sorted.sort((a, b) => b.prizeValue - a.prizeValue);
    } else if (sortBy === 'team') {
      sorted.sort((a, b) => b.teamMax - a.teamMax);
    }
    return sorted;
  }, [items, onlySaved, savedIds, activeDay, activeCat, debouncedQuery, sortBy]);

  const hasActiveFilters =
    Boolean(query.trim()) ||
    activeDay !== 'ALL' ||
    activeCat !== 'ALL' ||
    onlySaved;

  const resetAll = () => {
    setQuery('');
    setSearchParams(
      (prev) => {
        const next = new URLSearchParams();
        if (prev.get('view')) next.set('view', prev.get('view'));
        return next;
      },
      { replace: true }
    );
  };

  return {
    query,
    handleQueryChange,
    activeDay,
    setDay: (day) => setFilter('day', day),
    activeCat,
    setCat: (cat) => setFilter('cat', cat),
    onlySaved,
    toggleOnlySaved: () => setFilter('saved', onlySaved ? '' : '1'),
    sortBy,
    setSortBy: (sort) => setFilter('sort', sort),
    viewMode,
    setViewMode: (view) => setFilter('view', view),
    deepLinkedSlug,
    setDeepLinkedSlug: (slug) => setFilter('event', slug),
    categories,
    filteredEvents,
    hasActiveFilters,
    resetAll,
  };
}
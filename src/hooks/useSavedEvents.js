import { useCallback, useEffect, useState } from 'react';

const STORAGE_KEY = 'vidyut27_saved_events';

export function useSavedEvents() {
  const [savedIds, setSavedIds] = useState(() => {
    try {
      const raw = localStorage.getItem(STORAGE_KEY);
      const parsed = raw ? JSON.parse(raw) : [];
      return Array.isArray(parsed) ? parsed : [];
    } catch {
      return [];
    }
  });

  useEffect(() => {
    try {
      localStorage.setItem(STORAGE_KEY, JSON.stringify(savedIds));
    } catch {
      // Ignore storage restrictions
    }
  }, [savedIds]);

  const toggleSaved = useCallback((id) => {
    setSavedIds((prev) =>
      prev.includes(id) ? prev.filter((item) => item !== id) : [...prev, id]
    );
  }, []);

  const isSaved = useCallback((id) => savedIds.includes(id), [savedIds]);

  return { savedIds, toggleSaved, isSaved };
}
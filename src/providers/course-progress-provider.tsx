'use client';

import React, { createContext, useCallback, useContext, useEffect, useState } from 'react';

interface CourseProgressContextValue {
  saved: string[];
  completed: string[];
  hydrated: boolean;
  isSaved: (url: string) => boolean;
  isCompleted: (url: string) => boolean;
  toggleSaved: (url: string) => void;
  toggleCompleted: (url: string) => void;
}

const STORAGE_SAVED = 'system-design:saved:v1';
const STORAGE_COMPLETED = 'system-design:completed:v1';

const CourseProgressContext = createContext<CourseProgressContextValue>({
  saved: [],
  completed: [],
  hydrated: false,
  isSaved: () => false,
  isCompleted: () => false,
  toggleSaved: () => {},
  toggleCompleted: () => {},
});

export function CourseProgressProvider({ children }: { children: React.ReactNode }) {
  const [saved, setSaved] = useState<string[]>([]);
  const [completed, setCompleted] = useState<string[]>([]);
  const [hydrated, setHydrated] = useState(false);

  useEffect(() => {
    try {
      const rawSaved = localStorage.getItem(STORAGE_SAVED);
      const rawCompleted = localStorage.getItem(STORAGE_COMPLETED);
      if (rawSaved) setSaved(JSON.parse(rawSaved));
      if (rawCompleted) setCompleted(JSON.parse(rawCompleted));
    } catch {
      // Ignore storage access errors in private browsing
    } finally {
      setHydrated(true);
    }
  }, []);

  const toggleSaved = useCallback((url: string) => {
    setSaved((prev) => {
      const next = prev.includes(url) ? prev.filter((item) => item !== url) : [...prev, url];
      try {
        localStorage.setItem(STORAGE_SAVED, JSON.stringify(next));
      } catch {
        // Ignore quota errors
      }
      return next;
    });
  }, []);

  const toggleCompleted = useCallback((url: string) => {
    setCompleted((prev) => {
      const next = prev.includes(url) ? prev.filter((item) => item !== url) : [...prev, url];
      try {
        localStorage.setItem(STORAGE_COMPLETED, JSON.stringify(next));
      } catch {
        // Ignore quota errors
      }
      return next;
    });
  }, []);

  const isSaved = useCallback((url: string) => saved.includes(url), [saved]);
  const isCompleted = useCallback((url: string) => completed.includes(url), [completed]);

  return (
    <CourseProgressContext.Provider
      value={{ saved, completed, hydrated, isSaved, isCompleted, toggleSaved, toggleCompleted }}
    >
      {children}
    </CourseProgressContext.Provider>
  );
}

export function useCourseProgress() {
  return useContext(CourseProgressContext);
}

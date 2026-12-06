import { useEffect, useState } from 'react';

function readStorageValue(key, initialValue) {
  try {
    const raw = window.localStorage.getItem(key);
    return raw !== null ? JSON.parse(raw) : initialValue;
  } catch {
    return initialValue;
  }
}

export function useLocalStorage(key, initialValue) {
  const [storedValue, setStoredValue] = useState(() =>
    readStorageValue(key, initialValue)
  );

  useEffect(() => {
    try {
      window.localStorage.setItem(key, JSON.stringify(storedValue));
    } catch {
      // Ignore storage write errors (e.g. private browsing or quota exceeded)
    }
  }, [key, storedValue]);

  return [storedValue, setStoredValue];
}
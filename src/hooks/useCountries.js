import { useCallback, useEffect, useState } from 'react';
import { fetchAllCountries } from '../services/countriesApi';

export function useCountries() {
  const [countries, setCountries] = useState([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState(null);
  const [reloadIndex, setReloadIndex] = useState(0);

  const refetch = useCallback(() => {
    setLoading(true);
    setError(null);
    setReloadIndex((prev) => prev + 1);
  }, []);

  useEffect(() => {
    const controller = new AbortController();

    async function loadCountries() {
      try {
        const result = await fetchAllCountries(controller.signal);
        setCountries(result);
      } catch (err) {
        if (err.name === 'AbortError') {
          return;
        }
        setError(err.message || 'Failed to load country data.');
      } finally {
        if (!controller.signal.aborted) {
          setLoading(false);
        }
      }
    }

    loadCountries();

    return () => {
      controller.abort();
    };
  }, [reloadIndex]);

  return { countries, loading, error, refetch };
}
import { createContext, useContext } from 'react';
import { useLocalStorage } from '../hooks/useLocalStorage';

const STORAGE_KEY = 'cct_favourites_v1';
const FavouritesContext = createContext(null);

export function FavouritesProvider({ children }) {
  const [favourites, setFavourites] = useLocalStorage(STORAGE_KEY, []);

  const isFavourite = (code) => favourites.some((item) => item.code === code);

  const getFavourite = (code) => favourites.find((item) => item.code === code) || null;

  const toggleFavourite = (code) => {
    setFavourites((prev) => {
      if (prev.some((item) => item.code === code)) {
        return prev.filter((item) => item.code !== code);
      }
      return [
        ...prev,
        {
          code,
          note: '',
          addedAt: new Date().toISOString(),
        },
      ];
    });
  };

  const removeFavourite = (code) => {
    setFavourites((prev) => prev.filter((item) => item.code !== code));
  };

  const updateNote = (code, note) => {
    setFavourites((prev) =>
      prev.map((item) => (item.code === code ? { ...item, note } : item))
    );
  };

  const value = {
    favourites,
    isFavourite,
    getFavourite,
    toggleFavourite,
    removeFavourite,
    updateNote,
  };

  return (
    <FavouritesContext.Provider value={value}>
      {children}
    </FavouritesContext.Provider>
  );
}

export function useFavourites() {
  const context = useContext(FavouritesContext);
  if (!context) {
    throw new Error('useFavourites must be used within a FavouritesProvider');
  }
  return context;
}
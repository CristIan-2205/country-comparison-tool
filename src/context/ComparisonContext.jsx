import { createContext, useContext, useEffect, useReducer } from 'react';

const STORAGE_KEY = 'cct_comparison_v1';
const MAX_COUNTRIES = 3;

const ComparisonContext = createContext(null);

function loadInitialCodes() {
  try {
    const raw = window.localStorage.getItem(STORAGE_KEY);
    if (!raw) return [];
    const parsed = JSON.parse(raw);
    return Array.isArray(parsed) ? parsed.slice(0, MAX_COUNTRIES) : [];
  } catch {
    return [];
  }
}

function comparisonReducer(state, action) {
  switch (action.type) {
    case 'ADD_COUNTRY': {
      const { code, name } = action.payload;
      if (state.selectedCodes.includes(code)) {
        return {
          ...state,
          feedback: {
            severity: 'info',
            message: `${name || code} is already in your comparison.`,
          },
        };
      }
      if (state.selectedCodes.length >= MAX_COUNTRIES) {
        return {
          ...state,
          feedback: {
            severity: 'warning',
            message: `You can compare up to ${MAX_COUNTRIES} countries at a time.`,
          },
        };
      }
      return {
        selectedCodes: [...state.selectedCodes, code],
        feedback: {
          severity: 'success',
          message: `Added ${name || code} to comparison.`,
        },
      };
    }

    case 'REMOVE_COUNTRY': {
      const { code, name } = action.payload;
      return {
        selectedCodes: state.selectedCodes.filter((item) => item !== code),
        feedback: {
          severity: 'info',
          message: `Removed ${name || code} from comparison.`,
        },
      };
    }

    case 'CLEAR_ALL':
      return {
        selectedCodes: [],
        feedback: {
          severity: 'info',
          message: 'Comparison cleared.',
        },
      };

    case 'CLEAR_FEEDBACK':
      return {
        ...state,
        feedback: null,
      };

    default:
      return state;
  }
}

export function ComparisonProvider({ children }) {
  const [state, dispatch] = useReducer(comparisonReducer, null, () => ({
    selectedCodes: loadInitialCodes(),
    feedback: null,
  }));

  useEffect(() => {
    try {
      window.localStorage.setItem(STORAGE_KEY, JSON.stringify(state.selectedCodes));
    } catch {
      // Ignore storage write errors
    }
  }, [state.selectedCodes]);

  const addCountry = (code, name) => {
    dispatch({ type: 'ADD_COUNTRY', payload: { code, name } });
  };

  const removeCountry = (code, name) => {
    dispatch({ type: 'REMOVE_COUNTRY', payload: { code, name } });
  };

  const toggleCountry = (code, name) => {
    if (state.selectedCodes.includes(code)) {
      removeCountry(code, name);
    } else {
      addCountry(code, name);
    }
  };

  const clearComparison = () => {
    dispatch({ type: 'CLEAR_ALL' });
  };

  const clearFeedback = () => {
    dispatch({ type: 'CLEAR_FEEDBACK' });
  };

  const isSelected = (code) => state.selectedCodes.includes(code);

  const value = {
    selectedCodes: state.selectedCodes,
    feedback: state.feedback,
    maxCountries: MAX_COUNTRIES,
    addCountry,
    removeCountry,
    toggleCountry,
    clearComparison,
    clearFeedback,
    isSelected,
  };

  return (
    <ComparisonContext.Provider value={value}>
      {children}
    </ComparisonContext.Provider>
  );
}

export function useComparison() {
  const context = useContext(ComparisonContext);
  if (!context) {
    throw new Error('useComparison must be used within a ComparisonProvider');
  }
  return context;
}
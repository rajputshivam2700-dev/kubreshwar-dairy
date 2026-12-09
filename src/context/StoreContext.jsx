import { createContext, useContext, useEffect, useState, useCallback } from 'react';
import { apiFetch } from '../utils/api';

const StoreContext = createContext(null);

export function StoreProvider({ children }) {
  const [categories, setCategories] = useState([]);
  const [products, setProducts] = useState([]);
  const [settings, setSettings] = useState({});
  const [reviews, setReviews] = useState([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState(null);

  const refreshStorefront = useCallback(async () => {
    try {
      setLoading(true);
      setError(null);
      const data = await apiFetch('/api/storefront');
      setCategories(data.categories || []);
      setProducts(data.products || []);
      setSettings(data.settings || {});
      setReviews(data.reviews || []);
    } catch (err) {
      setError(err.message || 'Unable to load store data');
    } finally {
      setLoading(false);
    }
  }, []);

  useEffect(() => {
    refreshStorefront();
  }, [refreshStorefront]);

  return (
    <StoreContext.Provider
      value={{
        categories,
        products,
        settings,
        reviews,
        loading,
        error,
        refreshStorefront,
        setReviews,
      }}
    >
      {children}
    </StoreContext.Provider>
  );
}

export function useStore() {
  const ctx = useContext(StoreContext);
  if (!ctx) throw new Error('useStore must be used inside StoreProvider');
  return ctx;
}

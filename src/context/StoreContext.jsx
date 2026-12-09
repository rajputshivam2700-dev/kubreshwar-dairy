import { createContext, useContext, useEffect, useState, useCallback } from 'react';
import { apiFetch } from '../utils/api';

const StoreContext = createContext(null);

// Static hosts (GitHub Pages) have no API server, so image paths from the
// bundled snapshot must get the site base path.
function withBase(url) {
  if (!url || /^(https?:)?\/\//.test(url) || url.startsWith('data:')) return url;
  const base = import.meta.env.BASE_URL || '/';
  return `${base.replace(/\/$/, '')}/${url.replace(/^\//, '')}`;
}

function withBaseData(data) {
  return {
    categories: (data.categories || []).map((c) => ({ ...c, image_url: withBase(c.image_url) })),
    products: (data.products || []).map((p) => ({ ...p, image_url: withBase(p.image_url) })),
    settings: data.settings || {},
    reviews: data.reviews || [],
  };
}

export function StoreProvider({ children }) {
  const [categories, setCategories] = useState([]);
  const [products, setProducts] = useState([]);
  const [settings, setSettings] = useState({});
  const [reviews, setReviews] = useState([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState(null);

  const applyData = useCallback((data) => {
    setCategories(data.categories || []);
    setProducts(data.products || []);
    setSettings(data.settings || {});
    setReviews(data.reviews || []);
  }, []);

  const refreshStorefront = useCallback(async () => {
    try {
      setLoading(true);
      setError(null);
      const data = await apiFetch('/api/storefront');
      applyData(data);
    } catch (err) {
      // No API (static hosting): fall back to the read-only snapshot in public/data.
      try {
        const res = await fetch(`${import.meta.env.BASE_URL}data/storefront.json`);
        if (!res.ok) throw new Error('snapshot missing');
        applyData(withBaseData(await res.json()));
      } catch {
        setError(err.message || 'Unable to load store data');
      }
    } finally {
      setLoading(false);
    }
  }, [applyData]);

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

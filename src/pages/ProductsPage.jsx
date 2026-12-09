import { useMemo, useState, useEffect } from 'react';
import { useSearchParams } from 'react-router-dom';
import { Search, SlidersHorizontal, Loader2, PackageX } from 'lucide-react';
import { useStore } from '../context/StoreContext';
import ProductCard from '../components/ProductCard';

export default function ProductsPage() {
  const { categories, products, loading, error } = useStore();
  const [searchParams, setSearchParams] = useSearchParams();

  const initialCat = searchParams.get('category') || 'all';
  const initialFilter = searchParams.get('filter') || 'all';

  const [selectedCategory, setSelectedCategory] = useState(initialCat);
  const [quickFilter, setQuickFilter] = useState(initialFilter);
  const [searchQuery, setSearchQuery] = useState('');

  useEffect(() => {
    setSelectedCategory(searchParams.get('category') || 'all');
    setQuickFilter(searchParams.get('filter') || 'all');
  }, [searchParams]);

  const handleCategoryChange = (slug) => {
    setSelectedCategory(slug);
    const next = new URLSearchParams(searchParams);
    if (slug === 'all') next.delete('category');
    else next.set('category', slug);
    setSearchParams(next);
  };

  const filteredProducts = useMemo(() => {
    return products.filter((p) => {
      if (selectedCategory !== 'all' && p.category_slug !== selectedCategory) return false;
      if (quickFilter === 'bestsellers' && !p.is_bestseller) return false;
      if (quickFilter === 'offers' && !p.is_special_offer) return false;
      if (quickFilter === 'featured' && !p.is_featured) return false;
      if (searchQuery.trim()) {
        const q = searchQuery.toLowerCase();
        const match =
          p.name.toLowerCase().includes(q) ||
          p.description.toLowerCase().includes(q) ||
          p.category_name.toLowerCase().includes(q);
        if (!match) return false;
      }
      return true;
    });
  }, [products, selectedCategory, quickFilter, searchQuery]);

  return (
    <div className="animate-fade-up pb-20">
      {/* Header Banner */}
      <section className="bg-[#0F3D2E] text-white py-12 px-4 border-b border-[#C89B3C]/30">
        <div className="max-w-7xl mx-auto text-center space-y-3">
          <p className="text-xs font-bold uppercase tracking-[0.22em] text-[#E5C77B]">
            Kubreshwar Dairy Catalog
          </p>
          <h1 className="font-display text-4xl sm:text-5xl font-bold">
            All Fresh Dairy Products
          </h1>
          <p className="text-sm sm:text-base text-white/80 max-w-2xl mx-auto">
            Choose your preferred pack size and quantity across our fresh milk, traditional ghee, paneer, curd, and dairy sweets.
          </p>
        </div>
      </section>

      {/* Filters & Search */}
      <section className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 -mt-6">
        <div className="bg-white rounded-2xl shadow-md border border-[#0F3D2E]/10 p-4 sm:p-6 space-y-4">
          <div className="flex flex-col md:flex-row gap-3 items-stretch md:items-center justify-between">
            {/* Search Input */}
            <div className="relative flex-1 max-w-md">
              <Search className="w-4 h-4 text-[#0F3D2E]/50 absolute left-3.5 top-1/2 -translate-y-1/2" />
              <input
                type="text"
                value={searchQuery}
                onChange={(e) => setSearchQuery(e.target.value)}
                placeholder="Search milk, desi ghee, paneer, dahi, lassi..."
                className="w-full pl-10 pr-4 py-2.5 rounded-xl border border-[#0F3D2E]/20 bg-[#FAF9F6] text-sm focus:outline-none focus:border-[#0F3D2E]"
              />
            </div>

            {/* Quick Highlight Filters */}
            <div className="flex flex-wrap items-center gap-2">
              <span className="inline-flex items-center gap-1 text-xs font-semibold text-[#1C2420]/60 mr-1">
                <SlidersHorizontal className="w-3.5 h-3.5" /> Filter:
              </span>
              {[
                { key: 'all', label: 'All Available' },
                { key: 'featured', label: 'Featured' },
                { key: 'bestsellers', label: 'Best Sellers' },
                { key: 'offers', label: 'Special Offers' },
              ].map((tab) => (
                <button
                  key={tab.key}
                  onClick={() => setQuickFilter(tab.key)}
                  className={`px-3.5 py-1.5 rounded-full text-xs font-semibold transition cursor-pointer ${
                    quickFilter === tab.key
                      ? 'bg-[#C89B3C] text-[#0F3D2E]'
                      : 'bg-[#FAF9F6] text-[#1C2420]/75 hover:bg-[#0F3D2E]/5'
                  }`}
                >
                  {tab.label}
                </button>
              ))}
            </div>
          </div>

          {/* Category Pills */}
          <div className="flex flex-wrap gap-2 pt-2 border-t border-[#0F3D2E]/10">
            <button
              onClick={() => handleCategoryChange('all')}
              className={`px-4 py-2 rounded-xl text-xs sm:text-sm font-semibold transition cursor-pointer ${
                selectedCategory === 'all'
                  ? 'bg-[#0F3D2E] text-white'
                  : 'bg-[#FAF9F6] text-[#0F3D2E] border border-[#0F3D2E]/15 hover:border-[#0F3D2E]/40'
              }`}
            >
              All Categories
            </button>
            {categories.map((cat) => (
              <button
                key={cat.id}
                onClick={() => handleCategoryChange(cat.slug)}
                className={`px-4 py-2 rounded-xl text-xs sm:text-sm font-semibold transition cursor-pointer ${
                  selectedCategory === cat.slug
                    ? 'bg-[#0F3D2E] text-white'
                    : 'bg-[#FAF9F6] text-[#0F3D2E] border border-[#0F3D2E]/15 hover:border-[#0F3D2E]/40'
                }`}
              >
                {cat.name}
              </button>
            ))}
          </div>
        </div>
      </section>

      {/* Product Grid */}
      <section className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 mt-10">
        {loading ? (
          <div className="py-20 flex flex-col items-center gap-3">
            <Loader2 className="w-8 h-8 animate-spin text-[#0F3D2E]" />
            <p className="text-sm text-[#1C2420]/65">Loading fresh dairy catalog...</p>
          </div>
        ) : error ? (
          <div className="py-16 text-center text-red-700 bg-red-50 rounded-2xl border border-red-200">
            {error}
          </div>
        ) : filteredProducts.length === 0 ? (
          <div className="py-20 text-center space-y-3 bg-white rounded-2xl border border-[#0F3D2E]/10">
            <PackageX className="w-10 h-10 text-[#0F3D2E]/40 mx-auto" />
            <h3 className="font-display text-2xl font-bold text-[#0F3D2E]">No matching products found</h3>
            <p className="text-sm text-[#1C2420]/65">
              Try clearing your search or switching to another category.
            </p>
            <button
              onClick={() => {
                setSearchQuery('');
                setQuickFilter('all');
                handleCategoryChange('all');
              }}
              className="btn-emerald mt-2 px-6 py-2.5 rounded-full text-xs"
            >
              Reset Filters
            </button>
          </div>
        ) : (
          <>
            <div className="mb-5 text-xs font-semibold text-[#1C2420]/60">
              Showing {filteredProducts.length} available {filteredProducts.length === 1 ? 'product' : 'products'}
            </div>
            <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 xl:grid-cols-4 gap-4">
              {filteredProducts.map((product) => (
                <ProductCard key={product.id} product={product} />
              ))}
            </div>
          </>
        )}
      </section>
    </div>
  );
}

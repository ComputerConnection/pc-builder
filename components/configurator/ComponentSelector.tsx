'use client';

import { useState, useMemo, useRef, useCallback } from 'react';
import { motion, AnimatePresence } from 'framer-motion';
import { useVirtualizer } from '@tanstack/react-virtual';
import { useComponents, useComponentBrands } from '@/lib/hooks/useComponents';
import { useBuildStore } from '@/lib/stores/buildStore';
import { ComponentCard, ComponentCardSkeleton } from './ComponentCard';
import { CompareModal } from '@/components/modals/CompareModal';
import { staggerContainerVariants, staggerItemVariants, springs } from '@/lib/utils/animations';
import type { ComponentType } from '@/server/schemas';
import type { BuildState } from '@/lib/stores/buildStore';

const categories = [
  { type: 'cpu' as const, label: 'CPU', icon: '💻' },
  { type: 'motherboard' as const, label: 'Motherboard', icon: '🔌' },
  { type: 'gpu' as const, label: 'GPU', icon: '🎮' },
  { type: 'ram' as const, label: 'RAM', icon: '🧠' },
  { type: 'storage' as const, label: 'Storage', icon: '💾' },
  { type: 'psu' as const, label: 'PSU', icon: '⚡' },
  { type: 'cooling' as const, label: 'Cooler', icon: '❄️' },
  { type: 'case' as const, label: 'Case', icon: '🖥️' },
];

// Estimated card height including gap
const ITEM_HEIGHT = 120;

// Virtualized component list for performance
function VirtualizedComponentList({
  components,
  isLoading,
  selectedCategory,
  buildStore,
  onSelectComponent,
}: {
  components: ReturnType<typeof useComponents>['components'];
  isLoading: boolean;
  selectedCategory: ComponentType;
  buildStore: BuildState;
  onSelectComponent: (componentId: string, type: ComponentType) => void;
}) {
  const parentRef = useRef<HTMLDivElement>(null);

  const virtualizer = useVirtualizer({
    count: components.length,
    getScrollElement: () => parentRef.current,
    estimateSize: () => ITEM_HEIGHT,
    overscan: 3, // Render 3 extra items above/below viewport
  });

  const isSelected = useCallback(
    (componentId: string) => {
      if (selectedCategory === 'ram' || selectedCategory === 'storage') {
        return buildStore[selectedCategory].includes(componentId);
      }
      return buildStore[selectedCategory] === componentId;
    },
    [selectedCategory, buildStore]
  );

  if (isLoading) {
    return (
      <div className="flex-1 overflow-y-auto p-3 space-y-3">
        {[1, 2, 3, 4].map((i) => (
          <ComponentCardSkeleton key={i} />
        ))}
      </div>
    );
  }

  if (components.length === 0) {
    return (
      <div className="flex-1 overflow-y-auto p-3">
        <div className="text-center py-8 text-slate-500">
          <p>No components found</p>
        </div>
      </div>
    );
  }

  const virtualItems = virtualizer.getVirtualItems();

  return (
    <div
      ref={parentRef}
      className="flex-1 overflow-y-auto p-3"
      style={{ contain: 'strict' }}
    >
      <div
        style={{
          height: `${virtualizer.getTotalSize()}px`,
          width: '100%',
          position: 'relative',
        }}
      >
        {virtualItems.map((virtualItem) => {
          const component = components[virtualItem.index];
          return (
            <motion.div
              key={component.id}
              initial={{ opacity: 0 }}
              animate={{ opacity: 1 }}
              style={{
                position: 'absolute',
                top: 0,
                left: 0,
                width: '100%',
                transform: `translateY(${virtualItem.start}px)`,
                paddingBottom: '12px',
              }}
            >
              <ComponentCard
                component={component}
                isSelected={isSelected(component.id)}
                onSelect={() => onSelectComponent(component.id, selectedCategory)}
                draggable={true}
              />
            </motion.div>
          );
        })}
      </div>
    </div>
  );
}

type SortOption = 'price-asc' | 'price-desc' | 'performance' | 'name';
type PerformanceTier = 'all' | 'budget' | 'midrange' | 'highend' | 'enthusiast';

interface ComponentSelectorProps {
  selectedCategory?: ComponentType;
  onCategoryChange?: (category: ComponentType) => void;
}

export function ComponentSelector({
  selectedCategory: externalCategory,
  onCategoryChange,
}: ComponentSelectorProps = {}) {
  const [internalCategory, setInternalCategory] = useState<ComponentType>('cpu');
  const [searchQuery, setSearchQuery] = useState('');
  const [brandFilter, setBrandFilter] = useState<string>('');
  const [showCompareModal, setShowCompareModal] = useState(false);
  const [priceRange, setPriceRange] = useState<{ min: number; max: number }>({ min: 0, max: Infinity });
  const [showPriceFilter, setShowPriceFilter] = useState(false);
  const [sortOption, setSortOption] = useState<SortOption>('price-asc');
  const [tierFilter, setTierFilter] = useState<PerformanceTier>('all');

  // Use external category if provided, otherwise use internal state
  const selectedCategory = externalCategory ?? internalCategory;
  const setSelectedCategory = onCategoryChange ?? setInternalCategory;

  const { components, isLoading } = useComponents(selectedCategory);
  const brands = useComponentBrands(selectedCategory);

  const buildStore = useBuildStore();

  // Calculate price range for current category
  const categoryPriceRange = useMemo(() => {
    if (components.length === 0) return { min: 0, max: 1000 };
    const prices = components.map(c => c.price);
    return {
      min: Math.min(...prices),
      max: Math.max(...prices),
    };
  }, [components]);

  // Filter components
  const filteredComponents = useMemo(() => {
    let filtered = components;

    if (searchQuery) {
      const query = searchQuery.toLowerCase();
      filtered = filtered.filter(
        (c) =>
          c.name.toLowerCase().includes(query) ||
          c.brand.toLowerCase().includes(query) ||
          c.model.toLowerCase().includes(query)
      );
    }

    if (brandFilter) {
      filtered = filtered.filter((c) => c.brand === brandFilter);
    }

    // Apply price filter
    if (priceRange.min > 0 || priceRange.max < Infinity) {
      filtered = filtered.filter(
        (c) => c.price >= priceRange.min && c.price <= priceRange.max
      );
    }

    // Apply performance tier filter
    if (tierFilter !== 'all') {
      filtered = filtered.filter((c) => {
        // Components with performanceTier property
        if ('performanceTier' in c && c.performanceTier) {
          return c.performanceTier === tierFilter;
        }
        return true; // Keep components without tier info
      });
    }

    // Sort
    return filtered.sort((a, b) => {
      switch (sortOption) {
        case 'price-desc':
          return b.price - a.price;
        case 'performance':
          // Sort by gaming score for CPUs/GPUs, otherwise by price
          const aScore = 'gamingScore' in a ? (a.gamingScore ?? 0) :
                         'fps1440p' in a ? (a.fps1440p ?? 0) : 0;
          const bScore = 'gamingScore' in b ? (b.gamingScore ?? 0) :
                         'fps1440p' in b ? (b.fps1440p ?? 0) : 0;
          return bScore - aScore; // Higher score first
        case 'name':
          return a.name.localeCompare(b.name);
        case 'price-asc':
        default:
          return a.price - b.price;
      }
    });
  }, [components, searchQuery, brandFilter, priceRange, tierFilter, sortOption]);

  const getSelectedId = (type: ComponentType): string | null => {
    if (type === 'ram' || type === 'storage') {
      return buildStore[type][0] || null;
    }
    return buildStore[type];
  };

  const handleSelectComponent = (componentId: string, type: ComponentType) => {
    if (type === 'ram' || type === 'storage') {
      const current = buildStore[type];
      if (current.includes(componentId)) {
        buildStore.removeMultiComponent(type, componentId);
      } else {
        buildStore.addMultiComponent(type, componentId);
      }
    } else {
      const currentId = buildStore[type];
      buildStore.setComponent(type, currentId === componentId ? null : componentId);
    }
  };

  return (
    <div className="flex flex-col h-full bg-slate-900/50 backdrop-blur-sm border-r border-slate-800">
      {/* Header */}
      <div className="p-4 border-b border-slate-800">
        <h2 className="text-lg font-semibold text-white mb-3">Components</h2>

        {/* Search */}
        <div className="relative">
          <input
            type="text"
            placeholder="Search components..."
            value={searchQuery}
            onChange={(e) => setSearchQuery(e.target.value)}
            className="w-full px-4 py-2 pl-10 rounded-lg bg-slate-800 border border-slate-700 text-white placeholder-slate-500 focus:outline-none focus:ring-2 focus:ring-blue-500/50 focus:border-blue-500"
          />
          <svg
            className="absolute left-3 top-1/2 -translate-y-1/2 w-4 h-4 text-slate-500"
            fill="none"
            stroke="currentColor"
            viewBox="0 0 24 24"
          >
            <path
              strokeLinecap="round"
              strokeLinejoin="round"
              strokeWidth={2}
              d="M21 21l-6-6m2-5a7 7 0 11-14 0 7 7 0 0114 0z"
            />
          </svg>
        </div>
      </div>

      {/* Category tabs */}
      <div className="flex overflow-x-auto p-2 gap-1 border-b border-slate-800 scrollbar-thin" role="tablist" aria-label="Component categories">
        {categories.map((cat) => {
          const isSelected = selectedCategory === cat.type;
          const hasComponent = buildStore.hasComponent(cat.type);

          return (
            <motion.button
              key={cat.type}
              role="tab"
              aria-selected={isSelected}
              aria-label={`${cat.label}${hasComponent ? ' (selected in build)' : ''}`}
              className={`
                flex items-center gap-1.5 px-3 py-1.5 rounded-lg
                text-sm font-medium whitespace-nowrap
                transition-colors
                ${isSelected
                  ? 'bg-blue-600 text-white'
                  : hasComponent
                    ? 'bg-green-500/20 text-green-400 hover:bg-green-500/30'
                    : 'bg-slate-800 text-slate-400 hover:bg-slate-700 hover:text-white'
                }
              `}
              whileHover={{ scale: 1.02 }}
              whileTap={{ scale: 0.98 }}
              onClick={() => {
                setSelectedCategory(cat.type);
                setBrandFilter('');
                setPriceRange({ min: 0, max: Infinity });
                setShowPriceFilter(false);
                setTierFilter('all');
                setSortOption('price-asc');
              }}
            >
              <span aria-hidden="true">{cat.icon}</span>
              <span>{cat.label}</span>
              {hasComponent && !isSelected && (
                <span className="w-2 h-2 rounded-full bg-green-500" aria-hidden="true" />
              )}
            </motion.button>
          );
        })}
      </div>

      {/* Brand filter */}
      {brands.length > 1 && (
        <div className="p-2 border-b border-slate-800">
          <div className="flex flex-wrap gap-1">
            <motion.button
              className={`
                px-2 py-1 rounded text-xs font-medium
                ${!brandFilter ? 'bg-slate-700 text-white' : 'bg-slate-800 text-slate-400 hover:text-white'}
              `}
              whileTap={{ scale: 0.95 }}
              onClick={() => setBrandFilter('')}
              aria-label="Show all brands"
            >
              All
            </motion.button>
            {brands.map((brand) => (
              <motion.button
                key={brand}
                className={`
                  px-2 py-1 rounded text-xs font-medium
                  ${brandFilter === brand ? 'bg-slate-700 text-white' : 'bg-slate-800 text-slate-400 hover:text-white'}
                `}
                whileTap={{ scale: 0.95 }}
                onClick={() => setBrandFilter(brand)}
                aria-label={`Filter by ${brand}`}
                aria-pressed={brandFilter === brand}
              >
                {brand}
              </motion.button>
            ))}
          </div>
        </div>
      )}

      {/* Price filter */}
      <div className="p-2 border-b border-slate-800">
        <div className="flex items-center justify-between mb-2">
          <motion.button
            className="text-xs text-slate-400 hover:text-white flex items-center gap-1"
            onClick={() => setShowPriceFilter(!showPriceFilter)}
            whileTap={{ scale: 0.95 }}
            aria-expanded={showPriceFilter}
            aria-controls="price-filter-panel"
          >
            <svg className="w-3 h-3" fill="none" viewBox="0 0 24 24" stroke="currentColor">
              <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M12 8c-1.657 0-3 .895-3 2s1.343 2 3 2 3 .895 3 2-1.343 2-3 2m0-8c1.11 0 2.08.402 2.599 1M12 8V7m0 1v8m0 0v1m0-1c-1.11 0-2.08-.402-2.599-1M21 12a9 9 0 11-18 0 9 9 0 0118 0z" />
            </svg>
            Price Filter
            <svg
              className={`w-3 h-3 transition-transform ${showPriceFilter ? 'rotate-180' : ''}`}
              fill="none"
              viewBox="0 0 24 24"
              stroke="currentColor"
            >
              <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M19 9l-7 7-7-7" />
            </svg>
          </motion.button>
          {(priceRange.min > 0 || priceRange.max < Infinity) && (
            <motion.button
              className="text-xs text-blue-400 hover:text-blue-300"
              onClick={() => setPriceRange({ min: 0, max: Infinity })}
              whileTap={{ scale: 0.95 }}
              aria-label="Clear price filter"
            >
              Clear
            </motion.button>
          )}
        </div>
        <AnimatePresence>
          {showPriceFilter && (
            <motion.div
              id="price-filter-panel"
              initial={{ height: 0, opacity: 0 }}
              animate={{ height: 'auto', opacity: 1 }}
              exit={{ height: 0, opacity: 0 }}
              className="overflow-hidden"
            >
              <div className="flex gap-2 items-center">
                <div className="flex-1">
                  <label htmlFor="price-min" className="sr-only">Minimum price</label>
                  <input
                    id="price-min"
                    type="number"
                    placeholder={`Min ($${categoryPriceRange.min})`}
                    value={priceRange.min > 0 ? priceRange.min : ''}
                    onChange={(e) =>
                      setPriceRange((prev) => ({
                        ...prev,
                        min: e.target.value ? Number(e.target.value) : 0,
                      }))
                    }
                    className="w-full px-2 py-1 rounded bg-slate-800 border border-slate-700 text-white text-xs placeholder-slate-500 focus:outline-none focus:ring-1 focus:ring-blue-500"
                    aria-label="Minimum price in dollars"
                  />
                </div>
                <span className="text-slate-500 text-xs">to</span>
                <div className="flex-1">
                  <label htmlFor="price-max" className="sr-only">Maximum price</label>
                  <input
                    id="price-max"
                    type="number"
                    placeholder={`Max ($${categoryPriceRange.max})`}
                    value={priceRange.max < Infinity ? priceRange.max : ''}
                    onChange={(e) =>
                      setPriceRange((prev) => ({
                        ...prev,
                        max: e.target.value ? Number(e.target.value) : Infinity,
                      }))
                    }
                    className="w-full px-2 py-1 rounded bg-slate-800 border border-slate-700 text-white text-xs placeholder-slate-500 focus:outline-none focus:ring-1 focus:ring-blue-500"
                    aria-label="Maximum price in dollars"
                  />
                </div>
              </div>
              {/* Quick price presets */}
              <div className="flex flex-wrap gap-1 mt-2">
                {[
                  { label: 'Under $200', min: 0, max: 200 },
                  { label: '$200-$500', min: 200, max: 500 },
                  { label: '$500+', min: 500, max: Infinity },
                ].map((preset) => (
                  <motion.button
                    key={preset.label}
                    className={`
                      px-2 py-0.5 rounded text-xs
                      ${priceRange.min === preset.min && priceRange.max === preset.max
                        ? 'bg-blue-600 text-white'
                        : 'bg-slate-800 text-slate-400 hover:text-white'}
                    `}
                    whileTap={{ scale: 0.95 }}
                    onClick={() => setPriceRange({ min: preset.min, max: preset.max })}
                    aria-pressed={priceRange.min === preset.min && priceRange.max === preset.max}
                  >
                    {preset.label}
                  </motion.button>
                ))}
              </div>
            </motion.div>
          )}
        </AnimatePresence>
      </div>

      {/* Sort and Tier Filter */}
      <div className="p-2 border-b border-slate-800">
        <div className="flex gap-2 flex-wrap">
          {/* Sort dropdown */}
          <div className="flex items-center gap-1">
            <label htmlFor="sort-select" className="text-xs text-slate-500">Sort:</label>
            <select
              id="sort-select"
              value={sortOption}
              onChange={(e) => setSortOption(e.target.value as SortOption)}
              className="px-2 py-1 rounded bg-slate-800 border border-slate-700 text-white text-xs focus:outline-none focus:ring-1 focus:ring-blue-500"
              aria-label="Sort components by"
            >
              <option value="price-asc">Price: Low to High</option>
              <option value="price-desc">Price: High to Low</option>
              <option value="performance">Performance</option>
              <option value="name">Name</option>
            </select>
          </div>

          {/* Performance tier filter (only for CPU/GPU) */}
          {(selectedCategory === 'cpu' || selectedCategory === 'gpu') && (
            <div className="flex items-center gap-1">
              <label htmlFor="tier-select" className="text-xs text-slate-500">Tier:</label>
              <select
                id="tier-select"
                value={tierFilter}
                onChange={(e) => setTierFilter(e.target.value as PerformanceTier)}
                className="px-2 py-1 rounded bg-slate-800 border border-slate-700 text-white text-xs focus:outline-none focus:ring-1 focus:ring-blue-500"
                aria-label="Filter by performance tier"
              >
                <option value="all">All Tiers</option>
                <option value="budget">Budget</option>
                <option value="midrange">Mid-Range</option>
                <option value="highend">High-End</option>
                <option value="enthusiast">Enthusiast</option>
              </select>
            </div>
          )}
        </div>
      </div>

      {/* Component list - Virtualized */}
      <VirtualizedComponentList
        components={filteredComponents}
        isLoading={isLoading}
        selectedCategory={selectedCategory}
        buildStore={buildStore}
        onSelectComponent={handleSelectComponent}
      />

      {/* Footer with count and compare button */}
      <div className="p-3 border-t border-slate-800 flex items-center justify-between">
        <span className="text-xs text-slate-500">
          {filteredComponents.length} {selectedCategory} options
        </span>
        {filteredComponents.length >= 2 && (
          <motion.button
            className="flex items-center gap-1.5 px-2 py-1 rounded text-xs font-medium bg-slate-800 text-slate-400 hover:text-white hover:bg-slate-700 transition-colors"
            whileHover={{ scale: 1.02 }}
            whileTap={{ scale: 0.98 }}
            onClick={() => setShowCompareModal(true)}
          >
            <svg className="w-3.5 h-3.5" fill="none" viewBox="0 0 24 24" stroke="currentColor">
              <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M9 17V7m0 10a2 2 0 01-2 2H5a2 2 0 01-2-2V7a2 2 0 012-2h2a2 2 0 012 2m0 10a2 2 0 002 2h2a2 2 0 002-2M9 7a2 2 0 012-2h2a2 2 0 012 2m0 10V7m0 10a2 2 0 002 2h2a2 2 0 002-2V7a2 2 0 00-2-2h-2a2 2 0 00-2 2" />
            </svg>
            Compare
          </motion.button>
        )}
      </div>

      {/* Compare Modal */}
      <CompareModal
        isOpen={showCompareModal}
        onClose={() => setShowCompareModal(false)}
        components={filteredComponents}
        selectedId={
          selectedCategory === 'ram' || selectedCategory === 'storage'
            ? buildStore[selectedCategory][0] || null
            : buildStore[selectedCategory]
        }
        onSelect={(id) => handleSelectComponent(id, selectedCategory)}
      />
    </div>
  );
}

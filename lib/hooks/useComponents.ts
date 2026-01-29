'use client';

import useSWR from 'swr';
import { useMemo } from 'react';
import type { Component, ComponentType } from '@/server/schemas';

const fetcher = async (url: string) => {
  const res = await fetch(url);
  if (!res.ok) throw new Error('Failed to fetch components');
  return res.json();
};

export function useComponents(type?: ComponentType) {
  const url = type ? `/api/components?type=${type}` : '/api/components';

  const { data, error, isLoading } = useSWR<{ components: Component[]; total: number }>(
    url,
    fetcher,
    {
      revalidateOnFocus: false,
      dedupingInterval: 30000, // Cache for 30 seconds
    }
  );

  return {
    components: data?.components ?? [],
    total: data?.total ?? 0,
    isLoading,
    error,
  };
}

export function useComponent(id: string | null) {
  const { data, error, isLoading } = useSWR<Component>(
    id ? `/api/components/${id}` : null,
    fetcher,
    {
      revalidateOnFocus: false,
      dedupingInterval: 60000, // Cache for 1 minute
    }
  );

  return {
    component: data,
    isLoading,
    error,
  };
}

export function useFilteredComponents(
  type: ComponentType,
  filters?: {
    brand?: string;
    minPrice?: number;
    maxPrice?: number;
    search?: string;
  }
) {
  const { components, isLoading, error } = useComponents(type);

  const filtered = useMemo(() => {
    if (!components || !filters) return components;

    return components.filter(component => {
      if (filters.brand && component.brand.toLowerCase() !== filters.brand.toLowerCase()) {
        return false;
      }
      if (filters.minPrice !== undefined && component.price < filters.minPrice) {
        return false;
      }
      if (filters.maxPrice !== undefined && component.price > filters.maxPrice) {
        return false;
      }
      if (filters.search) {
        const searchLower = filters.search.toLowerCase();
        const matches =
          component.name.toLowerCase().includes(searchLower) ||
          component.brand.toLowerCase().includes(searchLower) ||
          component.model.toLowerCase().includes(searchLower);
        if (!matches) return false;
      }
      return true;
    });
  }, [components, filters]);

  return {
    components: filtered,
    total: filtered.length,
    isLoading,
    error,
  };
}

export function useComponentBrands(type: ComponentType) {
  const { components } = useComponents(type);

  const brands = useMemo(() => {
    const brandSet = new Set(components.map(c => c.brand));
    return Array.from(brandSet).sort();
  }, [components]);

  return brands;
}

export function usePriceRange(type: ComponentType) {
  const { components } = useComponents(type);

  const range = useMemo(() => {
    if (components.length === 0) return { min: 0, max: 1000 };
    const prices = components.map(c => c.price);
    return {
      min: Math.min(...prices),
      max: Math.max(...prices),
    };
  }, [components]);

  return range;
}

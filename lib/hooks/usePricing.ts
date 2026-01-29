'use client';

import useSWR from 'swr';
import { useBuildSelectors, createPostFetcher } from './useBuildSelectors';
import type { BuildPricing } from '@/server/schemas/build';

const fetcher = createPostFetcher<BuildPricing>('/api/pricing', '/api/pricing');

export function usePricing() {
  const { componentIdList, hasComponents } = useBuildSelectors();

  const swrKey = hasComponents ? `/api/pricing:${JSON.stringify(componentIdList)}` : null;

  const { data, error, isLoading, mutate } = useSWR<BuildPricing>(
    swrKey,
    fetcher,
    {
      revalidateOnFocus: false,
      dedupingInterval: 2000,
    }
  );

  return {
    pricing: data,
    isLoading,
    error,
    refresh: mutate,
    subtotal: data?.subtotal ?? 0,
    lowestTotal: data?.lowestTotal ?? 0,
    savings: data?.savings ?? 0,
    componentPrices: data?.componentPrices ?? [],
  };
}

export function useComponentPrice(componentId: string) {
  const { componentPrices } = usePricing();

  const pricing = componentPrices.find(p => p.componentId === componentId);

  return {
    basePrice: pricing?.basePrice ?? 0,
    lowestPrice: pricing?.lowestPrice ?? 0,
    retailers: pricing?.retailers ?? [],
    bestDeal: pricing?.retailers.reduce((best, r) =>
      r.inStock && r.price < (best?.price ?? Infinity) ? r : best,
      undefined as typeof pricing['retailers'][0] | undefined
    ),
  };
}

export function formatPrice(amount: number): string {
  return new Intl.NumberFormat('en-US', {
    style: 'currency',
    currency: 'USD',
    minimumFractionDigits: 0,
    maximumFractionDigits: 0,
  }).format(amount);
}

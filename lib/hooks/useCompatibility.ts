'use client';

import { useState, useEffect } from 'react';
import useSWR from 'swr';
import { useBuildSelectors, createPostFetcher } from './useBuildSelectors';
import type { CompatibilityResult } from '@/server/schemas/build';

// Debounce delay in milliseconds
const DEBOUNCE_DELAY = 300;

const fetcher = createPostFetcher<CompatibilityResult>('/api/compatibility', '/api/compatibility');

export function useCompatibility() {
  const { componentIdMap, componentCount } = useBuildSelectors();

  // Create stable SWR key by serializing - only changes when componentIds actually change
  const shouldFetch = componentCount >= 2;
  const immediateKey = shouldFetch ? `/api/compatibility:${JSON.stringify(componentIdMap)}` : null;

  // Debounce the SWR key to reduce API calls during rapid component changes
  const [debouncedKey, setDebouncedKey] = useState<string | null>(immediateKey);

  useEffect(() => {
    const timer = setTimeout(() => {
      setDebouncedKey(immediateKey);
    }, DEBOUNCE_DELAY);

    return () => clearTimeout(timer);
  }, [immediateKey]);

  const { data, error, isLoading, mutate } = useSWR<CompatibilityResult>(
    debouncedKey,
    fetcher,
    {
      revalidateOnFocus: false,
      dedupingInterval: 1000,
    }
  );

  // Show loading state when debouncing (key changed but debounced key hasn't updated yet)
  const isDebouncing = immediateKey !== debouncedKey;

  return {
    compatibility: data,
    isLoading: isLoading || isDebouncing,
    error,
    refresh: mutate,
    isCompatible: data?.isCompatible ?? true,
    hasWarnings: data?.hasWarnings ?? false,
    issues: data?.issues ?? [],
    powerBudget: data?.powerBudget,
  };
}

export function useComponentCompatibility(componentId: string) {
  const { issues } = useCompatibility();

  const componentIssues = issues.filter(issue =>
    issue.affectedComponents.includes(componentId)
  );

  const hasError = componentIssues.some(i => i.severity === 'error');
  const hasWarning = componentIssues.some(i => i.severity === 'warning');

  return {
    issues: componentIssues,
    hasError,
    hasWarning,
    status: hasError ? 'error' : hasWarning ? 'warning' : 'ok',
  };
}

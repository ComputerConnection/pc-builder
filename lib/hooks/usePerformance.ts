'use client';

import { useMemo } from 'react';
import useSWR from 'swr';
import { useBuildStore } from '@/lib/stores/buildStore';
import type { PerformanceEstimate } from '@/server/schemas/build';

const fetcher = async (key: string) => {
  const componentIds = JSON.parse(key.replace('/api/benchmarks:', ''));
  const res = await fetch('/api/benchmarks', {
    method: 'POST',
    headers: { 'Content-Type': 'application/json' },
    body: JSON.stringify({ componentIds }),
  });
  if (!res.ok) return null;
  return res.json();
};

export function usePerformance() {
  // Use individual selectors to minimize re-renders
  const cpu = useBuildStore(state => state.cpu);
  const gpu = useBuildStore(state => state.gpu);
  const ram = useBuildStore(state => state.ram);
  const storage = useBuildStore(state => state.storage);

  // Memoize component IDs
  const componentIds = useMemo(() => {
    const ids: Record<string, string | string[]> = {};
    if (cpu) ids.cpu = cpu;
    if (gpu) ids.gpu = gpu;
    if (ram.length > 0) ids.ram = ram;
    if (storage.length > 0) ids.storage = storage;
    return ids;
  }, [cpu, gpu, ram, storage]);

  // Only fetch if we have CPU and GPU
  const shouldFetch = !!cpu && !!gpu;
  const swrKey = shouldFetch ? `/api/benchmarks:${JSON.stringify(componentIds)}` : null;

  const { data, error, isLoading, mutate } = useSWR<PerformanceEstimate | null>(
    swrKey,
    fetcher,
    {
      revalidateOnFocus: false,
      dedupingInterval: 2000,
    }
  );

  return {
    performance: data,
    isLoading,
    error,
    refresh: mutate,
    gaming: data?.gaming,
    productivity: data?.productivity,
    bottleneck: data?.bottleneck,
    gamingScore: data?.gaming?.score ?? 0,
    gamingTier: data?.gaming?.tier ?? 'Entry',
    targetResolution: data?.gaming?.targetResolution ?? '1080p',
    gameEstimates: data?.gaming?.games ?? [],
  };
}

export function useGamingPerformance() {
  const { gaming, isLoading } = usePerformance();

  return {
    isLoading,
    tier: gaming?.tier ?? 'Entry',
    score: gaming?.score ?? 0,
    targetResolution: gaming?.targetResolution ?? '1080p',
    games: gaming?.games ?? [],
  };
}

export function useProductivityPerformance() {
  const { productivity, isLoading } = usePerformance();

  return {
    isLoading,
    videoEditing: productivity?.videoEditing ?? 0,
    rendering3d: productivity?.rendering3d ?? 0,
    streaming: productivity?.streaming ?? 0,
    development: productivity?.development ?? 0,
    overall: productivity?.overallScore ?? 0,
  };
}

export function useBottleneck() {
  const { bottleneck, isLoading } = usePerformance();

  return {
    isLoading,
    exists: bottleneck?.exists ?? false,
    component: bottleneck?.component ?? 'none',
    percentage: bottleneck?.percentage ?? 0,
    recommendation: bottleneck?.recommendation,
  };
}

export function getScoreColor(score: number): string {
  if (score >= 80) return 'text-green-500';
  if (score >= 60) return 'text-yellow-500';
  if (score >= 40) return 'text-orange-500';
  return 'text-red-500';
}

export function getScoreLabel(score: number): string {
  if (score >= 90) return 'Excellent';
  if (score >= 75) return 'Great';
  if (score >= 60) return 'Good';
  if (score >= 40) return 'Adequate';
  if (score >= 20) return 'Basic';
  return 'Limited';
}

export function getTierColor(tier: string): string {
  const colors: Record<string, string> = {
    'Ultimate': 'text-purple-500',
    'Enthusiast': 'text-cyan-500',
    'High-End': 'text-green-500',
    'Mid-Range': 'text-yellow-500',
    'Budget': 'text-orange-500',
    'Entry': 'text-gray-500',
  };
  return colors[tier] || 'text-gray-500';
}

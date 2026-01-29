'use client';

import { useMemo } from 'react';
import { useBuildStore } from '@/lib/stores/buildStore';

/**
 * Shared hook for selecting build component IDs with minimal re-renders.
 * Used by usePricing and useCompatibility to avoid duplicate selector logic.
 */
export function useBuildSelectors() {
  // Use individual selectors to minimize re-renders
  const cpu = useBuildStore(state => state.cpu);
  const gpu = useBuildStore(state => state.gpu);
  const motherboard = useBuildStore(state => state.motherboard);
  const ram = useBuildStore(state => state.ram);
  const storage = useBuildStore(state => state.storage);
  const psu = useBuildStore(state => state.psu);
  const pcCase = useBuildStore(state => state.case);
  const cooling = useBuildStore(state => state.cooling);

  // Flat list of all component IDs (for pricing)
  const componentIdList = useMemo(() => {
    const ids: string[] = [];
    if (cpu) ids.push(cpu);
    if (gpu) ids.push(gpu);
    if (motherboard) ids.push(motherboard);
    ids.push(...ram);
    ids.push(...storage);
    if (psu) ids.push(psu);
    if (pcCase) ids.push(pcCase);
    if (cooling) ids.push(cooling);
    return ids;
  }, [cpu, gpu, motherboard, ram, storage, psu, pcCase, cooling]);

  // Structured object with component IDs (for compatibility)
  const componentIdMap = useMemo(() => {
    const ids: Record<string, string | string[]> = {};
    if (cpu) ids.cpu = cpu;
    if (gpu) ids.gpu = gpu;
    if (motherboard) ids.motherboard = motherboard;
    if (ram.length > 0) ids.ram = ram;
    if (storage.length > 0) ids.storage = storage;
    if (psu) ids.psu = psu;
    if (pcCase) ids.case = pcCase;
    if (cooling) ids.cooling = cooling;
    return ids;
  }, [cpu, gpu, motherboard, ram, storage, psu, pcCase, cooling]);

  return {
    // Individual component IDs
    cpu,
    gpu,
    motherboard,
    ram,
    storage,
    psu,
    pcCase,
    cooling,
    // Derived values
    componentIdList,
    componentIdMap,
    componentCount: Object.keys(componentIdMap).length,
    hasComponents: componentIdList.length > 0,
  };
}

/**
 * Creates a POST fetcher function for SWR that extracts data from a serialized key.
 */
export function createPostFetcher<T>(
  endpoint: string,
  keyPrefix: string,
  bodyKey: string = 'componentIds'
) {
  return async (key: string): Promise<T> => {
    const data = JSON.parse(key.replace(`${keyPrefix}:`, ''));
    const res = await fetch(endpoint, {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify({ [bodyKey]: data }),
    });
    if (!res.ok) {
      throw new Error(`Failed to fetch from ${endpoint}`);
    }
    return res.json();
  };
}

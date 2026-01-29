'use client';

import { useEffect, useCallback, useRef } from 'react';
import { useBuildStore } from '@/lib/stores/buildStore';

interface BuildUrlData {
  name?: string;
  cpu?: string;
  gpu?: string;
  motherboard?: string;
  ram?: string[];
  storage?: string[];
  psu?: string;
  case?: string;
  cooling?: string;
}

// Encode build data to URL-safe base64
function encodeBuild(data: BuildUrlData): string {
  const json = JSON.stringify(data);
  // Use base64url encoding (URL-safe)
  return btoa(json)
    .replace(/\+/g, '-')
    .replace(/\//g, '_')
    .replace(/=+$/, '');
}

// Decode build data from URL-safe base64
function decodeBuild(encoded: string): BuildUrlData | null {
  try {
    // Restore standard base64
    let base64 = encoded.replace(/-/g, '+').replace(/_/g, '/');
    // Add padding if needed
    while (base64.length % 4) {
      base64 += '=';
    }
    const json = atob(base64);
    return JSON.parse(json);
  } catch {
    console.error('Failed to decode build URL');
    return null;
  }
}

export function useBuildUrl() {
  const buildStore = useBuildStore();
  const hasLoadedFromUrl = useRef(false);

  // Generate shareable URL
  const generateShareUrl = useCallback((): string => {
    const data: BuildUrlData = {
      name: buildStore.buildName,
    };

    if (buildStore.cpu) data.cpu = buildStore.cpu;
    if (buildStore.gpu) data.gpu = buildStore.gpu;
    if (buildStore.motherboard) data.motherboard = buildStore.motherboard;
    if (buildStore.ram.length > 0) data.ram = buildStore.ram;
    if (buildStore.storage.length > 0) data.storage = buildStore.storage;
    if (buildStore.psu) data.psu = buildStore.psu;
    if (buildStore.case) data.case = buildStore.case;
    if (buildStore.cooling) data.cooling = buildStore.cooling;

    const encoded = encodeBuild(data);
    const baseUrl = typeof window !== 'undefined'
      ? `${window.location.origin}${window.location.pathname}`
      : '';

    return `${baseUrl}?build=${encoded}`;
  }, [buildStore]);

  // Load build from URL on mount
  useEffect(() => {
    if (typeof window === 'undefined' || hasLoadedFromUrl.current) return;

    const params = new URLSearchParams(window.location.search);
    const buildParam = params.get('build');

    if (buildParam) {
      const data = decodeBuild(buildParam);
      if (data) {
        hasLoadedFromUrl.current = true;

        // Clear current build first
        buildStore.clearBuild();

        // Set build name if provided
        if (data.name) {
          buildStore.setBuildName(data.name);
        }

        // Set components
        if (data.cpu) buildStore.setComponent('cpu', data.cpu);
        if (data.gpu) buildStore.setComponent('gpu', data.gpu);
        if (data.motherboard) buildStore.setComponent('motherboard', data.motherboard);
        if (data.psu) buildStore.setComponent('psu', data.psu);
        if (data.case) buildStore.setComponent('case', data.case);
        if (data.cooling) buildStore.setComponent('cooling', data.cooling);

        // Set multi-slot components
        if (data.ram) {
          data.ram.forEach(id => buildStore.addMultiComponent('ram', id));
        }
        if (data.storage) {
          data.storage.forEach(id => buildStore.addMultiComponent('storage', id));
        }

        // Clean URL without triggering reload
        const cleanUrl = window.location.pathname;
        window.history.replaceState({}, '', cleanUrl);
      }
    }
  }, [buildStore]);

  return {
    generateShareUrl,
  };
}

// Utility function for generating share URL without hook
export function generateBuildShareUrl(state: {
  buildName: string;
  cpu: string | null;
  gpu: string | null;
  motherboard: string | null;
  ram: string[];
  storage: string[];
  psu: string | null;
  case: string | null;
  cooling: string | null;
}): string {
  const data: BuildUrlData = {
    name: state.buildName,
  };

  if (state.cpu) data.cpu = state.cpu;
  if (state.gpu) data.gpu = state.gpu;
  if (state.motherboard) data.motherboard = state.motherboard;
  if (state.ram.length > 0) data.ram = state.ram;
  if (state.storage.length > 0) data.storage = state.storage;
  if (state.psu) data.psu = state.psu;
  if (state.case) data.case = state.case;
  if (state.cooling) data.cooling = state.cooling;

  const encoded = encodeBuild(data);
  const baseUrl = typeof window !== 'undefined'
    ? `${window.location.origin}${window.location.pathname}`
    : '';

  return `${baseUrl}?build=${encoded}`;
}

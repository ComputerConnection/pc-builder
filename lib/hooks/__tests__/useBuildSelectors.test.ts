import { describe, it, expect, beforeEach } from 'vitest';
import { renderHook, act } from '@testing-library/react';
import { useBuildStore } from '../../stores/buildStore';
import { useBuildSelectors, createPostFetcher } from '../useBuildSelectors';

describe('useBuildSelectors', () => {
  beforeEach(() => {
    act(() => {
      useBuildStore.getState().clearBuild();
    });
  });

  describe('individual selectors', () => {
    it('should return individual component IDs', () => {
      act(() => {
        useBuildStore.getState().setComponent('cpu', 'cpu-123');
        useBuildStore.getState().setComponent('gpu', 'gpu-456');
      });

      const { result } = renderHook(() => useBuildSelectors());

      expect(result.current.cpu).toBe('cpu-123');
      expect(result.current.gpu).toBe('gpu-456');
      expect(result.current.motherboard).toBeNull();
    });

    it('should return array components', () => {
      act(() => {
        useBuildStore.getState().addMultiComponent('ram', 'ram-1');
        useBuildStore.getState().addMultiComponent('ram', 'ram-2');
        useBuildStore.getState().addMultiComponent('storage', 'ssd-1');
      });

      const { result } = renderHook(() => useBuildSelectors());

      expect(result.current.ram).toEqual(['ram-1', 'ram-2']);
      expect(result.current.storage).toEqual(['ssd-1']);
    });
  });

  describe('componentIdList', () => {
    it('should return flat list of all component IDs', () => {
      act(() => {
        useBuildStore.getState().setComponent('cpu', 'cpu-1');
        useBuildStore.getState().setComponent('gpu', 'gpu-1');
        useBuildStore.getState().addMultiComponent('ram', 'ram-1');
        useBuildStore.getState().addMultiComponent('ram', 'ram-2');
      });

      const { result } = renderHook(() => useBuildSelectors());

      expect(result.current.componentIdList).toContain('cpu-1');
      expect(result.current.componentIdList).toContain('gpu-1');
      expect(result.current.componentIdList).toContain('ram-1');
      expect(result.current.componentIdList).toContain('ram-2');
      expect(result.current.componentIdList).toHaveLength(4);
    });

    it('should return empty array when no components selected', () => {
      const { result } = renderHook(() => useBuildSelectors());
      expect(result.current.componentIdList).toEqual([]);
    });
  });

  describe('componentIdMap', () => {
    it('should return structured object with component IDs', () => {
      act(() => {
        useBuildStore.getState().setComponent('cpu', 'cpu-1');
        useBuildStore.getState().setComponent('motherboard', 'mb-1');
        useBuildStore.getState().addMultiComponent('ram', 'ram-1');
      });

      const { result } = renderHook(() => useBuildSelectors());

      expect(result.current.componentIdMap).toEqual({
        cpu: 'cpu-1',
        motherboard: 'mb-1',
        ram: ['ram-1'],
      });
    });

    it('should not include empty arrays or null values', () => {
      act(() => {
        useBuildStore.getState().setComponent('cpu', 'cpu-1');
      });

      const { result } = renderHook(() => useBuildSelectors());

      expect(result.current.componentIdMap).toEqual({ cpu: 'cpu-1' });
      expect(result.current.componentIdMap.gpu).toBeUndefined();
      expect(result.current.componentIdMap.ram).toBeUndefined();
    });
  });

  describe('derived values', () => {
    it('should compute componentCount correctly', () => {
      act(() => {
        useBuildStore.getState().setComponent('cpu', 'cpu-1');
        useBuildStore.getState().setComponent('gpu', 'gpu-1');
        useBuildStore.getState().addMultiComponent('ram', 'ram-1');
      });

      const { result } = renderHook(() => useBuildSelectors());

      expect(result.current.componentCount).toBe(3);
    });

    it('should compute hasComponents correctly', () => {
      const { result } = renderHook(() => useBuildSelectors());

      expect(result.current.hasComponents).toBe(false);

      act(() => {
        useBuildStore.getState().setComponent('cpu', 'cpu-1');
      });

      expect(result.current.hasComponents).toBe(true);
    });
  });
});

describe('createPostFetcher', () => {
  it('should create a fetcher function', () => {
    const fetcher = createPostFetcher('/api/test', '/api/test');
    expect(typeof fetcher).toBe('function');
  });

  it('should parse key prefix correctly', async () => {
    global.fetch = vi.fn().mockResolvedValue({
      ok: true,
      json: () => Promise.resolve({ success: true }),
    });

    const fetcher = createPostFetcher<{ success: boolean }>('/api/test', '/api/test');

    await fetcher('/api/test:["item1","item2"]');

    expect(fetch).toHaveBeenCalledWith('/api/test', {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify({ componentIds: ['item1', 'item2'] }),
    });
  });

  it('should throw on non-ok response', async () => {
    global.fetch = vi.fn().mockResolvedValue({
      ok: false,
    });

    const fetcher = createPostFetcher('/api/test', '/api/test');

    await expect(fetcher('/api/test:[]')).rejects.toThrow('Failed to fetch from /api/test');
  });
});

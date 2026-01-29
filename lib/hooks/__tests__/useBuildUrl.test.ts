import { describe, it, expect, beforeEach, vi } from 'vitest';
import { renderHook, act } from '@testing-library/react';
import { useBuildStore } from '../../stores/buildStore';
import { useBuildUrl } from '../useBuildUrl';

// Mock window.location
const mockLocation = {
  origin: 'https://example.com',
  pathname: '/builder',
  search: '',
};

// Mock window.history.replaceState
const mockReplaceState = vi.fn();

beforeEach(() => {
  // Reset store
  act(() => {
    useBuildStore.getState().clearBuild();
  });

  // Reset mocks
  mockReplaceState.mockClear();

  // Setup window mocks
  Object.defineProperty(window, 'location', {
    value: mockLocation,
    writable: true,
  });

  Object.defineProperty(window, 'history', {
    value: { replaceState: mockReplaceState },
    writable: true,
  });
});

describe('useBuildUrl', () => {
  describe('generateShareUrl', () => {
    it('should generate URL with encoded build data', () => {
      // Set up some components in the build
      act(() => {
        useBuildStore.getState().setComponent('cpu', 'cpu-123');
        useBuildStore.getState().setComponent('gpu', 'gpu-456');
        useBuildStore.getState().setBuildName('Test Build');
      });

      const { result } = renderHook(() => useBuildUrl());
      const url = result.current.generateShareUrl();

      expect(url).toContain('https://example.com/builder?build=');
      expect(url).toMatch(/\?build=[A-Za-z0-9_-]+$/);
    });

    it('should include all component types in URL', () => {
      act(() => {
        useBuildStore.getState().setComponent('cpu', 'cpu-1');
        useBuildStore.getState().setComponent('gpu', 'gpu-1');
        useBuildStore.getState().setComponent('motherboard', 'mb-1');
        useBuildStore.getState().addMultiComponent('ram', 'ram-1');
        useBuildStore.getState().addMultiComponent('storage', 'ssd-1');
        useBuildStore.getState().setComponent('psu', 'psu-1');
        useBuildStore.getState().setComponent('case', 'case-1');
        useBuildStore.getState().setComponent('cooling', 'cooling-1');
      });

      const { result } = renderHook(() => useBuildUrl());
      const url = result.current.generateShareUrl();

      // Decode the URL to verify contents
      const buildParam = new URL(url).searchParams.get('build');
      expect(buildParam).toBeTruthy();

      // Decode base64url
      let base64 = buildParam!.replace(/-/g, '+').replace(/_/g, '/');
      while (base64.length % 4) {
        base64 += '=';
      }
      const decoded = JSON.parse(atob(base64));

      expect(decoded.cpu).toBe('cpu-1');
      expect(decoded.gpu).toBe('gpu-1');
      expect(decoded.motherboard).toBe('mb-1');
      expect(decoded.ram).toEqual(['ram-1']);
      expect(decoded.storage).toEqual(['ssd-1']);
      expect(decoded.psu).toBe('psu-1');
      expect(decoded.case).toBe('case-1');
      expect(decoded.cooling).toBe('cooling-1');
    });

    it('should only include selected components', () => {
      act(() => {
        useBuildStore.getState().setComponent('cpu', 'cpu-1');
        // Only CPU selected, nothing else
      });

      const { result } = renderHook(() => useBuildUrl());
      const url = result.current.generateShareUrl();

      const buildParam = new URL(url).searchParams.get('build');
      let base64 = buildParam!.replace(/-/g, '+').replace(/_/g, '/');
      while (base64.length % 4) {
        base64 += '=';
      }
      const decoded = JSON.parse(atob(base64));

      expect(decoded.cpu).toBe('cpu-1');
      expect(decoded.gpu).toBeUndefined();
      expect(decoded.motherboard).toBeUndefined();
    });

    it('should include build name', () => {
      act(() => {
        useBuildStore.getState().setBuildName('Gaming Rig 2024');
        useBuildStore.getState().setComponent('cpu', 'cpu-1');
      });

      const { result } = renderHook(() => useBuildUrl());
      const url = result.current.generateShareUrl();

      const buildParam = new URL(url).searchParams.get('build');
      let base64 = buildParam!.replace(/-/g, '+').replace(/_/g, '/');
      while (base64.length % 4) {
        base64 += '=';
      }
      const decoded = JSON.parse(atob(base64));

      expect(decoded.name).toBe('Gaming Rig 2024');
    });
  });

  describe('URL encoding', () => {
    it('should use URL-safe base64 encoding', () => {
      act(() => {
        useBuildStore.getState().setComponent('cpu', 'cpu-with-special-chars');
        useBuildStore.getState().setBuildName('Test+Build/Name');
      });

      const { result } = renderHook(() => useBuildUrl());
      const url = result.current.generateShareUrl();

      const buildParam = new URL(url).searchParams.get('build');

      // URL-safe base64 should not contain + or /
      expect(buildParam).not.toContain('+');
      expect(buildParam).not.toContain('/');

      // Should not have trailing =
      expect(buildParam).not.toMatch(/=$/);
    });
  });
});

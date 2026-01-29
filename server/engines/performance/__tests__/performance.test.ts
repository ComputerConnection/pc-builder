import { describe, it, expect } from 'vitest';
import {
  estimatePerformance,
  getPerformanceLabel,
  getGamingTierDescription,
} from '../index';
import type { CPU, GPU, RAM, Storage } from '@/server/schemas';

// Test fixtures
const createCPU = (overrides: Partial<CPU> = {}): CPU => ({
  id: 'test-cpu',
  type: 'cpu',
  name: 'Test CPU',
  brand: 'AMD',
  model: '7800X3D',
  price: 400,
  socket: 'AM5',
  cores: 8,
  threads: 16,
  baseClock: 4.2,
  boostClock: 5.0,
  tdp: 120,
  integratedGraphics: true,
  memoryType: ['DDR5'],
  maxMemorySpeed: 5200,
  cacheL3: 96,
  architecture: 'Zen 4',
  performanceTier: 'enthusiast',
  gamingScore: 95,
  productivityScore: 80,
  ...overrides,
});

const createGPU = (overrides: Partial<GPU> = {}): GPU => ({
  id: 'test-gpu',
  type: 'gpu',
  name: 'Test GPU',
  brand: 'NVIDIA',
  model: 'RTX 4080 SUPER',
  price: 999,
  chipset: 'AD103',
  vram: 16,
  vramType: 'GDDR6X',
  coreClock: 2290,
  boostClock: 2550,
  tdp: 320,
  length: 304,
  slots: 2.5,
  powerConnectors: ['12VHPWR'],
  outputs: { hdmi: 1, displayPort: 3 },
  performanceTier: 'enthusiast',
  fps1080p: 220,
  fps1440p: 165,
  fps4k: 90,
  ...overrides,
});

const createRAM = (overrides: Partial<RAM> = {}): RAM => ({
  id: 'test-ram',
  type: 'ram',
  name: 'Test RAM',
  brand: 'G.Skill',
  model: 'Trident Z5',
  price: 150,
  capacity: 16,
  sticks: 2,
  totalCapacity: 32,
  ddrType: 'DDR5',
  speed: 6000,
  latency: 'CL30',
  voltage: 1.35,
  height: 42,
  rgb: true,
  heatSpreader: true,
  ...overrides,
});

const createStorage = (overrides: Partial<Storage> = {}): Storage => ({
  id: 'test-storage',
  type: 'storage',
  name: 'Test Storage',
  brand: 'Samsung',
  model: '990 Pro',
  price: 150,
  storageType: 'NVMe',
  capacity: 1000,
  formFactor: 'M.2 2280',
  interface: 'PCIe 4.0 x4',
  readSpeed: 7450,
  writeSpeed: 6900,
  ...overrides,
});

describe('Performance Engine', () => {
  describe('estimatePerformance', () => {
    it('should return null when CPU is missing', () => {
      const result = estimatePerformance({
        gpu: createGPU(),
      });

      expect(result).toBeNull();
    });

    it('should return null when GPU is missing', () => {
      const result = estimatePerformance({
        cpu: createCPU(),
      });

      expect(result).toBeNull();
    });

    it('should return performance estimate for complete build', () => {
      const result = estimatePerformance({
        cpu: createCPU(),
        gpu: createGPU(),
      });

      expect(result).not.toBeNull();
      expect(result?.gaming).toBeDefined();
      expect(result?.productivity).toBeDefined();
      expect(result?.bottleneck).toBeDefined();
    });

    it('should calculate gaming performance with FPS estimates', () => {
      const result = estimatePerformance({
        cpu: createCPU({ model: '7800X3D' }),
        gpu: createGPU({ model: 'RTX 4080 SUPER' }),
      });

      expect(result?.gaming.games).toHaveLength(6);
      result?.gaming.games.forEach(game => {
        expect(game.fps1080p).toBeGreaterThan(0);
        expect(game.fps1440p).toBeGreaterThan(0);
        expect(game.fps4k).toBeGreaterThan(0);
        expect(['Low', 'Medium', 'High', 'Ultra']).toContain(game.settings);
      });
    });

    it('should determine correct gaming tier', () => {
      // High-end build should be Enthusiast or Ultimate
      const highEndResult = estimatePerformance({
        cpu: createCPU({ model: '9800X3D' }),
        gpu: createGPU({ model: 'RTX 4090' }),
      });

      expect(['Enthusiast', 'Ultimate']).toContain(highEndResult?.gaming.tier);

      // Mid-range build should be Mid-Range to High-End
      const midRangeResult = estimatePerformance({
        cpu: createCPU({ model: '7600' }),
        gpu: createGPU({ model: 'RTX 4060' }),
      });

      expect(['Mid-Range', 'High-End', 'Budget']).toContain(midRangeResult?.gaming.tier);
    });

    it('should calculate productivity scores', () => {
      const result = estimatePerformance({
        cpu: createCPU({ model: '14900K' }),
        gpu: createGPU({ model: 'RTX 4090' }),
        ram: [createRAM({ totalCapacity: 64 })],
        storage: [createStorage({ storageType: 'NVMe' })],
      });

      expect(result?.productivity.videoEditing).toBeGreaterThanOrEqual(0);
      expect(result?.productivity.videoEditing).toBeLessThanOrEqual(100);
      expect(result?.productivity.rendering3d).toBeGreaterThanOrEqual(0);
      expect(result?.productivity.streaming).toBeGreaterThanOrEqual(0);
      expect(result?.productivity.development).toBeGreaterThanOrEqual(0);
      expect(result?.productivity.overallScore).toBeGreaterThanOrEqual(0);
    });

    it('should detect CPU bottleneck with weak CPU and strong GPU', () => {
      const result = estimatePerformance({
        cpu: createCPU({ model: '12400F' }), // Budget CPU
        gpu: createGPU({ model: 'RTX 4090' }), // Top-tier GPU
      });

      expect(result?.bottleneck.exists).toBe(true);
      expect(result?.bottleneck.component).toBe('cpu');
      expect(result?.bottleneck.percentage).toBeGreaterThan(0);
      expect(result?.bottleneck.recommendation).toContain('CPU');
    });

    it('should detect GPU bottleneck with strong CPU and weak GPU', () => {
      const result = estimatePerformance({
        cpu: createCPU({ model: '9800X3D' }), // Top gaming CPU
        gpu: createGPU({ model: 'RTX 4060' }), // Budget GPU
      });

      expect(result?.bottleneck.exists).toBe(true);
      expect(result?.bottleneck.component).toBe('gpu');
      expect(result?.bottleneck.recommendation).toContain('GPU');
    });

    it('should show balanced build with no significant bottleneck', () => {
      const result = estimatePerformance({
        cpu: createCPU({ model: '7800X3D' }),
        gpu: createGPU({ model: 'RTX 4070 Ti SUPER' }),
      });

      // Should either be no bottleneck or small bottleneck
      if (result?.bottleneck.exists) {
        expect(result.bottleneck.percentage).toBeLessThan(30);
      }
    });

    it('should determine target resolution based on GPU capabilities', () => {
      const highEnd = estimatePerformance({
        cpu: createCPU(),
        gpu: createGPU({ fps4k: 120 }),
      });
      expect(highEnd?.gaming.targetResolution).toBe('4K');

      const midRange = estimatePerformance({
        cpu: createCPU(),
        gpu: createGPU({ fps4k: 30, fps1440p: 80 }),
      });
      expect(midRange?.gaming.targetResolution).toBe('1440p');

      const budget = estimatePerformance({
        cpu: createCPU(),
        gpu: createGPU({ fps4k: 20, fps1440p: 40, fps1080p: 80 }),
      });
      expect(budget?.gaming.targetResolution).toBe('1080p');
    });

    it('should handle unknown CPU models with fallback multiplier', () => {
      const result = estimatePerformance({
        cpu: createCPU({ model: 'Unknown CPU Model XYZ' }),
        gpu: createGPU({ model: 'RTX 4080 SUPER' }),
      });

      expect(result).not.toBeNull();
      expect(result?.gaming.score).toBeGreaterThan(0);
    });

    it('should handle unknown GPU models with fallback multiplier', () => {
      const result = estimatePerformance({
        cpu: createCPU({ model: '7800X3D' }),
        gpu: createGPU({ model: 'Unknown GPU Model' }),
      });

      expect(result).not.toBeNull();
      expect(result?.gaming.score).toBeGreaterThan(0);
    });
  });

  describe('getPerformanceLabel', () => {
    it('should return correct labels for score ranges', () => {
      expect(getPerformanceLabel(95)).toBe('Excellent');
      expect(getPerformanceLabel(80)).toBe('Great');
      expect(getPerformanceLabel(65)).toBe('Good');
      expect(getPerformanceLabel(50)).toBe('Adequate');
      expect(getPerformanceLabel(25)).toBe('Basic');
      expect(getPerformanceLabel(10)).toBe('Limited');
    });
  });

  describe('getGamingTierDescription', () => {
    it('should return descriptions for all tiers', () => {
      expect(getGamingTierDescription('Ultimate')).toContain('4K');
      expect(getGamingTierDescription('Enthusiast')).toContain('4K');
      expect(getGamingTierDescription('High-End')).toContain('1440p');
      expect(getGamingTierDescription('Mid-Range')).toContain('1440p');
      expect(getGamingTierDescription('Budget')).toContain('1080p');
      expect(getGamingTierDescription('Entry')).toContain('1080p');
    });

    it('should return fallback for unknown tier', () => {
      expect(getGamingTierDescription('Unknown')).toBe('Gaming capable');
    });
  });

  describe('RAM impact on productivity', () => {
    it('should increase productivity scores with more RAM', () => {
      // Use a mid-range CPU/GPU to avoid hitting the 100 cap
      const lowRam = estimatePerformance({
        cpu: createCPU({ model: '7600' }),
        gpu: createGPU({ model: 'RTX 4060' }),
        ram: [createRAM({ totalCapacity: 16 })],
      });

      const highRam = estimatePerformance({
        cpu: createCPU({ model: '7600' }),
        gpu: createGPU({ model: 'RTX 4060' }),
        ram: [createRAM({ totalCapacity: 64 })],
      });

      // With mid-range components, scores shouldn't hit 100 cap
      expect(highRam?.productivity.videoEditing).toBeGreaterThanOrEqual(lowRam?.productivity.videoEditing ?? 0);
      expect(highRam?.productivity.development).toBeGreaterThanOrEqual(lowRam?.productivity.development ?? 0);
    });
  });

  describe('NVMe impact on productivity', () => {
    it('should increase productivity scores with NVMe storage', () => {
      const withoutNvme = estimatePerformance({
        cpu: createCPU({ model: '14900K' }),
        gpu: createGPU({ model: 'RTX 4090' }),
        storage: [createStorage({ storageType: 'SATA SSD' })],
      });

      const withNvme = estimatePerformance({
        cpu: createCPU({ model: '14900K' }),
        gpu: createGPU({ model: 'RTX 4090' }),
        storage: [createStorage({ storageType: 'NVMe' })],
      });

      expect(withNvme?.productivity.development).toBeGreaterThan(withoutNvme?.productivity.development ?? 0);
    });
  });
});

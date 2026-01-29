import { describe, it, expect } from 'vitest';
import { checkCompatibility, getComponentIssues, type BuildComponents } from '../index';
import type { CPU, GPU, Motherboard, RAM, Storage, PSU, Case, Cooling } from '@/server/schemas';

// Test fixtures
const createCPU = (overrides: Partial<CPU> = {}): CPU => ({
  id: 'test-cpu',
  type: 'cpu',
  name: 'Test CPU',
  brand: 'Test',
  model: 'Test CPU',
  price: 300,
  socket: 'AM5',
  cores: 8,
  threads: 16,
  baseClock: 4.0,
  boostClock: 5.0,
  tdp: 120,
  integratedGraphics: false,
  memoryType: ['DDR5'],
  maxMemorySpeed: 5600,
  cacheL3: 32,
  architecture: 'Zen 4',
  performanceTier: 'highend',
  gamingScore: 90,
  productivityScore: 85,
  ...overrides,
});

const createMotherboard = (overrides: Partial<Motherboard> = {}): Motherboard => ({
  id: 'test-mb',
  type: 'motherboard',
  name: 'Test Motherboard',
  brand: 'Test',
  model: 'Test MB',
  price: 200,
  socket: 'AM5',
  chipset: 'B650',
  formFactor: 'ATX',
  memoryType: 'DDR5',
  memorySlots: 4,
  maxMemory: 128,
  maxMemorySpeed: 6000,
  m2Slots: 2,
  sataSlots: 6,
  pciSlots: { x16: 1, x4: 1, x1: 2 },
  usb: { usb2: 4, usb3: 4, usbc: 1 },
  wifi: true,
  bluetooth: true,
  vrm: { phases: 12, maxWattage: 200 },
  ...overrides,
});

const createGPU = (overrides: Partial<GPU> = {}): GPU => ({
  id: 'test-gpu',
  type: 'gpu',
  name: 'Test GPU',
  brand: 'Test',
  model: 'Test GPU',
  price: 500,
  chipset: 'Test Chip',
  vram: 12,
  vramType: 'GDDR6X',
  coreClock: 2000,
  boostClock: 2500,
  tdp: 250,
  length: 300,
  slots: 2.5,
  powerConnectors: ['8-pin', '8-pin'],
  outputs: { hdmi: 1, displayPort: 3 },
  performanceTier: 'highend',
  fps1080p: 150,
  fps1440p: 100,
  fps4k: 60,
  ...overrides,
});

const createRAM = (overrides: Partial<RAM> = {}): RAM => ({
  id: 'test-ram',
  type: 'ram',
  name: 'Test RAM',
  brand: 'Test',
  model: 'Test RAM',
  price: 100,
  capacity: 16,
  sticks: 2,
  totalCapacity: 32,
  ddrType: 'DDR5',
  speed: 6000,
  latency: 'CL30',
  voltage: 1.35,
  height: 40,
  rgb: false,
  heatSpreader: true,
  ...overrides,
});

const createPSU = (overrides: Partial<PSU> = {}): PSU => ({
  id: 'test-psu',
  type: 'psu',
  name: 'Test PSU',
  brand: 'Test',
  model: 'Test PSU',
  price: 150,
  wattage: 850,
  efficiency: '80+ Gold',
  modular: 'Fully modular',
  formFactor: 'ATX',
  connectors: {
    atx24pin: 1,
    eps8pin: 2,
    pcie8pin: 4,
    pcie12vhpwr: 0,
    sata: 8,
    molex: 4,
  },
  fanSize: 135,
  length: 160,
  ...overrides,
});

const createCase = (overrides: Partial<Case> = {}): Case => ({
  id: 'test-case',
  type: 'case',
  name: 'Test Case',
  brand: 'Test',
  model: 'Test Case',
  price: 100,
  formFactor: ['ATX', 'Micro-ATX', 'Mini-ITX'],
  maxGpuLength: 400,
  maxCpuCoolerHeight: 170,
  maxPsuLength: 200,
  driveBays: { internal35: 2, internal25: 2 },
  expansionSlots: 7,
  frontPorts: { usba: 2, usbc: 1, audio: true },
  radiatorSupport: {
    front: [120, 240, 360],
    top: [120, 240, 360],
    rear: [120],
  },
  includedFans: 2,
  dimensions: { height: 450, width: 230, depth: 450 },
  sidePanel: 'Tempered Glass',
  ...overrides,
});

const createCooling = (overrides: Partial<Cooling> = {}): Cooling => ({
  id: 'test-cooling',
  type: 'cooling',
  name: 'Test Cooler',
  brand: 'Test',
  model: 'Test Cooler',
  price: 80,
  coolingType: 'Air',
  height: 160,
  fanSize: 120,
  fanCount: 2,
  maxTdp: 250,
  sockets: ['AM5', 'LGA1700'],
  noise: 25,
  rgb: false,
  ramClearance: 38,
  ...overrides,
});

describe('Compatibility Engine', () => {
  describe('CPU-Motherboard Socket Compatibility', () => {
    it('should pass when CPU and motherboard sockets match', () => {
      const build: BuildComponents = {
        cpu: createCPU({ socket: 'AM5' }),
        motherboard: createMotherboard({ socket: 'AM5' }),
      };

      const result = checkCompatibility(build);

      expect(result.isCompatible).toBe(true);
      expect(result.issues.filter(i => i.category === 'socket')).toHaveLength(0);
    });

    it('should fail when CPU and motherboard sockets do not match', () => {
      const build: BuildComponents = {
        cpu: createCPU({ socket: 'AM5' }),
        motherboard: createMotherboard({ socket: 'LGA1700' }),
      };

      const result = checkCompatibility(build);

      expect(result.isCompatible).toBe(false);
      const socketIssue = result.issues.find(i => i.id === 'cpu-mb-socket');
      expect(socketIssue).toBeDefined();
      expect(socketIssue?.severity).toBe('error');
      expect(socketIssue?.affectedComponents).toContain('test-cpu');
      expect(socketIssue?.affectedComponents).toContain('test-mb');
    });
  });

  describe('RAM-Motherboard Compatibility', () => {
    it('should pass when RAM type matches motherboard', () => {
      const build: BuildComponents = {
        motherboard: createMotherboard({ memoryType: 'DDR5' }),
        ram: [createRAM({ ddrType: 'DDR5' })],
      };

      const result = checkCompatibility(build);

      expect(result.issues.filter(i => i.category === 'memory' && i.severity === 'error')).toHaveLength(0);
    });

    it('should fail when RAM type does not match motherboard', () => {
      const build: BuildComponents = {
        motherboard: createMotherboard({ memoryType: 'DDR5' }),
        ram: [createRAM({ id: 'ddr4-ram', ddrType: 'DDR4' })],
      };

      const result = checkCompatibility(build);

      expect(result.isCompatible).toBe(false);
      const ramIssue = result.issues.find(i => i.id.startsWith('ram-mb-type'));
      expect(ramIssue).toBeDefined();
      expect(ramIssue?.severity).toBe('error');
    });

    it('should fail when too many RAM sticks for motherboard slots', () => {
      const build: BuildComponents = {
        motherboard: createMotherboard({ memorySlots: 2 }),
        ram: [
          createRAM({ id: 'ram1', sticks: 2 }),
          createRAM({ id: 'ram2', sticks: 2 }),
        ],
      };

      const result = checkCompatibility(build);

      expect(result.isCompatible).toBe(false);
      const slotIssue = result.issues.find(i => i.id === 'ram-slot-count');
      expect(slotIssue).toBeDefined();
    });

    it('should fail when total RAM capacity exceeds motherboard maximum', () => {
      const build: BuildComponents = {
        motherboard: createMotherboard({ maxMemory: 64 }),
        ram: [createRAM({ totalCapacity: 128 })],
      };

      const result = checkCompatibility(build);

      expect(result.isCompatible).toBe(false);
      const capacityIssue = result.issues.find(i => i.id === 'ram-capacity');
      expect(capacityIssue).toBeDefined();
    });
  });

  describe('GPU-Case Clearance', () => {
    it('should pass when GPU fits in case', () => {
      const build: BuildComponents = {
        gpu: createGPU({ length: 300 }),
        case: createCase({ maxGpuLength: 400 }),
      };

      const result = checkCompatibility(build);

      expect(result.issues.filter(i => i.id === 'gpu-case-length')).toHaveLength(0);
    });

    it('should fail when GPU is too long for case', () => {
      const build: BuildComponents = {
        gpu: createGPU({ length: 450 }),
        case: createCase({ maxGpuLength: 400 }),
      };

      const result = checkCompatibility(build);

      expect(result.isCompatible).toBe(false);
      const lengthIssue = result.issues.find(i => i.id === 'gpu-case-length');
      expect(lengthIssue).toBeDefined();
      expect(lengthIssue?.severity).toBe('error');
    });

    it('should warn when GPU length is close to case maximum', () => {
      const build: BuildComponents = {
        gpu: createGPU({ length: 390 }),
        case: createCase({ maxGpuLength: 400 }),
      };

      const result = checkCompatibility(build);

      const tightIssue = result.issues.find(i => i.id === 'gpu-case-length-tight');
      expect(tightIssue).toBeDefined();
      expect(tightIssue?.severity).toBe('warning');
    });
  });

  describe('CPU Cooler Compatibility', () => {
    it('should pass when cooler supports CPU socket', () => {
      const build: BuildComponents = {
        cpu: createCPU({ socket: 'AM5' }),
        cooling: createCooling({ sockets: ['AM5', 'LGA1700'] }),
      };

      const result = checkCompatibility(build);

      expect(result.issues.filter(i => i.id === 'cooler-socket')).toHaveLength(0);
    });

    it('should fail when cooler does not support CPU socket', () => {
      const build: BuildComponents = {
        cpu: createCPU({ socket: 'AM5' }),
        cooling: createCooling({ sockets: ['LGA1700'] }),
      };

      const result = checkCompatibility(build);

      expect(result.isCompatible).toBe(false);
      const socketIssue = result.issues.find(i => i.id === 'cooler-socket');
      expect(socketIssue).toBeDefined();
    });

    it('should warn when cooler TDP rating is below CPU TDP', () => {
      const build: BuildComponents = {
        cpu: createCPU({ tdp: 253 }),
        cooling: createCooling({ maxTdp: 200 }),
      };

      const result = checkCompatibility(build);

      const tdpIssue = result.issues.find(i => i.id === 'cooler-tdp');
      expect(tdpIssue).toBeDefined();
      expect(tdpIssue?.severity).toBe('warning');
    });

    it('should fail when air cooler is too tall for case', () => {
      const build: BuildComponents = {
        cooling: createCooling({ coolingType: 'Air', height: 180 }),
        case: createCase({ maxCpuCoolerHeight: 160 }),
      };

      const result = checkCompatibility(build);

      expect(result.isCompatible).toBe(false);
      const heightIssue = result.issues.find(i => i.id === 'cooler-case-height');
      expect(heightIssue).toBeDefined();
    });

    it('should fail when AIO radiator is not supported by case', () => {
      const build: BuildComponents = {
        cooling: createCooling({
          coolingType: 'AIO',
          radiatorSize: 420,
          height: undefined,
        }),
        case: createCase({
          radiatorSupport: { front: [120, 240, 360], top: [120, 240], rear: [120] },
        }),
      };

      const result = checkCompatibility(build);

      expect(result.isCompatible).toBe(false);
      const radIssue = result.issues.find(i => i.id === 'aio-case-radiator');
      expect(radIssue).toBeDefined();
    });
  });

  describe('Motherboard-Case Form Factor', () => {
    it('should pass when motherboard form factor is supported by case', () => {
      const build: BuildComponents = {
        motherboard: createMotherboard({ formFactor: 'ATX' }),
        case: createCase({ formFactor: ['ATX', 'Micro-ATX'] }),
      };

      const result = checkCompatibility(build);

      expect(result.issues.filter(i => i.id === 'mb-case-formfactor')).toHaveLength(0);
    });

    it('should fail when motherboard form factor is not supported by case', () => {
      const build: BuildComponents = {
        motherboard: createMotherboard({ formFactor: 'E-ATX' }),
        case: createCase({ formFactor: ['ATX', 'Micro-ATX'] }),
      };

      const result = checkCompatibility(build);

      expect(result.isCompatible).toBe(false);
      const formIssue = result.issues.find(i => i.id === 'mb-case-formfactor');
      expect(formIssue).toBeDefined();
    });
  });

  describe('Power Supply Compatibility', () => {
    it('should pass with adequate PSU wattage', () => {
      const build: BuildComponents = {
        cpu: createCPU({ tdp: 120 }),
        gpu: createGPU({ tdp: 250 }),
        psu: createPSU({ wattage: 850 }),
      };

      const result = checkCompatibility(build);

      expect(result.powerBudget.isAdequate).toBe(true);
      expect(result.issues.filter(i => i.id === 'psu-wattage-insufficient')).toHaveLength(0);
    });

    it('should fail when PSU wattage is insufficient', () => {
      const build: BuildComponents = {
        cpu: createCPU({ tdp: 253 }),
        gpu: createGPU({ tdp: 450 }),
        psu: createPSU({ wattage: 650 }),
      };

      const result = checkCompatibility(build);

      expect(result.isCompatible).toBe(false);
      const psuIssue = result.issues.find(i => i.id === 'psu-wattage-insufficient');
      expect(psuIssue).toBeDefined();
    });

    it('should warn when PSU headroom is below 20%', () => {
      const build: BuildComponents = {
        cpu: createCPU({ tdp: 120 }),
        gpu: createGPU({ tdp: 250 }),
        psu: createPSU({ wattage: 550 }), // ~470W TDP + 100W base = 570W, 550W PSU
      };

      const result = checkCompatibility(build);

      // Should have low headroom warning
      const lowHeadroomIssue = result.issues.find(i =>
        i.id === 'psu-wattage-low' || i.id === 'psu-wattage-insufficient'
      );
      expect(lowHeadroomIssue).toBeDefined();
    });

    it('should fail when GPU needs more 8-pin connectors than PSU provides', () => {
      const build: BuildComponents = {
        gpu: createGPU({ powerConnectors: ['8-pin', '8-pin', '8-pin'] }),
        psu: createPSU({ connectors: { atx24pin: 1, eps8pin: 1, pcie8pin: 2, pcie12vhpwr: 0, sata: 6, molex: 4 } }),
      };

      const result = checkCompatibility(build);

      expect(result.isCompatible).toBe(false);
      const connectorIssue = result.issues.find(i => i.id === 'gpu-8pin');
      expect(connectorIssue).toBeDefined();
    });

    it('should warn when GPU needs 12VHPWR but PSU lacks native support', () => {
      const build: BuildComponents = {
        gpu: createGPU({ powerConnectors: ['12VHPWR'] }),
        psu: createPSU({ connectors: { atx24pin: 1, eps8pin: 2, pcie8pin: 4, pcie12vhpwr: 0, sata: 8, molex: 4 } }),
      };

      const result = checkCompatibility(build);

      const hpwrIssue = result.issues.find(i => i.id === 'gpu-12vhpwr');
      expect(hpwrIssue).toBeDefined();
      expect(hpwrIssue?.severity).toBe('warning');
    });
  });

  describe('Storage Compatibility', () => {
    it('should fail when too many M.2 drives for motherboard slots', () => {
      const storage1: Storage = {
        id: 'nvme1',
        type: 'storage',
        name: 'NVMe 1',
        brand: 'Test',
        model: 'NVMe',
        price: 100,
        storageType: 'NVMe',
        capacity: 1000,
        formFactor: 'M.2 2280',
        interface: 'PCIe 4.0 x4',
        readSpeed: 7000,
        writeSpeed: 5000,
      };
      const storage2 = { ...storage1, id: 'nvme2' };
      const storage3 = { ...storage1, id: 'nvme3' };

      const build: BuildComponents = {
        motherboard: createMotherboard({ m2Slots: 2 }),
        storage: [storage1, storage2, storage3],
      };

      const result = checkCompatibility(build);

      expect(result.isCompatible).toBe(false);
      const m2Issue = result.issues.find(i => i.id === 'storage-m2-slots');
      expect(m2Issue).toBeDefined();
    });
  });

  describe('VRM Adequacy', () => {
    it('should warn when motherboard VRM may struggle with CPU', () => {
      const build: BuildComponents = {
        cpu: createCPU({ tdp: 253 }),
        motherboard: createMotherboard({ vrm: { phases: 8, maxWattage: 250 } }),
      };

      const result = checkCompatibility(build);

      const vrmIssue = result.issues.find(i => i.id === 'vrm-adequacy');
      expect(vrmIssue).toBeDefined();
      expect(vrmIssue?.severity).toBe('warning');
    });
  });

  describe('RAM-Cooler Clearance', () => {
    it('should warn when tall RAM may conflict with air cooler', () => {
      const build: BuildComponents = {
        ram: [createRAM({ height: 55 })],
        cooling: createCooling({ coolingType: 'Air', ramClearance: 38 }),
      };

      const result = checkCompatibility(build);

      const clearanceIssue = result.issues.find(i => i.id.startsWith('ram-cooler-clearance'));
      expect(clearanceIssue).toBeDefined();
      expect(clearanceIssue?.severity).toBe('warning');
    });
  });

  describe('Power Budget Calculation', () => {
    it('should correctly calculate total TDP including base system power', () => {
      const build: BuildComponents = {
        cpu: createCPU({ tdp: 120 }),
        gpu: createGPU({ tdp: 250 }),
        ram: [createRAM({ sticks: 2 }), createRAM({ sticks: 2 })],
        psu: createPSU({ wattage: 850 }),
      };

      const result = checkCompatibility(build);

      // 120 (CPU) + 250 (GPU) + 100 (base) + 20 (4 RAM sticks * 5W) = 490W
      expect(result.powerBudget.totalTDP).toBe(490);
      expect(result.powerBudget.psuWattage).toBe(850);
    });
  });

  describe('getComponentIssues', () => {
    it('should filter issues for a specific component', () => {
      const build: BuildComponents = {
        cpu: createCPU({ id: 'cpu-1', socket: 'AM5' }),
        motherboard: createMotherboard({ id: 'mb-1', socket: 'LGA1700' }),
      };

      const result = checkCompatibility(build);
      const cpuIssues = getComponentIssues('cpu-1', result);

      expect(cpuIssues.length).toBeGreaterThan(0);
      expect(cpuIssues.every(i => i.affectedComponents.includes('cpu-1'))).toBe(true);
    });
  });

  describe('Complete Build Validation', () => {
    it('should validate a fully compatible build', () => {
      const build: BuildComponents = {
        cpu: createCPU({ socket: 'AM5', tdp: 120 }),
        motherboard: createMotherboard({ socket: 'AM5', memoryType: 'DDR5', formFactor: 'ATX' }),
        gpu: createGPU({ length: 300, tdp: 250, powerConnectors: ['8-pin', '8-pin'] }),
        ram: [createRAM({ ddrType: 'DDR5', height: 35 })],
        psu: createPSU({ wattage: 850, connectors: { atx24pin: 1, eps8pin: 2, pcie8pin: 4, pcie12vhpwr: 0, sata: 8, molex: 4 } }),
        case: createCase({ formFactor: ['ATX'], maxGpuLength: 400, maxCpuCoolerHeight: 170 }),
        cooling: createCooling({ sockets: ['AM5'], maxTdp: 250, height: 160, ramClearance: 40 }),
      };

      const result = checkCompatibility(build);

      expect(result.isCompatible).toBe(true);
      expect(result.issues.filter(i => i.severity === 'error')).toHaveLength(0);
    });
  });
});

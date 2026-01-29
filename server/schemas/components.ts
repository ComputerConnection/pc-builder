import { z } from 'zod';

// Base component schema
export const BaseComponentSchema = z.object({
  id: z.string(),
  name: z.string(),
  brand: z.string(),
  model: z.string(),
  price: z.number(),
  imageUrl: z.string().optional(),
  releaseDate: z.string().optional(),
});

// CPU Schema
export const CPUSchema = BaseComponentSchema.extend({
  type: z.literal('cpu'),
  socket: z.string(), // e.g., "AM5", "LGA1700"
  cores: z.number(),
  threads: z.number(),
  baseClock: z.number(), // GHz
  boostClock: z.number(), // GHz
  tdp: z.number(), // Watts
  integratedGraphics: z.boolean(),
  memoryType: z.array(z.string()), // e.g., ["DDR5"]
  maxMemorySpeed: z.number(), // MHz
  cacheL3: z.number(), // MB
  architecture: z.string(),
  performanceTier: z.enum(['budget', 'midrange', 'highend', 'enthusiast']),
  gamingScore: z.number(), // 0-100
  productivityScore: z.number(), // 0-100
});

// GPU Schema
export const GPUSchema = BaseComponentSchema.extend({
  type: z.literal('gpu'),
  chipset: z.string(), // e.g., "RTX 4080"
  vram: z.number(), // GB
  vramType: z.string(), // e.g., "GDDR6X"
  coreClock: z.number(), // MHz
  boostClock: z.number(), // MHz
  tdp: z.number(), // Watts
  length: z.number(), // mm
  slots: z.number(), // e.g., 2.5, 3
  powerConnectors: z.array(z.string()), // e.g., ["12VHPWR", "8-pin"]
  outputs: z.object({
    hdmi: z.number(),
    displayPort: z.number(),
    usbc: z.number().optional(),
  }),
  performanceTier: z.enum(['budget', 'midrange', 'highend', 'enthusiast']),
  fps1080p: z.number(), // Estimated average FPS at 1080p
  fps1440p: z.number(),
  fps4k: z.number(),
});

// Motherboard Schema
export const MotherboardSchema = BaseComponentSchema.extend({
  type: z.literal('motherboard'),
  socket: z.string(),
  chipset: z.string(), // e.g., "X670E", "Z790"
  formFactor: z.enum(['ATX', 'Micro-ATX', 'Mini-ITX', 'E-ATX']),
  memoryType: z.string(), // e.g., "DDR5"
  memorySlots: z.number(),
  maxMemory: z.number(), // GB
  maxMemorySpeed: z.number(), // MHz (with XMP)
  m2Slots: z.number(),
  sataSlots: z.number(),
  pciSlots: z.object({
    x16: z.number(),
    x4: z.number(),
    x1: z.number(),
  }),
  usb: z.object({
    usb2: z.number(),
    usb3: z.number(),
    usbc: z.number(),
  }),
  wifi: z.boolean(),
  bluetooth: z.boolean(),
  vrm: z.object({
    phases: z.number(),
    maxWattage: z.number(),
  }),
});

// RAM Schema
export const RAMSchema = BaseComponentSchema.extend({
  type: z.literal('ram'),
  capacity: z.number(), // GB per stick
  sticks: z.number(), // Number of sticks in kit
  totalCapacity: z.number(), // Total GB
  ddrType: z.string(), // e.g., "DDR5"
  speed: z.number(), // MHz
  latency: z.string(), // e.g., "CL36"
  voltage: z.number(), // V
  height: z.number(), // mm (for cooler clearance)
  rgb: z.boolean(),
  heatSpreader: z.boolean(),
});

// Storage Schema
export const StorageSchema = BaseComponentSchema.extend({
  type: z.literal('storage'),
  storageType: z.enum(['NVMe', 'SATA SSD', 'HDD']),
  capacity: z.number(), // GB
  formFactor: z.string(), // e.g., "M.2 2280", "2.5-inch", "3.5-inch"
  interface: z.string(), // e.g., "PCIe 5.0 x4", "SATA III"
  readSpeed: z.number(), // MB/s
  writeSpeed: z.number(), // MB/s
  tbw: z.number().optional(), // Terabytes Written (SSD endurance)
  cache: z.number().optional(), // MB
});

// PSU Schema
export const PSUSchema = BaseComponentSchema.extend({
  type: z.literal('psu'),
  wattage: z.number(), // Watts
  efficiency: z.enum(['80+', '80+ Bronze', '80+ Silver', '80+ Gold', '80+ Platinum', '80+ Titanium']),
  modular: z.enum(['Non-modular', 'Semi-modular', 'Fully modular']),
  formFactor: z.enum(['ATX', 'SFX', 'SFX-L']),
  connectors: z.object({
    atx24pin: z.number(),
    eps8pin: z.number(),
    pcie8pin: z.number(),
    pcie12vhpwr: z.number(),
    sata: z.number(),
    molex: z.number(),
  }),
  fanSize: z.number(), // mm
  length: z.number(), // mm
});

// Case Schema
export const CaseSchema = BaseComponentSchema.extend({
  type: z.literal('case'),
  formFactor: z.array(z.enum(['ATX', 'Micro-ATX', 'Mini-ITX', 'E-ATX'])),
  maxGpuLength: z.number(), // mm
  maxCpuCoolerHeight: z.number(), // mm
  maxPsuLength: z.number(), // mm
  driveBays: z.object({
    internal35: z.number(),
    internal25: z.number(),
  }),
  expansionSlots: z.number(),
  frontPorts: z.object({
    usba: z.number(),
    usbc: z.number(),
    audio: z.boolean(),
  }),
  radiatorSupport: z.object({
    front: z.array(z.number()), // e.g., [120, 240, 360]
    top: z.array(z.number()),
    rear: z.array(z.number()),
  }),
  includedFans: z.number(),
  dimensions: z.object({
    height: z.number(), // mm
    width: z.number(),
    depth: z.number(),
  }),
  sidePanel: z.enum(['Tempered Glass', 'Acrylic', 'Steel', 'Mesh']),
});

// Cooling Schema
export const CoolingSchema = BaseComponentSchema.extend({
  type: z.literal('cooling'),
  coolingType: z.enum(['Air', 'AIO', 'Custom Loop']),
  height: z.number().optional(), // mm (for air coolers)
  radiatorSize: z.number().optional(), // mm (for AIO: 120, 240, 280, 360)
  fanSize: z.number(), // mm
  fanCount: z.number(),
  maxTdp: z.number(), // Watts
  sockets: z.array(z.string()), // Compatible sockets
  noise: z.number(), // dBA at max speed
  rgb: z.boolean(),
  ramClearance: z.number().optional(), // mm (max RAM height supported)
});

// Union type for all components
export const ComponentSchema = z.discriminatedUnion('type', [
  CPUSchema,
  GPUSchema,
  MotherboardSchema,
  RAMSchema,
  StorageSchema,
  PSUSchema,
  CaseSchema,
  CoolingSchema,
]);

// Type exports
export type CPU = z.infer<typeof CPUSchema>;
export type GPU = z.infer<typeof GPUSchema>;
export type Motherboard = z.infer<typeof MotherboardSchema>;
export type RAM = z.infer<typeof RAMSchema>;
export type Storage = z.infer<typeof StorageSchema>;
export type PSU = z.infer<typeof PSUSchema>;
export type Case = z.infer<typeof CaseSchema>;
export type Cooling = z.infer<typeof CoolingSchema>;
export type Component = z.infer<typeof ComponentSchema>;
export type ComponentType = Component['type'];

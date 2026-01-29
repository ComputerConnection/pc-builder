import { z } from 'zod';
import {
  CPUSchema,
  GPUSchema,
  MotherboardSchema,
  RAMSchema,
  StorageSchema,
  PSUSchema,
  CaseSchema,
  CoolingSchema,
} from './components';

// Compatibility Issue Schema
export const CompatibilityIssueSchema = z.object({
  id: z.string(),
  severity: z.enum(['error', 'warning', 'info']),
  category: z.string(), // e.g., "socket", "power", "clearance"
  message: z.string(),
  affectedComponents: z.array(z.string()), // Component IDs
  suggestion: z.string().optional(),
});

// Compatibility Result Schema
export const CompatibilityResultSchema = z.object({
  isCompatible: z.boolean(), // No errors
  hasWarnings: z.boolean(),
  issues: z.array(CompatibilityIssueSchema),
  powerBudget: z.object({
    totalTDP: z.number(),
    psuWattage: z.number(),
    headroom: z.number(), // Percentage
    isAdequate: z.boolean(),
  }),
  checkedRules: z.array(z.string()),
});

// Performance Estimate Schema
export const GamePerformanceSchema = z.object({
  name: z.string(),
  fps1080p: z.number(),
  fps1440p: z.number(),
  fps4k: z.number(),
  settings: z.enum(['Low', 'Medium', 'High', 'Ultra']),
});

export const PerformanceEstimateSchema = z.object({
  gaming: z.object({
    tier: z.enum(['Entry', 'Budget', 'Mid-Range', 'High-End', 'Enthusiast', 'Ultimate']),
    score: z.number(), // 0-100
    games: z.array(GamePerformanceSchema),
    targetResolution: z.enum(['1080p', '1440p', '4K']),
  }),
  productivity: z.object({
    videoEditing: z.number(), // 0-100
    rendering3d: z.number(),
    streaming: z.number(),
    development: z.number(),
    overallScore: z.number(),
  }),
  bottleneck: z.object({
    exists: z.boolean(),
    component: z.enum(['cpu', 'gpu', 'ram', 'storage', 'none']),
    percentage: z.number(), // 0-100, how much is bottlenecked
    recommendation: z.string().optional(),
  }),
});

// Pricing Schema
export const RetailerPriceSchema = z.object({
  retailer: z.string(),
  price: z.number(),
  inStock: z.boolean(),
  url: z.string(),
  lastUpdated: z.string(),
});

export const ComponentPricingSchema = z.object({
  componentId: z.string(),
  basePrice: z.number(),
  retailers: z.array(RetailerPriceSchema),
  lowestPrice: z.number(),
  priceHistory: z.array(z.object({
    date: z.string(),
    price: z.number(),
  })).optional(),
});

export const BuildPricingSchema = z.object({
  subtotal: z.number(), // Sum of base prices
  lowestTotal: z.number(), // Sum of lowest prices
  savings: z.number(), // Potential savings
  componentPrices: z.array(ComponentPricingSchema),
});

// PC Build Schema
export const PCBuildSchema = z.object({
  id: z.string(),
  name: z.string(),
  createdAt: z.string(),
  updatedAt: z.string(),
  components: z.object({
    cpu: CPUSchema.optional(),
    gpu: GPUSchema.optional(),
    motherboard: MotherboardSchema.optional(),
    ram: z.array(RAMSchema).optional(),
    storage: z.array(StorageSchema).optional(),
    psu: PSUSchema.optional(),
    case: CaseSchema.optional(),
    cooling: CoolingSchema.optional(),
  }),
  compatibility: CompatibilityResultSchema.optional(),
  estimatedPerformance: PerformanceEstimateSchema.optional(),
  pricing: BuildPricingSchema.optional(),
});

// Build Components (simplified for state management)
export const BuildComponentsSchema = z.object({
  cpu: z.string().nullable(), // Component IDs
  gpu: z.string().nullable(),
  motherboard: z.string().nullable(),
  ram: z.array(z.string()),
  storage: z.array(z.string()),
  psu: z.string().nullable(),
  case: z.string().nullable(),
  cooling: z.string().nullable(),
});

// Type exports
export type CompatibilityIssue = z.infer<typeof CompatibilityIssueSchema>;
export type CompatibilityResult = z.infer<typeof CompatibilityResultSchema>;
export type GamePerformance = z.infer<typeof GamePerformanceSchema>;
export type PerformanceEstimate = z.infer<typeof PerformanceEstimateSchema>;
export type RetailerPrice = z.infer<typeof RetailerPriceSchema>;
export type ComponentPricing = z.infer<typeof ComponentPricingSchema>;
export type BuildPricing = z.infer<typeof BuildPricingSchema>;
export type PCBuild = z.infer<typeof PCBuildSchema>;
export type BuildComponents = z.infer<typeof BuildComponentsSchema>;

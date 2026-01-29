import type { CPU, GPU, RAM, Storage } from '@/server/schemas';
import type { PerformanceEstimate, GamePerformance } from '@/server/schemas/build';
import gamesData from '@/data/benchmarks/games.json';

interface BuildComponents {
  cpu?: CPU;
  gpu?: GPU;
  ram?: RAM[];
  storage?: Storage[];
}

interface GameBenchmark {
  id: string;
  name: string;
  genre: string;
  year: number;
  gpuDemand: 'low' | 'medium' | 'high' | 'very_high';
  cpuDemand: 'low' | 'medium' | 'high' | 'very_high';
  baselineGpu: string;
  baselineFps: {
    '1080p': { low: number; medium: number; high: number; ultra: number };
    '1440p': { low: number; medium: number; high: number; ultra: number };
    '4k': { low: number; medium: number; high: number; ultra: number };
  };
}

const games = gamesData as GameBenchmark[];

// GPU performance multipliers relative to RTX 3080 baseline
// Expanded to cover more GPUs with accurate relative performance
const gpuPerformanceScale: Record<string, number> = {
  // NVIDIA RTX 40 series
  'RTX 4090': 1.8,
  'RTX 4080 SUPER': 1.45,
  'RTX 4080': 1.4,
  'RTX 4070 Ti SUPER': 1.25,
  'RTX 4070 Ti': 1.2,
  'RTX 4070 SUPER': 1.1,
  'RTX 4070': 1.0,
  'RTX 4060 Ti': 0.8,
  'RTX 4060': 0.7,
  // NVIDIA RTX 30 series
  'RTX 3090 Ti': 1.15,
  'RTX 3090': 1.1,
  'RTX 3080 Ti': 1.05,
  'RTX 3080': 1.0,  // Baseline
  'RTX 3070 Ti': 0.85,
  'RTX 3070': 0.8,
  'RTX 3060 Ti': 0.7,
  'RTX 3060': 0.55,
  // AMD RX 7000 series
  'RX 7900 XTX': 1.35,
  'RX 7900 XT': 1.15,
  'RX 7900 GRE': 1.0,
  'RX 7800 XT': 0.95,
  'RX 7700 XT': 0.8,
  'RX 7600 XT': 0.65,
  'RX 7600': 0.55,
  // AMD RX 6000 series
  'RX 6950 XT': 1.05,
  'RX 6900 XT': 0.95,
  'RX 6800 XT': 0.9,
  'RX 6800': 0.8,
  'RX 6700 XT': 0.65,
  'RX 6600 XT': 0.5,
  // Intel Arc
  'Arc A770': 0.6,
  'Arc A750': 0.5,
};

// CPU gaming performance relative to each other (gaming scenarios at 1080p)
const cpuGamingScale: Record<string, number> = {
  // AMD Ryzen 9000 series
  '9800X3D': 1.0,
  '9950X': 0.88,
  '9900X': 0.87,
  '9700X': 0.86,
  '9600X': 0.84,
  // AMD Ryzen 7000 series
  '7800X3D': 0.95,
  '7950X3D': 0.94,
  '7950X': 0.88,
  '7900X': 0.87,
  '7700X': 0.85,
  '7600X': 0.82,
  '7600': 0.80,
  // Intel 14th Gen
  '14900KS': 0.92,
  '14900K': 0.90,
  '14900KF': 0.90,
  '14700K': 0.88,
  '14700KF': 0.88,
  '14600K': 0.85,
  '14600KF': 0.85,
  '14400F': 0.78,
  '14100F': 0.65,
  // Intel 13th Gen
  '13900KS': 0.90,
  '13900K': 0.88,
  '13700K': 0.86,
  '13600K': 0.84,
  '13400F': 0.75,
  // Intel 12th Gen
  '12900K': 0.82,
  '12700K': 0.80,
  '12600K': 0.78,
  '12400F': 0.70,
  '12100F': 0.58,
  // AMD Ryzen 5000 series
  '5800X3D': 0.90,
  '5950X': 0.82,
  '5900X': 0.80,
  '5800X': 0.78,
  '5700X': 0.76,
  '5600X': 0.74,
  '5600': 0.72,
};

// CPU productivity performance (multi-threaded workloads)
const cpuProductivityScale: Record<string, number> = {
  // AMD Ryzen 9000 series
  '9950X': 1.0,
  '9900X': 0.85,
  '9800X3D': 0.65,
  '9700X': 0.7,
  '9600X': 0.55,
  // AMD Ryzen 7000 series
  '7950X3D': 0.95,
  '7950X': 0.95,
  '7900X': 0.8,
  '7800X3D': 0.65,
  '7700X': 0.6,
  '7600X': 0.5,
  '7600': 0.48,
  // Intel 14th Gen
  '14900KS': 0.98,
  '14900K': 0.95,
  '14900KF': 0.95,
  '14700K': 0.8,
  '14700KF': 0.8,
  '14600K': 0.65,
  '14600KF': 0.65,
  '14400F': 0.5,
  '14100F': 0.3,
  // Intel 13th Gen
  '13900KS': 0.92,
  '13900K': 0.9,
  '13700K': 0.75,
  '13600K': 0.6,
  '13400F': 0.45,
  // Intel 12th Gen
  '12900K': 0.75,
  '12700K': 0.62,
  '12600K': 0.5,
  '12400F': 0.4,
  '12100F': 0.25,
  // AMD Ryzen 5000 series
  '5950X': 0.8,
  '5900X': 0.7,
  '5800X3D': 0.55,
  '5800X': 0.55,
  '5700X': 0.52,
  '5600X': 0.45,
  '5600': 0.43,
};

/**
 * Get GPU performance multiplier with intelligent fallback
 * Uses the lookup table first, then falls back to estimating based on GPU attributes
 */
function getGpuMultiplier(gpu: GPU): number {
  // Check exact model match first
  if (gpuPerformanceScale[gpu.model]) {
    return gpuPerformanceScale[gpu.model];
  }

  // Try partial match (e.g., "ASUS ROG RTX 4080" should match "RTX 4080")
  for (const [model, multiplier] of Object.entries(gpuPerformanceScale)) {
    if (gpu.model.includes(model) || gpu.name.includes(model)) {
      return multiplier;
    }
  }

  // Fallback: estimate based on GPU's fps1440p attribute
  // Using RTX 3080 at ~110fps 1440p as baseline (multiplier 1.0)
  if (gpu.fps1440p > 0) {
    const estimated = gpu.fps1440p / 110;
    return Math.max(0.3, Math.min(2.0, estimated)); // Clamp to reasonable range
  }

  // Last resort: estimate based on VRAM and TDP
  // Higher VRAM and TDP generally correlate with better performance
  const vramFactor = Math.min(gpu.vram / 12, 1.5); // 12GB as baseline
  const tdpFactor = Math.min(gpu.tdp / 300, 1.5); // 300W as baseline
  return Math.max(0.4, (vramFactor + tdpFactor) / 2);
}

/**
 * Get CPU gaming performance multiplier with intelligent fallback
 */
function getCpuGamingMultiplier(cpu: CPU): number {
  // Check exact model match
  if (cpuGamingScale[cpu.model]) {
    return cpuGamingScale[cpu.model];
  }

  // Try partial match
  for (const [model, multiplier] of Object.entries(cpuGamingScale)) {
    if (cpu.model.includes(model) || cpu.name.includes(model)) {
      return multiplier;
    }
  }

  // Fallback: estimate based on CPU's gamingScore attribute (0-100)
  if (cpu.gamingScore > 0) {
    // Map 0-100 score to 0.5-1.0 multiplier range
    return 0.5 + (cpu.gamingScore / 100) * 0.5;
  }

  // Last resort: estimate based on performance tier and specs
  const tierMultiplier: Record<string, number> = {
    'enthusiast': 0.9,
    'highend': 0.8,
    'midrange': 0.7,
    'budget': 0.6,
  };

  if (cpu.performanceTier && tierMultiplier[cpu.performanceTier]) {
    return tierMultiplier[cpu.performanceTier];
  }

  // Final fallback based on core count
  return Math.min(0.5 + (cpu.cores / 16) * 0.3, 0.85);
}

/**
 * Get CPU productivity performance multiplier with intelligent fallback
 */
function getCpuProductivityMultiplier(cpu: CPU): number {
  // Check exact model match
  if (cpuProductivityScale[cpu.model]) {
    return cpuProductivityScale[cpu.model];
  }

  // Try partial match
  for (const [model, multiplier] of Object.entries(cpuProductivityScale)) {
    if (cpu.model.includes(model) || cpu.name.includes(model)) {
      return multiplier;
    }
  }

  // Fallback: estimate based on productivityScore attribute
  if (cpu.productivityScore > 0) {
    return cpu.productivityScore / 100;
  }

  // Estimate based on core/thread count and tier
  // Multi-threaded workloads scale roughly with thread count
  const threadFactor = Math.min(cpu.threads / 32, 1.0); // 32 threads as reference
  const tierBoost: Record<string, number> = {
    'enthusiast': 0.2,
    'highend': 0.1,
    'midrange': 0.0,
    'budget': -0.1,
  };
  const boost = cpu.performanceTier ? (tierBoost[cpu.performanceTier] || 0) : 0;

  return Math.max(0.2, Math.min(1.0, threadFactor + boost));
}

function estimateGameFps(
  game: GameBenchmark,
  gpu: GPU,
  cpu: CPU,
  resolution: '1080p' | '1440p' | '4k'
): GamePerformance {
  const gpuMult = getGpuMultiplier(gpu);
  const cpuMult = getCpuGamingMultiplier(cpu);

  // GPU-bound vs CPU-bound weighting
  const gpuWeight = game.gpuDemand === 'very_high' ? 0.85 :
                    game.gpuDemand === 'high' ? 0.75 :
                    game.gpuDemand === 'medium' ? 0.65 : 0.5;
  const cpuWeight = 1 - gpuWeight;

  const combinedMult = (gpuMult * gpuWeight) + (cpuMult * cpuWeight);

  // Calculate FPS at ultra settings
  const baseFps = game.baselineFps[resolution].ultra;
  const estimatedFps = Math.round(baseFps * combinedMult);

  // Determine playable settings based on target 60fps
  let settings: 'Low' | 'Medium' | 'High' | 'Ultra' = 'Ultra';
  const fps1080p = Math.round(game.baselineFps['1080p'].ultra * combinedMult);
  const fps1440p = Math.round(game.baselineFps['1440p'].ultra * combinedMult);
  const fps4k = Math.round(game.baselineFps['4k'].ultra * combinedMult);

  // Suggest settings based on resolution
  if (resolution === '4k') {
    if (fps4k < 30) settings = 'Low';
    else if (fps4k < 45) settings = 'Medium';
    else if (fps4k < 60) settings = 'High';
  } else if (resolution === '1440p') {
    if (fps1440p < 45) settings = 'Low';
    else if (fps1440p < 60) settings = 'Medium';
    else if (fps1440p < 90) settings = 'High';
  } else {
    if (fps1080p < 60) settings = 'Low';
    else if (fps1080p < 100) settings = 'Medium';
    else if (fps1080p < 144) settings = 'High';
  }

  return {
    name: game.name,
    fps1080p,
    fps1440p,
    fps4k,
    settings,
  };
}

function calculateBottleneck(cpu: CPU, gpu: GPU): {
  exists: boolean;
  component: 'cpu' | 'gpu' | 'ram' | 'storage' | 'none';
  percentage: number;
  recommendation?: string;
} {
  const cpuScore = getCpuGamingMultiplier(cpu);
  const gpuScore = getGpuMultiplier(gpu);

  // Calculate imbalance
  const ratio = cpuScore / gpuScore;

  if (ratio < 0.7) {
    // CPU bottleneck
    const percentage = Math.round((1 - ratio) * 100);
    return {
      exists: true,
      component: 'cpu',
      percentage: Math.min(percentage, 50),
      recommendation: `Your CPU may limit GPU performance. Consider upgrading to a faster gaming CPU.`,
    };
  } else if (ratio > 1.4) {
    // GPU bottleneck
    const percentage = Math.round((1 - 1/ratio) * 100);
    return {
      exists: true,
      component: 'gpu',
      percentage: Math.min(percentage, 50),
      recommendation: `Your GPU is the limiting factor. Upgrading your GPU will see the biggest improvement.`,
    };
  }

  return {
    exists: false,
    component: 'none',
    percentage: 0,
  };
}

function calculateProductivityScores(build: BuildComponents): {
  videoEditing: number;
  rendering3d: number;
  streaming: number;
  development: number;
  overallScore: number;
} {
  let videoEditing = 50;
  let rendering3d = 50;
  let streaming = 50;
  let development = 50;

  if (build.cpu) {
    const cpuMult = getCpuProductivityMultiplier(build.cpu);
    videoEditing += cpuMult * 25;
    rendering3d += cpuMult * 30;
    streaming += cpuMult * 25;
    development += cpuMult * 20;
  }

  if (build.gpu) {
    const gpuMult = getGpuMultiplier(build.gpu);
    // GPU acceleration for video editing and 3D rendering
    videoEditing += gpuMult * 15;
    rendering3d += gpuMult * 20;
    streaming += gpuMult * 5; // NVENC/VCE encoding
  }

  if (build.ram && build.ram.length > 0) {
    const totalRam = build.ram.reduce((sum, r) => sum + r.totalCapacity, 0);
    const ramMult = Math.min(totalRam / 64, 1); // 64GB is ideal
    videoEditing += ramMult * 10;
    rendering3d += ramMult * 10;
    development += ramMult * 10;
  }

  if (build.storage && build.storage.length > 0) {
    const hasNvme = build.storage.some(s => s.storageType === 'NVMe');
    if (hasNvme) {
      videoEditing += 5;
      development += 10;
    }
  }

  // Normalize scores to 0-100
  videoEditing = Math.min(Math.round(videoEditing), 100);
  rendering3d = Math.min(Math.round(rendering3d), 100);
  streaming = Math.min(Math.round(streaming), 100);
  development = Math.min(Math.round(development), 100);

  const overallScore = Math.round((videoEditing + rendering3d + streaming + development) / 4);

  return { videoEditing, rendering3d, streaming, development, overallScore };
}

function determineGamingTier(avgFps1440p: number): 'Entry' | 'Budget' | 'Mid-Range' | 'High-End' | 'Enthusiast' | 'Ultimate' {
  if (avgFps1440p >= 144) return 'Ultimate';
  if (avgFps1440p >= 100) return 'Enthusiast';
  if (avgFps1440p >= 75) return 'High-End';
  if (avgFps1440p >= 60) return 'Mid-Range';
  if (avgFps1440p >= 30) return 'Budget';
  return 'Entry';
}

function determineTargetResolution(gpu: GPU): '1080p' | '1440p' | '4K' {
  if (gpu.fps4k >= 60) return '4K';
  if (gpu.fps1440p >= 60) return '1440p';
  return '1080p';
}

export function estimatePerformance(build: BuildComponents): PerformanceEstimate | null {
  if (!build.cpu || !build.gpu) {
    return null;
  }

  // Calculate game performance for select titles
  const targetResolution = determineTargetResolution(build.gpu);
  const gamePerformance: GamePerformance[] = games.slice(0, 6).map(game =>
    estimateGameFps(game, build.gpu!, build.cpu!, targetResolution.toLowerCase() as '1080p' | '1440p' | '4k')
  );

  // Calculate average FPS at 1440p for tier determination
  const avgFps1440p = gamePerformance.reduce((sum, g) => sum + g.fps1440p, 0) / gamePerformance.length;
  const gamingTier = determineGamingTier(avgFps1440p);

  // Gaming score (0-100)
  const gamingScore = Math.min(Math.round(avgFps1440p / 1.5), 100);

  // Productivity scores
  const productivity = calculateProductivityScores(build);

  // Bottleneck analysis
  const bottleneck = calculateBottleneck(build.cpu, build.gpu);

  return {
    gaming: {
      tier: gamingTier,
      score: gamingScore,
      games: gamePerformance,
      targetResolution,
    },
    productivity,
    bottleneck,
  };
}

export function getPerformanceLabel(score: number): string {
  if (score >= 90) return 'Excellent';
  if (score >= 75) return 'Great';
  if (score >= 60) return 'Good';
  if (score >= 40) return 'Adequate';
  if (score >= 20) return 'Basic';
  return 'Limited';
}

export function getGamingTierDescription(tier: string): string {
  const descriptions: Record<string, string> = {
    'Ultimate': 'Max settings at 4K with high frame rates',
    'Enthusiast': 'High settings at 4K or max at 1440p',
    'High-End': 'High settings at 1440p, playable at 4K',
    'Mid-Range': '1440p gaming with good settings',
    'Budget': '1080p gaming with decent settings',
    'Entry': 'Basic gaming at 1080p, low settings',
  };
  return descriptions[tier] || 'Gaming capable';
}

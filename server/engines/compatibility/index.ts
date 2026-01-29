import type {
  CPU,
  GPU,
  Motherboard,
  RAM,
  Storage,
  PSU,
  Case,
  Cooling,
  Component,
} from '@/server/schemas';
import type { CompatibilityResult, CompatibilityIssue } from '@/server/schemas/build';

export interface BuildComponents {
  cpu?: CPU;
  gpu?: GPU;
  motherboard?: Motherboard;
  ram?: RAM[];
  storage?: Storage[];
  psu?: PSU;
  case?: Case;
  cooling?: Cooling;
}

type Rule = (build: BuildComponents) => CompatibilityIssue[];

// Rule: CPU socket must match motherboard socket
const checkCpuMotherboardSocket: Rule = (build) => {
  const issues: CompatibilityIssue[] = [];
  if (build.cpu && build.motherboard) {
    if (build.cpu.socket !== build.motherboard.socket) {
      issues.push({
        id: 'cpu-mb-socket',
        severity: 'error',
        category: 'socket',
        message: `CPU socket (${build.cpu.socket}) does not match motherboard socket (${build.motherboard.socket})`,
        affectedComponents: [build.cpu.id, build.motherboard.id],
        suggestion: `Choose a motherboard with ${build.cpu.socket} socket or a CPU with ${build.motherboard.socket} socket`,
      });
    }
  }
  return issues;
};

// Rule: RAM type must match motherboard
const checkRamMotherboardType: Rule = (build) => {
  const issues: CompatibilityIssue[] = [];
  if (build.ram && build.ram.length > 0 && build.motherboard) {
    for (const ram of build.ram) {
      if (ram.ddrType !== build.motherboard.memoryType) {
        issues.push({
          id: `ram-mb-type-${ram.id}`,
          severity: 'error',
          category: 'memory',
          message: `RAM type (${ram.ddrType}) is not compatible with motherboard (${build.motherboard.memoryType})`,
          affectedComponents: [ram.id, build.motherboard.id],
          suggestion: `Choose ${build.motherboard.memoryType} RAM for this motherboard`,
        });
      }
    }
  }
  return issues;
};

// Rule: RAM slot count
const checkRamSlotCount: Rule = (build) => {
  const issues: CompatibilityIssue[] = [];
  if (build.ram && build.motherboard) {
    const totalSticks = build.ram.reduce((sum, r) => sum + r.sticks, 0);
    if (totalSticks > build.motherboard.memorySlots) {
      issues.push({
        id: 'ram-slot-count',
        severity: 'error',
        category: 'memory',
        message: `Too many RAM sticks (${totalSticks}) for motherboard (${build.motherboard.memorySlots} slots)`,
        affectedComponents: [build.motherboard.id, ...build.ram.map(r => r.id)],
        suggestion: `Remove some RAM kits or choose a motherboard with more slots`,
      });
    }
  }
  return issues;
};

// Rule: RAM capacity limit
const checkRamCapacity: Rule = (build) => {
  const issues: CompatibilityIssue[] = [];
  if (build.ram && build.motherboard) {
    const totalCapacity = build.ram.reduce((sum, r) => sum + r.totalCapacity, 0);
    if (totalCapacity > build.motherboard.maxMemory) {
      issues.push({
        id: 'ram-capacity',
        severity: 'error',
        category: 'memory',
        message: `Total RAM capacity (${totalCapacity}GB) exceeds motherboard maximum (${build.motherboard.maxMemory}GB)`,
        affectedComponents: [build.motherboard.id, ...build.ram.map(r => r.id)],
        suggestion: `Choose RAM with lower capacity per stick`,
      });
    }
  }
  return issues;
};

// Rule: GPU length vs case clearance
const checkGpuClearance: Rule = (build) => {
  const issues: CompatibilityIssue[] = [];
  if (build.gpu && build.case) {
    if (build.gpu.length > build.case.maxGpuLength) {
      issues.push({
        id: 'gpu-case-length',
        severity: 'error',
        category: 'clearance',
        message: `GPU length (${build.gpu.length}mm) exceeds case maximum (${build.case.maxGpuLength}mm)`,
        affectedComponents: [build.gpu.id, build.case.id],
        suggestion: `Choose a smaller GPU or a case with more clearance`,
      });
    } else if (build.gpu.length > build.case.maxGpuLength - 20) {
      issues.push({
        id: 'gpu-case-length-tight',
        severity: 'warning',
        category: 'clearance',
        message: `GPU length (${build.gpu.length}mm) is very close to case maximum (${build.case.maxGpuLength}mm)`,
        affectedComponents: [build.gpu.id, build.case.id],
        suggestion: `Check front fan/radiator clearance with this GPU`,
      });
    }
  }
  return issues;
};

// Rule: CPU cooler height vs case clearance
const checkCoolerClearance: Rule = (build) => {
  const issues: CompatibilityIssue[] = [];
  if (build.cooling && build.case) {
    if (build.cooling.coolingType === 'Air' && build.cooling.height) {
      if (build.cooling.height > build.case.maxCpuCoolerHeight) {
        issues.push({
          id: 'cooler-case-height',
          severity: 'error',
          category: 'clearance',
          message: `CPU cooler height (${build.cooling.height}mm) exceeds case maximum (${build.case.maxCpuCoolerHeight}mm)`,
          affectedComponents: [build.cooling.id, build.case.id],
          suggestion: `Choose a lower profile cooler or a case with more clearance`,
        });
      }
    }
  }
  return issues;
};

// Rule: AIO radiator support in case
const checkAioRadiatorSupport: Rule = (build) => {
  const issues: CompatibilityIssue[] = [];
  if (build.cooling && build.case && build.cooling.coolingType === 'AIO' && build.cooling.radiatorSize) {
    const radSize = build.cooling.radiatorSize;
    const { front, top, rear } = build.case.radiatorSupport;
    const allSupported = [...front, ...top, ...rear];

    if (!allSupported.includes(radSize)) {
      issues.push({
        id: 'aio-case-radiator',
        severity: 'error',
        category: 'clearance',
        message: `Case does not support ${radSize}mm radiators`,
        affectedComponents: [build.cooling.id, build.case.id],
        suggestion: `Choose a case with ${radSize}mm radiator support or a different cooler`,
      });
    }
  }
  return issues;
};

// Rule: Cooler socket compatibility
const checkCoolerSocket: Rule = (build) => {
  const issues: CompatibilityIssue[] = [];
  if (build.cooling && build.cpu) {
    if (!build.cooling.sockets.includes(build.cpu.socket)) {
      issues.push({
        id: 'cooler-socket',
        severity: 'error',
        category: 'socket',
        message: `CPU cooler does not support ${build.cpu.socket} socket`,
        affectedComponents: [build.cooling.id, build.cpu.id],
        suggestion: `Choose a cooler compatible with ${build.cpu.socket}`,
      });
    }
  }
  return issues;
};

// Rule: Cooler TDP rating
const checkCoolerTdp: Rule = (build) => {
  const issues: CompatibilityIssue[] = [];
  if (build.cooling && build.cpu) {
    if (build.cooling.maxTdp < build.cpu.tdp) {
      issues.push({
        id: 'cooler-tdp',
        severity: 'warning',
        category: 'thermal',
        message: `CPU cooler TDP rating (${build.cooling.maxTdp}W) is below CPU TDP (${build.cpu.tdp}W)`,
        affectedComponents: [build.cooling.id, build.cpu.id],
        suggestion: `Consider a more powerful cooler for better thermal performance`,
      });
    }
  }
  return issues;
};

// Rule: RAM clearance with air cooler
const checkRamCoolerClearance: Rule = (build) => {
  const issues: CompatibilityIssue[] = [];
  if (build.cooling && build.ram && build.cooling.coolingType === 'Air' && build.cooling.ramClearance) {
    for (const ram of build.ram) {
      if (ram.height > build.cooling.ramClearance) {
        issues.push({
          id: `ram-cooler-clearance-${ram.id}`,
          severity: 'warning',
          category: 'clearance',
          message: `RAM height (${ram.height}mm) may conflict with CPU cooler (${build.cooling.ramClearance}mm clearance)`,
          affectedComponents: [ram.id, build.cooling.id],
          suggestion: `Consider low-profile RAM or an AIO cooler`,
        });
      }
    }
  }
  return issues;
};

// Rule: Motherboard form factor vs case
const checkMotherboardCase: Rule = (build) => {
  const issues: CompatibilityIssue[] = [];
  if (build.motherboard && build.case) {
    if (!build.case.formFactor.includes(build.motherboard.formFactor)) {
      issues.push({
        id: 'mb-case-formfactor',
        severity: 'error',
        category: 'formfactor',
        message: `Motherboard form factor (${build.motherboard.formFactor}) is not supported by case`,
        affectedComponents: [build.motherboard.id, build.case.id],
        suggestion: `Choose a case that supports ${build.motherboard.formFactor}`,
      });
    }
  }
  return issues;
};

// Rule: Storage M.2 slots
const checkStorageSlots: Rule = (build) => {
  const issues: CompatibilityIssue[] = [];
  if (build.storage && build.motherboard) {
    const m2Count = build.storage.filter(s => s.formFactor.includes('M.2')).length;
    const sataCount = build.storage.filter(s =>
      s.storageType === 'SATA SSD' || s.storageType === 'HDD'
    ).length;

    if (m2Count > build.motherboard.m2Slots) {
      issues.push({
        id: 'storage-m2-slots',
        severity: 'error',
        category: 'storage',
        message: `Too many M.2 drives (${m2Count}) for motherboard (${build.motherboard.m2Slots} slots)`,
        affectedComponents: [build.motherboard.id, ...build.storage.map(s => s.id)],
        suggestion: `Remove some M.2 drives or choose a motherboard with more M.2 slots`,
      });
    }

    if (sataCount > build.motherboard.sataSlots) {
      issues.push({
        id: 'storage-sata-slots',
        severity: 'error',
        category: 'storage',
        message: `Too many SATA drives (${sataCount}) for motherboard (${build.motherboard.sataSlots} ports)`,
        affectedComponents: [build.motherboard.id],
        suggestion: `Remove some SATA drives`,
      });
    }
  }
  return issues;
};

// Rule: VRM adequacy for CPU
const checkVrmAdequacy: Rule = (build) => {
  const issues: CompatibilityIssue[] = [];
  if (build.cpu && build.motherboard) {
    if (build.motherboard.vrm.maxWattage < build.cpu.tdp * 1.1) {
      issues.push({
        id: 'vrm-adequacy',
        severity: 'warning',
        category: 'power',
        message: `Motherboard VRM (${build.motherboard.vrm.maxWattage}W) may struggle with CPU (${build.cpu.tdp}W TDP)`,
        affectedComponents: [build.motherboard.id, build.cpu.id],
        suggestion: `Consider a motherboard with better VRM for sustained loads`,
      });
    }
  }
  return issues;
};

// Rule: 12VHPWR connector for new GPUs
const checkGpuPowerConnector: Rule = (build) => {
  const issues: CompatibilityIssue[] = [];
  if (build.gpu && build.psu) {
    const needs12VHPWR = build.gpu.powerConnectors.includes('12VHPWR');
    const has12VHPWR = build.psu.connectors.pcie12vhpwr > 0;

    if (needs12VHPWR && !has12VHPWR) {
      issues.push({
        id: 'gpu-12vhpwr',
        severity: 'warning',
        category: 'power',
        message: `GPU requires 12VHPWR connector but PSU doesn't have one native`,
        affectedComponents: [build.gpu.id, build.psu.id],
        suggestion: `Use an adapter (included with GPU) or upgrade to a PSU with native 12VHPWR`,
      });
    }

    // Check 8-pin connector count
    const needed8pin = build.gpu.powerConnectors.filter(c => c === '8-pin').length;
    if (needed8pin > build.psu.connectors.pcie8pin) {
      issues.push({
        id: 'gpu-8pin',
        severity: 'error',
        category: 'power',
        message: `GPU requires ${needed8pin}x 8-pin connectors but PSU only has ${build.psu.connectors.pcie8pin}`,
        affectedComponents: [build.gpu.id, build.psu.id],
        suggestion: `Choose a PSU with more PCIe power connectors`,
      });
    }
  }
  return issues;
};

// Calculate total TDP
function calculateTotalTDP(build: BuildComponents): number {
  let total = 0;
  if (build.cpu) total += build.cpu.tdp;
  if (build.gpu) total += build.gpu.tdp;
  // Add base system power (motherboard, fans, storage, etc.)
  total += 100;
  // Add RAM power (roughly 5W per stick)
  if (build.ram) {
    total += build.ram.reduce((sum, r) => sum + r.sticks * 5, 0);
  }
  return total;
}

// All rules
const rules: Rule[] = [
  checkCpuMotherboardSocket,
  checkRamMotherboardType,
  checkRamSlotCount,
  checkRamCapacity,
  checkGpuClearance,
  checkCoolerClearance,
  checkAioRadiatorSupport,
  checkCoolerSocket,
  checkCoolerTdp,
  checkRamCoolerClearance,
  checkMotherboardCase,
  checkStorageSlots,
  checkVrmAdequacy,
  checkGpuPowerConnector,
];

export function checkCompatibility(build: BuildComponents): CompatibilityResult {
  const allIssues: CompatibilityIssue[] = [];
  const checkedRules: string[] = [];

  for (const rule of rules) {
    const issues = rule(build);
    allIssues.push(...issues);
    checkedRules.push(rule.name);
  }

  // Calculate power budget
  const totalTDP = calculateTotalTDP(build);
  const psuWattage = build.psu?.wattage || 0;
  const headroom = psuWattage > 0 ? ((psuWattage - totalTDP) / psuWattage) * 100 : 0;

  // Check PSU wattage
  if (build.psu && headroom < 20) {
    if (headroom < 0) {
      allIssues.push({
        id: 'psu-wattage-insufficient',
        severity: 'error',
        category: 'power',
        message: `PSU wattage (${psuWattage}W) is insufficient for system TDP (${totalTDP}W)`,
        affectedComponents: [build.psu.id],
        suggestion: `Choose a PSU with at least ${Math.ceil(totalTDP * 1.2)}W`,
      });
    } else {
      allIssues.push({
        id: 'psu-wattage-low',
        severity: 'warning',
        category: 'power',
        message: `PSU headroom (${Math.round(headroom)}%) is below recommended 20%`,
        affectedComponents: [build.psu.id],
        suggestion: `Consider a higher wattage PSU for better efficiency and future upgrades`,
      });
    }
  }

  const hasErrors = allIssues.some(i => i.severity === 'error');
  const hasWarnings = allIssues.some(i => i.severity === 'warning');

  return {
    isCompatible: !hasErrors,
    hasWarnings,
    issues: allIssues,
    powerBudget: {
      totalTDP,
      psuWattage,
      headroom: Math.max(0, headroom),
      isAdequate: headroom >= 20,
    },
    checkedRules,
  };
}

export function getComponentIssues(componentId: string, result: CompatibilityResult): CompatibilityIssue[] {
  return result.issues.filter(issue => issue.affectedComponents.includes(componentId));
}

import cpus from './cpus.json';
import gpus from './gpus.json';
import motherboards from './motherboards.json';
import ram from './ram.json';
import storage from './storage.json';
import psus from './psus.json';
import cases from './cases.json';
import cooling from './cooling.json';

import type { Component, CPU, GPU, Motherboard, RAM, Storage, PSU, Case, Cooling } from '@/server/schemas';

export const allCPUs = cpus as CPU[];
export const allGPUs = gpus as GPU[];
export const allMotherboards = motherboards as Motherboard[];
export const allRAM = ram as RAM[];
export const allStorage = storage as Storage[];
export const allPSUs = psus as PSU[];
export const allCases = cases as Case[];
export const allCooling = cooling as Cooling[];

export const allComponents: Component[] = [
  ...allCPUs,
  ...allGPUs,
  ...allMotherboards,
  ...allRAM,
  ...allStorage,
  ...allPSUs,
  ...allCases,
  ...allCooling,
];

export function getComponentById(id: string): Component | undefined {
  return allComponents.find(c => c.id === id);
}

export function getComponentsByType<T extends Component>(type: T['type']): T[] {
  return allComponents.filter(c => c.type === type) as T[];
}

export const componentTypes = [
  { type: 'cpu', label: 'CPU', icon: 'Cpu' },
  { type: 'motherboard', label: 'Motherboard', icon: 'CircuitBoard' },
  { type: 'gpu', label: 'Graphics Card', icon: 'Monitor' },
  { type: 'ram', label: 'Memory', icon: 'MemoryStick' },
  { type: 'storage', label: 'Storage', icon: 'HardDrive' },
  { type: 'psu', label: 'Power Supply', icon: 'Zap' },
  { type: 'cooling', label: 'CPU Cooler', icon: 'Fan' },
  { type: 'case', label: 'Case', icon: 'Box' },
] as const;

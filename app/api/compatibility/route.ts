import { NextRequest, NextResponse } from 'next/server';
import { z } from 'zod';
import { checkCompatibility, type BuildComponents } from '@/server/engines/compatibility';
import { getComponentById } from '@/data/components';
import type { CPU, GPU, Motherboard, RAM, Storage, PSU, Case, Cooling } from '@/server/schemas';

// Input validation schema
const CompatibilityRequestSchema = z.object({
  componentIds: z.object({
    cpu: z.string().optional(),
    gpu: z.string().optional(),
    motherboard: z.string().optional(),
    ram: z.array(z.string()).optional(),
    storage: z.array(z.string()).optional(),
    psu: z.string().optional(),
    case: z.string().optional(),
    cooling: z.string().optional(),
  }),
});

export async function POST(request: NextRequest) {
  let body: unknown;
  try {
    body = await request.json();
  } catch {
    return NextResponse.json(
      { error: 'Invalid JSON body' },
      { status: 400 }
    );
  }

  const parsed = CompatibilityRequestSchema.safeParse(body);
  if (!parsed.success) {
    return NextResponse.json(
      { error: 'Invalid request', details: parsed.error.flatten() },
      { status: 400 }
    );
  }

  const { componentIds } = parsed.data;

  // Build the components object from IDs
  const build: BuildComponents = {};

  if (componentIds.cpu) {
    build.cpu = getComponentById(componentIds.cpu) as CPU;
  }
  if (componentIds.gpu) {
    build.gpu = getComponentById(componentIds.gpu) as GPU;
  }
  if (componentIds.motherboard) {
    build.motherboard = getComponentById(componentIds.motherboard) as Motherboard;
  }
  if (componentIds.ram && componentIds.ram.length > 0) {
    build.ram = componentIds.ram
      .map(id => getComponentById(id) as RAM)
      .filter(Boolean);
  }
  if (componentIds.storage && componentIds.storage.length > 0) {
    build.storage = componentIds.storage
      .map(id => getComponentById(id) as Storage)
      .filter(Boolean);
  }
  if (componentIds.psu) {
    build.psu = getComponentById(componentIds.psu) as PSU;
  }
  if (componentIds.case) {
    build.case = getComponentById(componentIds.case) as Case;
  }
  if (componentIds.cooling) {
    build.cooling = getComponentById(componentIds.cooling) as Cooling;
  }

  const result = checkCompatibility(build);

  return NextResponse.json(result);
}

import { NextRequest, NextResponse } from 'next/server';
import { estimatePerformance } from '@/server/engines/performance';
import { getComponentById } from '@/data/components';
import type { CPU, GPU, RAM, Storage } from '@/server/schemas';

export async function POST(request: NextRequest) {
  const body = await request.json();
  const { componentIds } = body as {
    componentIds: {
      cpu?: string;
      gpu?: string;
      ram?: string[];
      storage?: string[];
    };
  };

  // Build the components object from IDs
  const build: {
    cpu?: CPU;
    gpu?: GPU;
    ram?: RAM[];
    storage?: Storage[];
  } = {};

  if (componentIds.cpu) {
    build.cpu = getComponentById(componentIds.cpu) as CPU;
  }
  if (componentIds.gpu) {
    build.gpu = getComponentById(componentIds.gpu) as GPU;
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

  const result = estimatePerformance(build);

  if (!result) {
    return NextResponse.json(
      { error: 'CPU and GPU are required for performance estimation' },
      { status: 400 }
    );
  }

  return NextResponse.json(result);
}

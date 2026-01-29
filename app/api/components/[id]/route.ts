import { NextRequest, NextResponse } from 'next/server';
import { getComponentById } from '@/data/components';

export async function GET(
  request: NextRequest,
  { params }: { params: Promise<{ id: string }> }
) {
  const { id } = await params;
  const component = getComponentById(id);

  if (!component) {
    return NextResponse.json(
      { error: 'Component not found' },
      { status: 404 }
    );
  }

  return NextResponse.json(component);
}

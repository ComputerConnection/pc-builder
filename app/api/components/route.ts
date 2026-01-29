import { NextRequest, NextResponse } from 'next/server';
import { allComponents, getComponentsByType } from '@/data/components';
import type { ComponentType } from '@/server/schemas';

export async function GET(request: NextRequest) {
  const searchParams = request.nextUrl.searchParams;
  const type = searchParams.get('type') as ComponentType | null;
  const brand = searchParams.get('brand');
  const minPrice = searchParams.get('minPrice');
  const maxPrice = searchParams.get('maxPrice');
  const search = searchParams.get('search');

  let components = type ? getComponentsByType(type) : allComponents;

  // Filter by brand
  if (brand) {
    components = components.filter(c => c.brand.toLowerCase() === brand.toLowerCase());
  }

  // Filter by price range
  if (minPrice) {
    const min = parseFloat(minPrice);
    components = components.filter(c => c.price >= min);
  }
  if (maxPrice) {
    const max = parseFloat(maxPrice);
    components = components.filter(c => c.price <= max);
  }

  // Search by name
  if (search) {
    const searchLower = search.toLowerCase();
    components = components.filter(c =>
      c.name.toLowerCase().includes(searchLower) ||
      c.brand.toLowerCase().includes(searchLower) ||
      c.model.toLowerCase().includes(searchLower)
    );
  }

  return NextResponse.json({
    components,
    total: components.length,
  });
}

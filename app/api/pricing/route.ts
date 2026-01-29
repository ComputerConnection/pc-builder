import { NextRequest, NextResponse } from 'next/server';
import { z } from 'zod';
import { getComponentById } from '@/data/components';
import type { ComponentPricing, BuildPricing, RetailerPrice } from '@/server/schemas';

// Input validation schemas
const PricingPostRequestSchema = z.object({
  componentIds: z.array(z.string()).min(1, 'At least one component ID required'),
});

// Simulated retailer data (in production, this would fetch from real APIs)
const retailers = ['Amazon', 'Newegg', 'Best Buy', 'B&H Photo', 'Micro Center'];

function generateRetailerPrices(basePrice: number, componentId: string): RetailerPrice[] {
  // Simulate price variations across retailers
  return retailers.map(retailer => {
    const variance = (Math.random() - 0.5) * 0.1 * basePrice; // ±5% variance
    const price = Math.round((basePrice + variance) * 100) / 100;
    return {
      retailer,
      price: Math.max(price, basePrice * 0.9), // Min 10% below base
      inStock: Math.random() > 0.2, // 80% in stock
      url: `https://example.com/${retailer.toLowerCase().replace(' ', '-')}/${componentId}`,
      lastUpdated: new Date().toISOString(),
    };
  });
}

function getComponentPricing(componentId: string): ComponentPricing | null {
  const component = getComponentById(componentId);
  if (!component) return null;

  const retailers = generateRetailerPrices(component.price, componentId);
  const inStockPrices = retailers.filter(r => r.inStock).map(r => r.price);
  const lowestPrice = inStockPrices.length > 0 ? Math.min(...inStockPrices) : component.price;

  return {
    componentId,
    basePrice: component.price,
    retailers,
    lowestPrice,
  };
}

export async function GET(request: NextRequest) {
  const searchParams = request.nextUrl.searchParams;
  const componentIds = searchParams.get('ids')?.split(',') || [];

  if (componentIds.length === 0) {
    return NextResponse.json(
      { error: 'No component IDs provided' },
      { status: 400 }
    );
  }

  const componentPrices: ComponentPricing[] = [];
  let subtotal = 0;
  let lowestTotal = 0;

  for (const id of componentIds) {
    const pricing = getComponentPricing(id);
    if (pricing) {
      componentPrices.push(pricing);
      subtotal += pricing.basePrice;
      lowestTotal += pricing.lowestPrice;
    }
  }

  const buildPricing: BuildPricing = {
    subtotal,
    lowestTotal,
    savings: subtotal - lowestTotal,
    componentPrices,
  };

  return NextResponse.json(buildPricing);
}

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

  const parsed = PricingPostRequestSchema.safeParse(body);
  if (!parsed.success) {
    return NextResponse.json(
      { error: 'Invalid request', details: parsed.error.flatten() },
      { status: 400 }
    );
  }

  const { componentIds } = parsed.data;

  const componentPrices: ComponentPricing[] = [];
  let subtotal = 0;
  let lowestTotal = 0;

  for (const id of componentIds) {
    const pricing = getComponentPricing(id);
    if (pricing) {
      componentPrices.push(pricing);
      subtotal += pricing.basePrice;
      lowestTotal += pricing.lowestPrice;
    }
  }

  const buildPricing: BuildPricing = {
    subtotal,
    lowestTotal,
    savings: subtotal - lowestTotal,
    componentPrices,
  };

  return NextResponse.json(buildPricing);
}

// Isometric projection utilities
// Using a 2:1 isometric projection (common in games)

export interface Point2D {
  x: number;
  y: number;
}

export interface Point3D {
  x: number;
  y: number;
  z: number;
}

// Isometric angle (approximately 26.57 degrees)
const ISO_ANGLE = Math.atan(0.5);
const COS_ISO = Math.cos(ISO_ANGLE);
const SIN_ISO = Math.sin(ISO_ANGLE);

// Convert 3D coordinates to 2D isometric screen coordinates
export function toIsometric(point3D: Point3D): Point2D {
  return {
    x: (point3D.x - point3D.y) * COS_ISO,
    y: (point3D.x + point3D.y) * SIN_ISO - point3D.z,
  };
}

// Convert 2D screen coordinates back to 3D (assuming z = 0)
export function fromIsometric(point2D: Point2D, z: number = 0): Point3D {
  const adjustedY = point2D.y + z;
  return {
    x: (point2D.x / COS_ISO + adjustedY / SIN_ISO) / 2,
    y: (adjustedY / SIN_ISO - point2D.x / COS_ISO) / 2,
    z,
  };
}

// Slot positions for PC components in isometric space
// These are relative positions within the case visualization
export interface SlotPosition {
  id: string;
  type: string;
  position: Point3D;
  size: { width: number; height: number; depth: number };
  label: string;
}

// PC Case slot layout (positions in isometric grid units)
export const caseSlots: SlotPosition[] = [
  {
    id: 'cpu-slot',
    type: 'cpu',
    position: { x: 100, y: 80, z: 60 },
    size: { width: 50, height: 50, depth: 20 },
    label: 'CPU',
  },
  {
    id: 'motherboard-slot',
    type: 'motherboard',
    position: { x: 100, y: 100, z: 40 },
    size: { width: 170, height: 170, depth: 10 },
    label: 'Motherboard',
  },
  {
    id: 'gpu-slot',
    type: 'gpu',
    position: { x: 80, y: 140, z: 50 },
    size: { width: 200, height: 40, depth: 50 },
    label: 'Graphics Card',
  },
  {
    id: 'ram-slot-1',
    type: 'ram',
    position: { x: 160, y: 70, z: 65 },
    size: { width: 8, height: 70, depth: 40 },
    label: 'RAM 1',
  },
  {
    id: 'ram-slot-2',
    type: 'ram',
    position: { x: 175, y: 70, z: 65 },
    size: { width: 8, height: 70, depth: 40 },
    label: 'RAM 2',
  },
  {
    id: 'storage-slot-1',
    type: 'storage',
    position: { x: 40, y: 50, z: 30 },
    size: { width: 70, height: 20, depth: 10 },
    label: 'Storage 1',
  },
  {
    id: 'storage-slot-2',
    type: 'storage',
    position: { x: 40, y: 75, z: 30 },
    size: { width: 70, height: 20, depth: 10 },
    label: 'Storage 2',
  },
  {
    id: 'psu-slot',
    type: 'psu',
    position: { x: 60, y: 200, z: 20 },
    size: { width: 140, height: 86, depth: 150 },
    label: 'Power Supply',
  },
  {
    id: 'cooling-slot',
    type: 'cooling',
    position: { x: 100, y: 60, z: 100 },
    size: { width: 60, height: 60, depth: 60 },
    label: 'CPU Cooler',
  },
];

// Get slot by type
export function getSlotByType(type: string): SlotPosition | undefined {
  return caseSlots.find((slot) => slot.type === type);
}

// Get all slots of a type (for multi-slot components like RAM)
export function getSlotsByType(type: string): SlotPosition[] {
  return caseSlots.filter((slot) => slot.type === type);
}

// Calculate screen position for a slot
export function getSlotScreenPosition(slot: SlotPosition, offset: Point2D = { x: 0, y: 0 }): Point2D {
  const isoPos = toIsometric(slot.position);
  return {
    x: isoPos.x + offset.x,
    y: isoPos.y + offset.y,
  };
}

// Check if a point is within a slot's bounds (in screen space)
export function isPointInSlot(point: Point2D, slot: SlotPosition, offset: Point2D = { x: 0, y: 0 }): boolean {
  const slotPos = getSlotScreenPosition(slot, offset);
  const slotSize = toIsometric({
    x: slot.size.width,
    y: slot.size.height,
    z: 0,
  });

  // Simplified rectangular hit test
  const tolerance = 30;
  return (
    point.x >= slotPos.x - tolerance &&
    point.x <= slotPos.x + Math.abs(slotSize.x) + tolerance &&
    point.y >= slotPos.y - Math.abs(slotSize.y) - tolerance &&
    point.y <= slotPos.y + tolerance
  );
}

// Generate isometric grid lines for visual reference
export function generateGridLines(
  width: number,
  height: number,
  gridSize: number = 20
): { start: Point2D; end: Point2D }[] {
  const lines: { start: Point2D; end: Point2D }[] = [];
  const numLines = Math.ceil(Math.max(width, height) / gridSize);

  // Lines going one direction
  for (let i = 0; i <= numLines; i++) {
    const start3D: Point3D = { x: i * gridSize, y: 0, z: 0 };
    const end3D: Point3D = { x: i * gridSize, y: numLines * gridSize, z: 0 };
    lines.push({
      start: toIsometric(start3D),
      end: toIsometric(end3D),
    });
  }

  // Lines going the other direction
  for (let i = 0; i <= numLines; i++) {
    const start3D: Point3D = { x: 0, y: i * gridSize, z: 0 };
    const end3D: Point3D = { x: numLines * gridSize, y: i * gridSize, z: 0 };
    lines.push({
      start: toIsometric(start3D),
      end: toIsometric(end3D),
    });
  }

  return lines;
}

// Calculate drop shadow offset in isometric view
export function getIsometricShadowOffset(elevation: number): Point2D {
  return {
    x: elevation * 0.3,
    y: elevation * 0.5,
  };
}

// Scale factor for components based on distance (subtle depth effect)
export function getDepthScale(z: number, maxZ: number = 200): number {
  const minScale = 0.9;
  const maxScale = 1.0;
  return minScale + (z / maxZ) * (maxScale - minScale);
}

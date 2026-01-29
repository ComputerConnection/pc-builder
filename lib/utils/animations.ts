import { type Transition, type Variants } from 'framer-motion';

// Spring configurations
export const springs = {
  bouncy: { type: 'spring', stiffness: 400, damping: 25, mass: 1 } as const,
  superBouncy: { type: 'spring', stiffness: 500, damping: 15, mass: 0.8 } as const,
  gentle: { type: 'spring', stiffness: 200, damping: 20, mass: 1 } as const,
  snappy: { type: 'spring', stiffness: 600, damping: 30, mass: 0.5 } as const,
  wobbly: { type: 'spring', stiffness: 300, damping: 10, mass: 1 } as const,
} satisfies Record<string, Transition>;

// Easing functions
export const easings = {
  easeOutExpo: [0.16, 1, 0.3, 1],
  easeInOutExpo: [0.87, 0, 0.13, 1],
  easeOutBack: [0.34, 1.56, 0.64, 1],
  easeInOutBack: [0.68, -0.6, 0.32, 1.6],
} as const;

// Component card variants
export const cardVariants: Variants = {
  initial: {
    scale: 1,
    y: 0,
    boxShadow: '0 4px 6px -1px rgba(0, 0, 0, 0.1)',
  },
  hover: {
    scale: 1.02,
    y: -4,
    boxShadow: '0 20px 25px -5px rgba(0, 0, 0, 0.1), 0 10px 10px -5px rgba(0, 0, 0, 0.04)',
    transition: springs.gentle,
  },
  dragging: {
    scale: 1.1,
    boxShadow: '0 25px 50px -12px rgba(0, 0, 0, 0.25)',
    zIndex: 100,
    transition: springs.bouncy,
  },
  exit: {
    scale: 0.8,
    opacity: 0,
    transition: { duration: 0.2 },
  },
};

// Slot variants
export const slotVariants: Variants = {
  idle: {
    scale: 1,
    borderColor: 'rgba(100, 116, 139, 0.3)',
  },
  highlighted: {
    scale: 1.02,
    borderColor: 'rgba(59, 130, 246, 0.8)',
    boxShadow: '0 0 20px rgba(59, 130, 246, 0.3)',
    transition: springs.gentle,
  },
  invalid: {
    scale: 1,
    borderColor: 'rgba(239, 68, 68, 0.8)',
    boxShadow: '0 0 20px rgba(239, 68, 68, 0.3)',
    transition: springs.gentle,
  },
  filled: {
    scale: 1,
    borderColor: 'rgba(34, 197, 94, 0.6)',
  },
};

// Snap animation for dropping component
export const snapVariants: Variants = {
  initial: {
    scale: 0.8,
    opacity: 0,
  },
  animate: {
    scale: [0.8, 1.15, 0.95, 1],
    opacity: 1,
    transition: {
      scale: {
        times: [0, 0.4, 0.7, 1],
        duration: 0.4,
        ...springs.bouncy,
      },
      opacity: { duration: 0.1 },
    },
  },
};

// Error shake animation
export const shakeVariants: Variants = {
  initial: { x: 0 },
  shake: {
    x: [-8, 8, -5, 5, -3, 3, 0],
    transition: {
      duration: 0.5,
      ...springs.wobbly,
    },
  },
};

// Success pulse animation
export const pulseVariants: Variants = {
  initial: { scale: 1 },
  pulse: {
    scale: [1, 1.15, 0.95, 1],
    transition: {
      duration: 0.3,
      times: [0, 0.3, 0.6, 1],
    },
  },
};

// Price counter animation
export const priceCounterConfig = {
  duration: 0.6,
  ease: easings.easeOutExpo,
};

// Performance meter animation
export const meterVariants: Variants = {
  initial: { scaleX: 0 },
  animate: (value: number) => ({
    scaleX: value / 100,
    transition: {
      duration: 0.8,
      ease: easings.easeOutExpo,
    },
  }),
};

// Slide in variants for panels
export const slideInVariants: Variants = {
  hidden: { x: -20, opacity: 0 },
  visible: {
    x: 0,
    opacity: 1,
    transition: springs.gentle,
  },
  exit: {
    x: 20,
    opacity: 0,
    transition: { duration: 0.2 },
  },
};

// Fade in scale variants
export const fadeInScaleVariants: Variants = {
  hidden: { scale: 0.9, opacity: 0 },
  visible: {
    scale: 1,
    opacity: 1,
    transition: springs.gentle,
  },
  exit: {
    scale: 0.9,
    opacity: 0,
    transition: { duration: 0.15 },
  },
};

// Stagger children animation
export const staggerContainerVariants: Variants = {
  hidden: { opacity: 0 },
  visible: {
    opacity: 1,
    transition: {
      staggerChildren: 0.05,
      delayChildren: 0.1,
    },
  },
};

export const staggerItemVariants: Variants = {
  hidden: { y: 20, opacity: 0 },
  visible: {
    y: 0,
    opacity: 1,
    transition: springs.gentle,
  },
};

// Confetti particle config
export const confettiConfig = {
  install: {
    particleCount: 30,
    colors: ['#06B6D4', '#22C55E', '#A855F7', '#3B82F6', '#F59E0B'],
    spread: 60,
    startVelocity: 30,
    gravity: 0.8,
  },
  buildComplete: {
    particleCount: 100,
    colors: ['#06B6D4', '#22C55E', '#A855F7', '#3B82F6', '#F59E0B', '#EC4899'],
    spread: 180,
    startVelocity: 45,
    gravity: 0.6,
  },
  error: {
    particleCount: 5,
    colors: ['#EF4444'],
    shapes: ['text'],
    textContent: '×',
    spread: 30,
    startVelocity: 10,
    gravity: -0.1,
  },
};

// Glow effect config
export const glowColors = {
  cpu: 'rgba(59, 130, 246, 0.5)', // Blue
  gpu: 'rgba(34, 197, 94, 0.5)', // Green
  motherboard: 'rgba(168, 85, 247, 0.5)', // Purple
  ram: 'rgba(249, 115, 22, 0.5)', // Orange
  storage: 'rgba(236, 72, 153, 0.5)', // Pink
  psu: 'rgba(245, 158, 11, 0.5)', // Amber
  case: 'rgba(107, 114, 128, 0.5)', // Gray
  cooling: 'rgba(6, 182, 212, 0.5)', // Cyan
};

// Type-safe color getter
export function getGlowColor(type: string): string {
  return glowColors[type as keyof typeof glowColors] || glowColors.case;
}

'use client';

import { useEffect, useState, useCallback, useRef } from 'react';
import Particles, { initParticlesEngine } from '@tsparticles/react';
import { loadSlim } from '@tsparticles/slim';
import type { Container, ISourceOptions } from '@tsparticles/engine';
import { useCanvasStore } from '@/lib/stores/canvasStore';

const successConfig: ISourceOptions = {
  fullScreen: { enable: false },
  fpsLimit: 60,
  particles: {
    number: { value: 0 },
    color: { value: ['#06B6D4', '#22C55E', '#A855F7', '#3B82F6', '#F59E0B'] },
    shape: { type: 'circle' },
    opacity: {
      value: { min: 0.5, max: 1 },
      animation: { enable: true, speed: 1, startValue: 'max', destroy: 'min' },
    },
    size: { value: { min: 4, max: 8 } },
    move: {
      enable: true,
      speed: { min: 5, max: 15 },
      direction: 'top',
      outModes: { default: 'destroy' },
      gravity: { enable: true, acceleration: 5 },
    },
    wobble: { enable: true, distance: 10, speed: 10 },
  },
  emitters: [],
};

const celebrationConfig: ISourceOptions = {
  fullScreen: { enable: false },
  fpsLimit: 60,
  particles: {
    number: { value: 0 },
    color: { value: ['#06B6D4', '#22C55E', '#A855F7', '#3B82F6', '#F59E0B', '#EC4899'] },
    shape: { type: ['circle', 'square'] },
    opacity: {
      value: 1,
      animation: { enable: true, speed: 0.5, startValue: 'max', destroy: 'min' },
    },
    size: { value: { min: 5, max: 12 } },
    move: {
      enable: true,
      speed: { min: 10, max: 30 },
      direction: 'none',
      outModes: { default: 'destroy' },
      gravity: { enable: true, acceleration: 3 },
    },
    rotate: {
      value: { min: 0, max: 360 },
      animation: { enable: true, speed: 30 },
    },
  },
  emitters: [],
};

export function ParticleSystem() {
  const [init, setInit] = useState(false);
  const [container, setContainer] = useState<Container | null>(null);
  const showCelebration = useCanvasStore((state) => state.showCelebration);
  const lastInstalledSlot = useCanvasStore((state) => state.lastInstalledSlot);

  useEffect(() => {
    initParticlesEngine(async (engine) => {
      await loadSlim(engine);
    }).then(() => {
      setInit(true);
    });
  }, []);

  const particlesLoaded = useCallback(async (containerInstance?: Container) => {
    if (containerInstance) {
      setContainer(containerInstance);
    }
  }, []);

  // Trigger success particles on component install - use single interval instead of 30 setTimeouts
  useEffect(() => {
    if (lastInstalledSlot && container) {
      // Emit initial particle from center
      container.particles.addParticle({
        x: container.canvas.size.width / 2,
        y: container.canvas.size.height / 2,
      });

      // Burst effect with single interval
      let count = 0;
      const maxParticles = 30;
      const interval = setInterval(() => {
        if (count >= maxParticles) {
          clearInterval(interval);
          return;
        }
        container.particles.addParticle({
          x: container.canvas.size.width / 2 + (Math.random() - 0.5) * 100,
          y: container.canvas.size.height / 2 + (Math.random() - 0.5) * 50,
        });
        count++;
      }, 10);

      return () => clearInterval(interval);
    }
  }, [lastInstalledSlot, container]);

  // Trigger celebration on build complete - use single interval instead of 100 setTimeouts
  useEffect(() => {
    if (showCelebration && container) {
      let count = 0;
      const maxParticles = 100;
      const interval = setInterval(() => {
        if (count >= maxParticles) {
          clearInterval(interval);
          return;
        }
        container.particles.addParticle({
          x: Math.random() * container.canvas.size.width,
          y: -20,
        });
        count++;
      }, 20);

      return () => clearInterval(interval);
    }
  }, [showCelebration, container]);

  if (!init) {
    return null;
  }

  return (
    <Particles
      id="pc-builder-particles"
      className="absolute inset-0 pointer-events-none z-50"
      particlesLoaded={particlesLoaded}
      options={showCelebration ? celebrationConfig : successConfig}
    />
  );
}

// Particle type for ConfettiBurst
interface Particle {
  id: number;
  x: number;
  y: number;
  vx: number;
  vy: number;
  color: string;
  size: number;
  rotation: number;
}

// Optimized confetti burst using requestAnimationFrame and refs
export function ConfettiBurst({
  x,
  y,
  active,
  count = 30,
}: {
  x: number;
  y: number;
  active: boolean;
  count?: number;
}) {
  const particlesRef = useRef<Particle[]>([]);
  const animationRef = useRef<number | null>(null);
  const [, forceRender] = useState(0);

  useEffect(() => {
    if (active) {
      const colors = ['#06B6D4', '#22C55E', '#A855F7', '#3B82F6', '#F59E0B'];
      particlesRef.current = Array.from({ length: count }, (_, i) => ({
        id: i,
        x,
        y,
        vx: (Math.random() - 0.5) * 10,
        vy: -Math.random() * 15 - 5,
        color: colors[Math.floor(Math.random() * colors.length)],
        size: Math.random() * 6 + 4,
        rotation: Math.random() * 360,
      }));
      forceRender((n) => n + 1);

      // Clear particles after animation
      const timeout = setTimeout(() => {
        particlesRef.current = [];
        forceRender((n) => n + 1);
      }, 2000);

      return () => {
        clearTimeout(timeout);
        if (animationRef.current) {
          cancelAnimationFrame(animationRef.current);
        }
      };
    }
  }, [active, x, y, count]);

  useEffect(() => {
    if (particlesRef.current.length === 0) return;

    let lastTime = performance.now();
    const targetFPS = 60;
    const frameInterval = 1000 / targetFPS;

    const animate = (currentTime: number) => {
      const deltaTime = currentTime - lastTime;

      if (deltaTime >= frameInterval) {
        lastTime = currentTime - (deltaTime % frameInterval);

        // Update particles in place (no new array allocation)
        let hasVisibleParticles = false;
        for (const p of particlesRef.current) {
          p.x += p.vx;
          p.y += p.vy;
          p.vy += 0.5; // gravity
          p.rotation += 5;
          if (p.y < window.innerHeight + 100) {
            hasVisibleParticles = true;
          }
        }

        // Only filter if needed
        if (!hasVisibleParticles) {
          particlesRef.current = [];
        }

        forceRender((n) => n + 1);
      }

      if (particlesRef.current.length > 0) {
        animationRef.current = requestAnimationFrame(animate);
      }
    };

    animationRef.current = requestAnimationFrame(animate);

    return () => {
      if (animationRef.current) {
        cancelAnimationFrame(animationRef.current);
      }
    };
  }, [particlesRef.current.length > 0]); // Only re-run when particles exist/don't exist

  const particles = particlesRef.current;

  if (particles.length === 0) {
    return null;
  }

  return (
    <div className="fixed inset-0 pointer-events-none z-50">
      {particles.map((p) => (
        <div
          key={p.id}
          className="absolute rounded-sm"
          style={{
            left: p.x,
            top: p.y,
            width: p.size,
            height: p.size,
            backgroundColor: p.color,
            transform: `rotate(${p.rotation}deg)`,
            opacity: Math.max(0, 1 - p.y / window.innerHeight),
          }}
        />
      ))}
    </div>
  );
}

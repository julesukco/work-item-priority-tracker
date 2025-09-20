import React, { useEffect, useState } from 'react';

interface FireworksProps {
  show: boolean;
  onComplete: () => void;
}

interface Particle {
  id: number;
  x: number;
  y: number;
  vx: number;
  vy: number;
  color: string;
  life: number;
  maxLife: number;
}

export function Fireworks({ show, onComplete }: FireworksProps) {
  const [particles, setParticles] = useState<Particle[]>([]);

  useEffect(() => {
    if (!show) return;

    const colors = [
      '#ff0080', '#00ff80', '#8000ff', '#ff8000', '#0080ff', '#ff0040',
      '#40ff00', '#ff4000', '#0040ff', '#ff00c0', '#c0ff00', '#00c0ff',
      '#ff6b6b', '#4ecdc4', '#45b7d1', '#96ceb4', '#feca57', '#ff9ff3',
      '#54a0ff', '#fd79a8', '#fdcb6e', '#6c5ce7', '#a29bfe', '#74b9ff',
      '#00b894', '#00cec9', '#e17055', '#d63031', '#74b9ff', '#0984e3'
    ];

    let allParticles: Particle[] = [];

    // Create 12 dramatic bursts
    for (let burst = 0; burst < 12; burst++) {
      const centerX = Math.random() * window.innerWidth;
      const centerY = Math.random() * (window.innerHeight * 0.6) + 100;

      // Create 60 particles per burst for good performance
      for (let i = 0; i < 60; i++) {
        const angle = (Math.PI * 2 * i) / 60;
        const velocity = Math.random() * 20 + 10;
        
        allParticles.push({
          id: burst * 60 + i,
          x: centerX,
          y: centerY,
          vx: Math.cos(angle) * velocity,
          vy: Math.sin(angle) * velocity,
          color: colors[Math.floor(Math.random() * colors.length)],
          life: 180,
          maxLife: 180
        });
      }
    }

    setParticles(allParticles);

    const interval = setInterval(() => {
      setParticles(prev => {
        const updated = prev.map(particle => ({
          ...particle,
          x: particle.x + particle.vx,
          y: particle.y + particle.vy,
          vx: particle.vx * 0.999, // air resistance
          life: particle.life - 1
        })).filter(particle => particle.life > 0);

        if (updated.length === 0) {
          clearInterval(interval);
          onComplete();
        }

        return updated;
      });
    }, 16); // ~60fps

    return () => clearInterval(interval);
  }, [show, onComplete]);

  if (!show || particles.length === 0) return null;

  return (
    <div className="fixed inset-0 pointer-events-none z-50">
      {particles.map(particle => {
        const opacity = particle.life / particle.maxLife;
        return (
          <div
            key={particle.id}
            className="absolute w-4 h-4"
            style={{
              left: particle.x,
              top: particle.y,
              background: `radial-gradient(circle, ${particle.color} 0%, transparent 70%)`,
              opacity,
              boxShadow: `0 0 8px ${particle.color}, 0 0 16px ${particle.color}40`,
              transform: 'translate(-50%, -50%)',
              clipPath: 'polygon(50% 0%, 61% 35%, 98% 35%, 68% 57%, 79% 91%, 50% 70%, 21% 91%, 32% 57%, 2% 35%, 39% 35%)'
            }}
          />
        );
      })}
    </div>
  );
}
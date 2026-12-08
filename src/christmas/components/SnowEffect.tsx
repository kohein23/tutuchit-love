import React, { useEffect, useRef } from 'react';

interface SnowEffectProps {
  enabled?: boolean;
}

export const SnowEffect: React.FC<SnowEffectProps> = ({ enabled = true }) => {
  const canvasRef = useRef<HTMLCanvasElement | null>(null);

  useEffect(() => {
    if (!enabled) return;
    const canvas = canvasRef.current;
    if (!canvas) return;
    const ctx = canvas.getContext('2d');
    if (!ctx) return;

    let animId: number;
    let width = (canvas.width = window.innerWidth);
    let height = (canvas.height = window.innerHeight);

    const handleResize = () => {
      if (!canvas) return;
      width = canvas.width = window.innerWidth;
      height = canvas.height = window.innerHeight;
    };
    window.addEventListener('resize', handleResize);

    const isMobile = width < 768;
    const flakeCount = isMobile ? 38 : 75;

    interface Flake {
      x: number;
      y: number;
      r: number;
      d: number;
      speedY: number;
      speedX: number;
      opacity: number;
      char?: string;
    }

    const flakes: Flake[] = [];
    for (let i = 0; i < flakeCount; i++) {
      flakes.push({
        x: Math.random() * width,
        y: Math.random() * height,
        r: Math.random() * 2.8 + 1,
        d: Math.random() * flakeCount,
        speedY: Math.random() * 0.9 + 0.4,
        speedX: Math.sin(Math.random() * Math.PI) * 0.6 - 0.3,
        opacity: Math.random() * 0.7 + 0.3,
        char: Math.random() > 0.85 ? '❄' : undefined
      });
    }

    let angle = 0;
    const render = () => {
      ctx.clearRect(0, 0, width, height);
      angle += 0.008;

      for (let i = 0; i < flakes.length; i++) {
        const f = flakes[i];
        f.y += f.speedY;
        f.x += Math.sin(angle + f.d) * 0.5 + f.speedX;

        if (f.y > height + 10) {
          f.y = -10;
          f.x = Math.random() * width;
        }
        if (f.x > width + 10) f.x = -10;
        if (f.x < -10) f.x = width + 10;

        if (f.char) {
          ctx.font = `${Math.round(f.r * 5)}px sans-serif`;
          ctx.fillStyle = `rgba(255, 255, 255, ${f.opacity * 0.8})`;
          ctx.fillText(f.char, f.x, f.y);
        } else {
          ctx.beginPath();
          ctx.fillStyle = `rgba(255, 255, 255, ${f.opacity})`;
          ctx.arc(f.x, f.y, f.r, 0, Math.PI * 2);
          ctx.fill();
        }
      }

      animId = requestAnimationFrame(render);
    };

    render();

    return () => {
      window.removeEventListener('resize', handleResize);
      cancelAnimationFrame(animId);
    };
  }, [enabled]);

  if (!enabled) return null;

  return (
    <canvas
      ref={canvasRef}
      className="fixed inset-0 pointer-events-none z-10 w-full h-full"
      style={{ opacity: 0.92 }}
    />
  );
};

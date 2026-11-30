import { useEffect, useRef } from 'react';
import type { CharlieStatus } from '../hooks/useCharlieLive';

interface AcousticOrbProps {
  status: CharlieStatus;
  getAudioLevels: () => { input: number; output: number };
}

export function AcousticOrb({ status, getAudioLevels }: AcousticOrbProps) {
  const outerRingRef = useRef<SVGCircleElement | null>(null);
  const middleRingRef = useRef<SVGCircleElement | null>(null);
  const innerCircleRef = useRef<SVGCircleElement | null>(null);

  useEffect(() => {
    const prefersReducedMotion = window.matchMedia(
      '(prefers-reduced-motion: reduce)'
    ).matches;

    let frameId = 0;
    let phase = 0;
    let smoothedLevel = 0;

    const animate = () => {
      const { input, output } = getAudioLevels();
      const targetLevel =
        status === 'speaking'
          ? Math.max(0.18, output)
          : status === 'listening'
            ? Math.max(0.05, input)
            : status === 'connecting'
              ? 0.1
              : 0;

      smoothedLevel += (targetLevel - smoothedLevel) * 0.16;
      phase += status === 'speaking' ? 0.07 : 0.03;

      const breath = prefersReducedMotion ? 0 : Math.sin(phase) * 0.025;
      const outerScale = 1 + smoothedLevel * 0.24 + breath;
      const middleScale = 1 + smoothedLevel * 0.15 - breath * 0.6;
      const innerScale = 1 + smoothedLevel * 0.08;

      if (outerRingRef.current) {
        outerRingRef.current.style.transform = `scale(${outerScale.toFixed(4)})`;
        outerRingRef.current.style.opacity = String(
          status === 'idle' ? 0.35 : Math.min(0.85, 0.4 + smoothedLevel * 0.6)
        );
      }
      if (middleRingRef.current) {
        middleRingRef.current.style.transform = `scale(${middleScale.toFixed(4)})`;
      }
      if (innerCircleRef.current) {
        innerCircleRef.current.style.transform = `scale(${innerScale.toFixed(4)})`;
      }

      frameId = requestAnimationFrame(animate);
    };

    frameId = requestAnimationFrame(animate);
    return () => cancelAnimationFrame(frameId);
  }, [getAudioLevels, status]);

  return (
    <div
      className="relative flex items-center justify-center w-36 h-36 mx-auto select-none"
      aria-hidden="true"
    >
      <svg
        viewBox="0 0 160 160"
        className="w-full h-full overflow-visible"
        fill="none"
      >
        <circle
          ref={outerRingRef}
          cx="80"
          cy="80"
          r="66"
          stroke="#FAF7F2"
          strokeWidth="1"
          strokeDasharray="2 4"
          style={{ transformOrigin: '80px 80px' }}
        />
        <circle
          ref={middleRingRef}
          cx="80"
          cy="80"
          r="50"
          stroke="#FAF7F2"
          strokeWidth="1"
          strokeOpacity="0.45"
          style={{ transformOrigin: '80px 80px' }}
        />
        <circle
          ref={innerCircleRef}
          cx="80"
          cy="80"
          r="34"
          fill="#FAF7F2"
          fillOpacity={status === 'idle' ? 0.14 : 0.22}
          stroke="#FAF7F2"
          strokeWidth="1.2"
          strokeOpacity={status === 'idle' ? 0.65 : 0.95}
          style={{ transformOrigin: '80px 80px' }}
        />
        <text
          x="80"
          y="86"
          textAnchor="middle"
          style={{ fontFamily: 'var(--font-display)' }}
          className="fill-[#FAF7F2]"
          fontSize="20"
          fontWeight="600"
          letterSpacing="0.08em"
        >
          C
        </text>
      </svg>
    </div>
  );
}

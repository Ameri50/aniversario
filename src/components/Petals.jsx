import { useMemo } from 'react';

const PETALS = 16;

export default function Petals() {
  const petals = useMemo(
    () =>
      Array.from({ length: PETALS }, (_, index) => {
        const size = 6 + Math.random() * 9;
        return {
          id: index,
          left: Math.random() * 100,
          size,
          duration: 16 + Math.random() * 18,
          delay: -Math.random() * 30,
          drift: (Math.random() > 0.5 ? 1 : -1) * (20 + Math.random() * 60),
          opacity: 0.16 + Math.random() * 0.3,
          blur: Math.random() > 0.65 ? 1 : 0,
        };
      }),
    [],
  );

  return (
    <div className="petals" aria-hidden="true">
      {petals.map((petal) => (
        <span
          key={petal.id}
          className="petal"
          style={{
            '--left': `${petal.left}%`,
            '--size': `${petal.size}px`,
            '--duration': `${petal.duration}s`,
            '--delay': `${petal.delay}s`,
            '--drift': `${petal.drift}px`,
            '--opacity': petal.opacity,
            '--blur': `${petal.blur}px`,
          }}
        />
      ))}
    </div>
  );
}

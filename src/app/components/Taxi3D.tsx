import { useEffect, useRef, useState } from 'react';
import { useLang } from '../../context/LanguageContext';

const SCENES = {
  road: {
    height: 'h-[220px] sm:h-[300px]',
    background: 'linear-gradient(#141a33, #2b3158 55%, #0f1115)',
    cursor: 'cursor-pointer',
    hint: { sv: 'Klicka på bilen', en: 'Click the car' },
  },
  showroom: {
    height: 'h-[240px] sm:h-[340px]',
    background: 'radial-gradient(ellipse at 50% 65%, #3a4054, #0f1115 75%)',
    cursor: 'cursor-grab active:cursor-grabbing touch-pan-y',
    hint: { sv: 'Dra för att vrida bilen', en: 'Drag to turn the car' },
  },
} as const;

export default function Taxi3D({ variant, className = '' }: { variant: keyof typeof SCENES; className?: string }) {
  const ref = useRef<HTMLDivElement>(null);
  const { lang } = useLang();
  const [failed, setFailed] = useState(false);
  const scene = SCENES[variant];

  useEffect(() => {
    let cancelled = false;
    let dispose: (() => void) | undefined;
    // three.js is a separate file, fetched only when the visitor scrolls close to the scene
    const nearby = new IntersectionObserver(([entry]) => {
      if (!entry.isIntersecting) return;
      nearby.disconnect();
      import('../../three/taxiScenes')
        .then(({ mountRoadScene, mountShowroom }) => {
          if (cancelled || !ref.current) return;
          dispose = (variant === 'road' ? mountRoadScene : mountShowroom)(ref.current);
        })
        .catch(() => setFailed(true)); // no WebGL: leave the 3D part out
    }, { rootMargin: '400px' });
    if (ref.current) nearby.observe(ref.current);
    return () => {
      cancelled = true;
      nearby.disconnect();
      dispose?.();
    };
  }, [variant]);

  if (failed) return null;

  return (
    <div className={`relative overflow-hidden ${className}`} style={{ background: scene.background }}>
      <div ref={ref} role="img" aria-label="Nordic Uppsala Taxi 3D" className={`${scene.height} ${scene.cursor}`} />
      <span className="pointer-events-none absolute bottom-2 right-3 text-[11px] text-white/50">{scene.hint[lang]}</span>
    </div>
  );
}

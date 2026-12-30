import { useEffect, useRef, useState } from 'react';
import { ChevronLeft, ChevronRight } from 'lucide-react';
import { useLang } from '../../context/LanguageContext';

const SCENES = {
  road: {
    height: 'h-[220px] sm:h-[300px]',
    background: 'linear-gradient(#141a33, #2b3158 55%, #0f1115)',
    cursor: 'cursor-grab active:cursor-grabbing touch-pan-y select-none',
    hint: { sv: 'Håll en pil eller dra för att köra', en: 'Hold an arrow or drag to drive' },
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
  const drive = useRef<(direction: -1 | 0 | 1) => void>(() => {});

  // A button that drives for as long as it is held down
  const arrow = (direction: -1 | 1) => {
    const Icon = direction < 0 ? ChevronLeft : ChevronRight;
    const start = () => drive.current(direction);
    const stop = () => drive.current(0);
    const isPress = (e: React.KeyboardEvent) => e.key === ' ' || e.key === 'Enter';
    return (
      <button
        type="button"
        aria-label={direction < 0 ? (lang === 'sv' ? 'Kör åt vänster' : 'Drive left') : (lang === 'sv' ? 'Kör åt höger' : 'Drive right')}
        onPointerDown={e => { e.currentTarget.setPointerCapture(e.pointerId); start(); }}
        onPointerUp={stop}
        onPointerCancel={stop}
        onKeyDown={e => { if (isPress(e)) start(); }}
        onKeyUp={e => { if (isPress(e)) stop(); }}
        onContextMenu={e => e.preventDefault()}
        className={`motion-reduce:hidden absolute bottom-7 ${direction < 0 ? 'left-3 sm:left-6' : 'right-3 sm:right-6'} w-12 h-12 rounded-full bg-[#efbf04] text-black flex items-center justify-center shadow-lg touch-none select-none hover:bg-[#d9ab03] active:scale-90 transition-transform`}
      >
        <Icon aria-hidden="true" className="w-6 h-6" strokeWidth={3} />
      </button>
    );
  };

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
          if (variant === 'showroom') {
            dispose = mountShowroom(ref.current);
            return;
          }
          const road = mountRoadScene(ref.current);
          drive.current = road.drive;
          dispose = road.dispose;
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
      <div ref={ref} role="img" aria-label="Nordic Uppsala Taxi 3D" className={`relative ${scene.height} ${scene.cursor}`} />
      {variant === 'road' && <>{arrow(-1)}{arrow(1)}</>}
      <span className="pointer-events-none absolute bottom-1.5 left-1/2 -translate-x-1/2 whitespace-nowrap text-[11px] text-white/60">{scene.hint[lang]}</span>
    </div>
  );
}

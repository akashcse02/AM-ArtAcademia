'use client';

import dynamic from 'next/dynamic';
import { useEffect, useState } from 'react';

const ThreeShowcase = dynamic(() => import('@/components/ThreeShowcase'), {
  ssr: false,
  loading: () => <div className="three-showcase three-showcase-fallback" aria-label="A hand-painted artist palette" />,
});

export default function ThreeShowcaseClient() {
  const [loadThree, setLoadThree] = useState(false);

  useEffect(() => {
    const reduced = window.matchMedia('(prefers-reduced-motion: reduce)').matches;
    const compact = window.matchMedia('(max-width: 720px)').matches;
    const navigatorInfo = navigator as Navigator & { deviceMemory?: number };
    const lowPower = (navigatorInfo.deviceMemory !== undefined && navigatorInfo.deviceMemory < 4) || navigator.hardwareConcurrency < 4;
    setLoadThree(!reduced && !compact && !lowPower);
  }, []);

  if (!loadThree) return <div className="three-showcase three-showcase-fallback" role="img" aria-label="A paper artist palette with five paint colours" />;
  return <ThreeShowcase />;
}

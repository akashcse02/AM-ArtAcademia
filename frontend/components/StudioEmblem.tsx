import Image from 'next/image';

type StudioEmblemName = 'drawing-studio' | 'coloring-book' | 'gaming-zone' | 'art-academy' | 'mini-studios' | 'community' | 'user-account';

export function StudioEmblem({ name, size = 38 }: { name: StudioEmblemName; size?: number }) {
  return <Image src={`/brand/emblems/${name}.svg`} width={size} height={size} alt="" aria-hidden="true" className="studio-emblem" />;
}

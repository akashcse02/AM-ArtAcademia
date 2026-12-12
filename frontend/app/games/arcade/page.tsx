import type { Metadata } from 'next';
import CreativeArcade from '@/components/games/CreativeArcade';
export const metadata: Metadata = { title: 'Creative Arcade', description: 'Twenty-five playable creative challenges for colour, shape, memory and composition.' };
export default function CreativeArcadePage() { return <CreativeArcade />; }

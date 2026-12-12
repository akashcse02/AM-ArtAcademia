import type { Metadata } from 'next';
import ArtAssistant from '@/components/ArtAssistant';
export const metadata: Metadata = { title: 'AI Art Assistant', description: 'Generate art palettes, get lesson help and create printable coloring pages.' };
export default function AssistantPage() { return <ArtAssistant/>; }

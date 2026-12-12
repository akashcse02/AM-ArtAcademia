import type { Metadata } from 'next';
import CollaborationStudio from '@/components/CollaborationStudio';
export const metadata: Metadata = { title: 'Collaborative Studio', description: 'Draw together in a live room and play a pigment duel.' };
export default function CollaboratePage(){return <CollaborationStudio/>;}

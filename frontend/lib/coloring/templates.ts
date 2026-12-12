import type { ColoringTemplate } from './types';

export const DEFAULT_COLORING_TEMPLATE: ColoringTemplate = {
  id: 'animals-01-fox',
  title: 'Woodland fox',
  category: 'animals',
  kind: 'fox',
  icon: 'paw-print',
  description: 'A fox themed fillable illustration.',
  path: '/coloring/templates/animals-01-fox.svg',
  regionCount: 9,
  regions: [
    { id: 'r1', number: 1, x: 295, y: 240 },
    { id: 'r2', number: 2, x: 225, y: 145 },
    { id: 'r3', number: 3, x: 355, y: 145 },
    { id: 'r4', number: 4, x: 300, y: 155 },
    { id: 'r5', number: 5, x: 300, y: 230 },
    { id: 'r6', number: 1, x: 275, y: 155 },
    { id: 'r7', number: 2, x: 325, y: 155 },
    { id: 'r8', number: 3, x: 300, y: 215 },
    { id: 'r9', number: 4, x: 425, y: 340 },
  ],
};
export const COLORING_CATEGORIES = [
  { id: 'all', label: 'সব ছবি', en: 'All pages' },
  { id: 'animals', label: 'প্রাণী', en: 'Animals' },
  { id: 'birds', label: 'পাখি', en: 'Birds' },
  { id: 'ocean', label: 'সমুদ্র', en: 'Ocean' },
  { id: 'nature', label: 'প্রকৃতি', en: 'Nature' },
  { id: 'mandala', label: 'ম্যান্ডালা', en: 'Mandala' },
  { id: 'vehicles', label: 'যানবাহন', en: 'Vehicles' },
  { id: 'fantasy', label: 'কল্পজগৎ', en: 'Fantasy' },
  { id: 'food', label: 'খাবার', en: 'Food' },
  { id: 'festivals', label: 'উৎসব', en: 'Festivals' },
  { id: 'bangladesh-heritage', label: 'বাংলার ঐতিহ্য', en: 'Bangladesh' },
] as const;

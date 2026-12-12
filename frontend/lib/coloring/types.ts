export type ColoringRegion = { id: string; number: number; x: number; y: number };
export type ColoringTemplate = {
  id: string;
  title: string;
  category: string;
  kind: string;
  icon: string;
  description: string;
  path: string;
  regionCount: number;
  regions: ColoringRegion[];
};
export type ColoringFills = Record<string, string>;

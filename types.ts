
export enum Tool {
  PENCIL = 'PENCIL',
  ERASER = 'ERASER',
  BUCKET = 'BUCKET',
  EYEDROPPER = 'EYEDROPPER'
}

export interface GridConfig {
  width: number;
  height: number;
  tileSize: number;
  showGrid: boolean;
  snapToGrid: boolean;
  gridThickness: number;
}

export interface HistoryItem {
  grid: string[][];
}

export type Grid = string[][];

/**
 * ModelProxy - 2D Render Proxy System for 3D Models
 * Configuration interface for the render matrix generation
 */

export interface RenderConfig {
  gridSize: 4 | 8 | 12 | 30;
  pixelSize: 256 | 512 | 1024;
  backgroundColor?: string;
  transparent?: boolean;
  lighting?: 'default' | 'bright' | 'studio';
  renderTextures?: boolean;
  scale?: number;
}

export interface RenderProgress {
  current: number;
  total: number;
  percentage: number;
  message: string;
}

export interface ExportOptions {
  embedImages?: boolean;
  includeInspector?: boolean;
}

export interface FrameMatrix {
  dimension: number;
  pixelSize: number;
  frames: string[][];
  timestamp: number;
}

export interface ViewerOptions {
  matrix: FrameMatrix;
  container?: HTMLElement | string;
  initialX?: number;
  initialY?: number;
  sensitivity?: number;
}

export type ProgressCallback = (progress: RenderProgress) => void;
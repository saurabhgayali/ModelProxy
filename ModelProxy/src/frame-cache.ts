import { FrameMatrix } from './types';

export class FrameCache {
  private cache: Map<string, HTMLImageElement> = new Map();
  private matrix: FrameMatrix;

  constructor(matrix: FrameMatrix) {
    this.matrix = matrix;
    this.preloadFrames();
  }

  private preloadFrames(): void {
    for (let x = 0; x < this.matrix.dimension; x++) {
      for (let y = 0; y < this.matrix.dimension; y++) {
        const img = new Image();
        img.src = this.matrix.frames[x][y];
        this.cache.set(`${x}_${y}`, img);
      }
    }
  }

  getFrame(x: number, y: number): string {
    this.validateCoordinates(x, y);
    return this.matrix.frames[x][y];
  }

  private validateCoordinates(x: number, y: number): void {
    if (x < 0 || x >= this.matrix.dimension || y < 0 || y >= this.matrix.dimension) {
      throw new Error(
        `Invalid coordinates (${x}, ${y}). Matrix dimension: ${this.matrix.dimension}`
      );
    }
  }

  getDimension(): number {
    return this.matrix.dimension;
  }

  getPixelSize(): number {
    return this.matrix.pixelSize;
  }

  getTimestamp(): number {
    return this.matrix.timestamp;
  }
}
import { OffscreenRenderer } from './renderer';
import { FrameCache } from './frame-cache';
import { InteractiveViewer } from './viewer';
import { Exporter } from './exporter';
import {
  RenderConfig,
  RenderProgress,
  ProgressCallback,
  FrameMatrix,
  ViewerOptions,
  ExportOptions,
} from './types';

export class ModelProxy {
  private config: RenderConfig;
  private renderer: OffscreenRenderer;
  private frameMatrix: FrameMatrix | null = null;

  constructor(config: RenderConfig) {
    // Validate config
    if (![4, 8, 12, 30].includes(config.gridSize)) {
      throw new Error('gridSize must be one of: 4, 8, 12, 30');
    }
    if (![256, 512, 1024].includes(config.pixelSize)) {
      throw new Error('pixelSize must be one of: 256, 512, 1024');
    }

    this.config = config;
    this.renderer = new OffscreenRenderer(config);
  }

  async loadGLB(data: ArrayBuffer | File): Promise<void> {
    let buffer: ArrayBuffer;
    if (data instanceof File) {
      buffer = await data.arrayBuffer();
    } else {
      buffer = data;
    }

    const model = await this.renderer.loadGLB(buffer);
    if (!model) {
      throw new Error('Failed to load GLB file');
    }
  }

  async renderMatrix(onProgress?: ProgressCallback): Promise<FrameMatrix> {
    // This would need the loaded model - full implementation requires
    // refactoring to store model in renderer or here
    throw new Error('Implement model storage first');
  }

  exportAsHTML(embedImages: boolean = true): string {
    if (!this.frameMatrix) {
      throw new Error('No rendered matrix available. Call renderMatrix() first.');
    }
    return Exporter.generateViewerHTML(this.frameMatrix, embedImages);
  }

  async exportAsZIP(): Promise<Blob> {
    if (!this.frameMatrix) {
      throw new Error('No rendered matrix available. Call renderMatrix() first.');
    }
    return Exporter.generateZIPBundle(this.frameMatrix);
  }

  createViewer(container?: HTMLElement | string): InteractiveViewer {
    if (!this.frameMatrix) {
      throw new Error('No rendered matrix available. Call renderMatrix() first.');
    }
    return new InteractiveViewer({
      matrix: this.frameMatrix,
      container,
    });
  }

  dispose(): void {
    this.renderer.dispose();
  }
}

// Export types and classes
export type { RenderConfig, RenderProgress, FrameMatrix, ViewerOptions, ExportOptions };
export { OffscreenRenderer, FrameCache, InteractiveViewer, Exporter };
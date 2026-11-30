import { FrameMatrix, ViewerOptions } from './types';
import { FrameCache } from './frame-cache';

export class InteractiveViewer {
  private cache: FrameCache;
  private container: HTMLElement;
  private frameImg: HTMLImageElement;
  private isDragging = false;
  private startX = 0;
  private startY = 0;
  private activeX: number;
  private activeY: number;
  private baseAngleX: number;
  private baseAngleY: number;
  private sensitivity: number;

  constructor(options: ViewerOptions) {
    this.cache = new FrameCache(options.matrix);
    this.sensitivity = options.sensitivity || 12;

    const dimension = this.cache.getDimension();
    this.activeX = options.initialX ?? Math.floor(dimension / 2);
    this.activeY = options.initialY ?? 0;
    this.baseAngleX = this.activeX;
    this.baseAngleY = this.activeY;

    // Setup container
    if (typeof options.container === 'string') {
      const el = document.querySelector(options.container);
      if (!el) throw new Error(`Container not found: ${options.container}`);
      this.container = el as HTMLElement;
    } else {
      this.container = options.container || document.body;
    }

    this.setupHTML();
    this.setupEventListeners();
    this.updateFrame();
  }

  private setupHTML(): void {
    this.container.style.width = '100%';
    this.container.style.height = '100%';
    this.container.style.display = 'flex';
    this.container.style.alignItems = 'center';
    this.container.style.justifyContent = 'center';
    this.container.style.cursor = 'grab';
    this.container.style.userSelect = 'none';
    this.container.style.touchAction = 'none';
    this.container.style.overflow = 'hidden';

    this.frameImg = document.createElement('img');
    this.frameImg.style.width = '100%';
    this.frameImg.style.height = '100%';
    this.frameImg.style.objectFit = 'contain';
    this.frameImg.style.pointerEvents = 'none';
    this.frameImg.alt = 'ModelProxy View';

    this.container.appendChild(this.frameImg);
  }

  private setupEventListeners(): void {
    this.container.addEventListener('pointerdown', (e) => this.onPointerDown(e));
    this.container.addEventListener('pointermove', (e) => this.onPointerMove(e));
    this.container.addEventListener('pointerup', (e) => this.onPointerUp(e));
    this.container.addEventListener('pointercancel', (e) => this.onPointerUp(e));
  }

  private onPointerDown(e: PointerEvent): void {
    this.isDragging = true;
    this.startX = e.clientX;
    this.startY = e.clientY;
    this.baseAngleX = this.activeX;
    this.baseAngleY = this.activeY;
    (this.container as any).setPointerCapture?.(e.pointerId);
    this.container.style.cursor = 'grabbing';
  }

  private onPointerMove(e: PointerEvent): void {
    if (!this.isDragging) return;

    const deltaX = e.clientX - this.startX;
    const deltaY = e.clientY - this.startY;

    const stepsY = Math.floor(deltaX / this.sensitivity);
    const stepsX = Math.floor(deltaY / this.sensitivity);

    const dimension = this.cache.getDimension();
    this.activeY = (this.baseAngleY + stepsY + dimension * 100) % dimension;
    this.activeX = Math.max(0, Math.min(this.baseAngleX + stepsX, dimension - 1));

    this.updateFrame();
  }

  private onPointerUp(e: PointerEvent): void {
    if (!this.isDragging) return;
    this.isDragging = false;
    (this.container as any).releasePointerCapture?.(e.pointerId);
    this.container.style.cursor = 'grab';
  }

  private updateFrame(): void {
    const frameData = this.cache.getFrame(this.activeX, this.activeY);
    this.frameImg.src = frameData;
  }

  setFrame(x: number, y: number): void {
    this.activeX = x;
    this.activeY = y;
    this.updateFrame();
  }

  getActiveFrame(): [number, number] {
    return [this.activeX, this.activeY];
  }
}
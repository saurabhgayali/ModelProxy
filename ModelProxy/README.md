# ModelProxy NPM Package

A production-ready npm package for the ModelProxy 3D-to-2D rendering system. Share interactive views of 3D artwork on the web without delivering the original 3D asset to the viewer.

## Installation

```bash
npm install modelproxy
```

## Quick Start

```typescript
import { ModelProxy } from 'modelproxy';

// Create instance with configuration
const proxy = new ModelProxy({
  gridSize: 8,        // 8x8 render matrix
  pixelSize: 512,     // 512px per frame
  transparent: true,  // Transparent background
  lighting: 'studio', // Lighting preset
});

// Load GLB file
const response = await fetch('model.glb');
const buffer = await response.arrayBuffer();
await proxy.loadGLB(buffer);

// Render matrix
const matrix = await proxy.renderMatrix((progress) => {
  console.log(`${progress.percentage.toFixed(0)}%`);
});

// Export as single HTML file
const html = proxy.exportAsHTML(true);

// Or export as ZIP bundle
const zip = await proxy.exportAsZIP();
```

## Configuration

### RenderConfig

```typescript
interface RenderConfig {
  // Grid dimension: 4, 8, 12, or 30
  gridSize: 4 | 8 | 12 | 30;
  
  // Pixel size per frame: 256, 512, or 1024
  pixelSize: 256 | 512 | 1024;
  
  // Optional settings
  backgroundColor?: string;      // Hex or rgba color
  transparent?: boolean;          // Default: true
  lighting?: 'default' | 'bright' | 'studio';
  renderTextures?: boolean;       // Default: true
  scale?: number;                 // Model scale factor
}
```

## API Reference

### ModelProxy Class

#### Constructor
```typescript
constructor(config: RenderConfig)
```

#### Methods

**loadGLB(data: ArrayBuffer | File): Promise<void>**
Load a GLB file for rendering.

**renderMatrix(onProgress?: ProgressCallback): Promise<FrameMatrix>**
Generate the 2D render matrix from the loaded model.

**exportAsHTML(embedImages?: boolean): string**
Export the render matrix as a standalone HTML file.
- `embedImages: true` - Embeds frames as Base64 (larger file, no external dependencies)
- `embedImages: false` - References external frame files (requires ZIP structure)

**exportAsZIP(): Promise<Blob>**
Export the render matrix as a ZIP bundle containing:
- `index.html` - Interactive viewer
- `frames/frame_X_Y.png` - Rendered frame images

**createViewer(container?: HTMLElement | string): InteractiveViewer**
Create an interactive viewer instance.

**dispose(): void**
Clean up renderer resources.

### InteractiveViewer Class

#### Constructor
```typescript
constructor(options: ViewerOptions)
```

#### Methods

**setFrame(x: number, y: number): void**
Set the active frame.

**getActiveFrame(): [number, number]**
Get current frame coordinates.

## Grid Sizes & Performance

| Grid Size | Total Frames | 256px | 512px | 1024px |
|-----------|-------------|-------|-------|--------|
| 4×4       | 16          | ~200KB | ~800KB | ~3.2MB |
| 8×8       | 64          | ~800KB | ~3.2MB | ~12.8MB |
| 12×12     | 144         | ~1.8MB | ~7.2MB | ~28.8MB |
| 30×30     | 900         | ~11MB | ~45MB | ~180MB |

## Export Formats

### Single HTML Export
```typescript
const html = proxy.exportAsHTML(true);
// Returns: Standalone HTML with embedded Base64 images
// Size: Large (includes all frames)
// Use: Email, archival, sharing
```

### ZIP Bundle
```typescript
const blob = await proxy.exportAsZIP();
const url = URL.createObjectURL(blob);
const a = document.createElement('a');
a.href = url;
a.download = 'model.zip';
a.click();
```

## Lighting Presets

- **default** - Balanced ambient + directional lighting
- **bright** - High intensity ambient + directional lighting
- **studio** - Three-point lighting setup (key, fill, back)

## Browser Support

- Chrome/Edge 90+
- Firefox 88+
- Safari 14+
- Requires WebGL support

## Limitations

- Requires Three.js and GLTFLoader (bundled)
- GLB files only (no glTF, OBJ, FBX)
- No real-time rendering (pre-computed matrices only)
- Best for single models (not scenes)

## Performance Tips

1. Use lower grid sizes (4×4 or 8×8) for faster rendering
2. Use 256px for web delivery (smallest file size)
3. Pre-render matrices server-side for large batch operations
4. Use ZIP export for frame-by-frame control

## Development

```bash
npm install
npm run build      # Compile TypeScript
npm run dev        # Watch mode
npm test           # Run tests
```

## License

ISC

## Example Gallery

See `examples/` directory for complete working examples:
- Basic usage with fetch
- File upload
- Server-side rendering
- ZIP export handling
- Custom viewer styling
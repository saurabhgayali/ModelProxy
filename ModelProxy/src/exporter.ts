import { FrameMatrix, ExportOptions } from './types';

export class Exporter {
  static generateViewerHTML(matrix: FrameMatrix, embedImages: boolean = true): string {
    const dimension = matrix.dimension;
    const framesData = embedImages 
      ? `const framesMatrix = ${JSON.stringify(matrix.frames)};`
      : '';

    const frameSource = embedImages
      ? 'framesMatrix[activeX][activeY]'
      : `'frames/frame_' + activeX + '_' + activeY + '.png'`;

    const initialFrame = embedImages
      ? matrix.frames[Math.floor(dimension / 2)][0]
      : `frames/frame_${Math.floor(dimension / 2)}_0.png`;

    return `<!DOCTYPE html>
<html lang="en">
<head>
  <meta charset="UTF-8">
  <meta name="viewport" content="width=device-width, initial-scale=1.0">
  <title>ModelProxy - 2D Interactive View</title>
  <style>
    * { box-sizing: border-box; margin: 0; padding: 0; }
    html, body {
      width: 100%; height: 100%; overflow: hidden;
      background: #000; display: flex;
      align-items: center; justify-content: center;
      font-family: system-ui, -apple-system, sans-serif;
    }
    .proxy-container {
      width: 100%; height: 100%; display: flex;
      align-items: center; justify-content: center;
      cursor: grab; user-select: none; touch-action: none;
      position: relative;
    }
    .proxy-container:active { cursor: grabbing; }
    .proxy-container img {
      width: 100%; height: 100%; object-fit: contain; pointer-events: none;
    }
    .info {
      position: absolute; bottom: 20px; right: 20px;
      background: rgba(0,0,0,0.7); color: #fff;
      padding: 8px 12px; border-radius: 4px;
      font-size: 12px; font-family: monospace;
    }
  </style>
</head>
<body>
  <div class="proxy-container" id="proxyContainer">
    <img id="frameImg" src="${initialFrame}" alt="ModelProxy View">
    <div class="info" id="info">Grid: ${dimension}×${dimension}</div>
  </div>
  <script>
    const matrixDimension = ${dimension};
    ${framesData}
    const container = document.getElementById('proxyContainer');
    const frameImg = document.getElementById('frameImg');
    const info = document.getElementById('info');
    
    let isDragging = false;
    let startX = 0, startY = 0;
    let baseAngleX = Math.floor(matrixDimension / 2);
    let baseAngleY = 0;
    let activeX = baseAngleX;
    let activeY = baseAngleY;
    const sensitivity = 12;

    function update() {
      frameImg.src = ${frameSource};
      info.textContent = \`Grid: \${matrixDimension}×\${matrixDimension} | X:\${activeX} Y:\${activeY}\`;
    }

    container.addEventListener('pointerdown', (e) => {
      isDragging = true;
      startX = e.clientX;
      startY = e.clientY;
      baseAngleX = activeX;
      baseAngleY = activeY;
      container.setPointerCapture(e.pointerId);
    });

    container.addEventListener('pointermove', (e) => {
      if (!isDragging) return;
      const deltaX = e.clientX - startX;
      const deltaY = e.clientY - startY;
      const stepsY = Math.floor(deltaX / sensitivity);
      const stepsX = Math.floor(deltaY / sensitivity);
      activeY = (baseAngleY + stepsY + (matrixDimension * 100)) % matrixDimension;
      activeX = Math.max(0, Math.min(baseAngleX + stepsX, matrixDimension - 1));
      update();
    });

    function stop(e) {
      if (isDragging) {
        isDragging = false;
        try { container.releasePointerCapture(e.pointerId); } catch(err) {}
      }
    }
    container.addEventListener('pointerup', stop);
    container.addEventListener('pointercancel', stop);
  </script>
</body>
</html>`;
  }

  static async generateZIPBundle(matrix: FrameMatrix): Promise<Blob> {
    // Dynamic import to avoid hard dependency
    const JSZip = (await import('jszip')).default;
    const zip = new JSZip();
    const framesFolder = zip.folder('frames');

    for (let x = 0; x < matrix.dimension; x++) {
      for (let y = 0; y < matrix.dimension; y++) {
        const dataUrl = matrix.frames[x][y];
        const base64Data = dataUrl.replace(/^data:image\/png;base64,/, '');
        framesFolder?.file(`frame_${x}_${y}.png`, base64Data, { base64: true });
      }
    }

    const html = Exporter.generateViewerHTML(matrix, false);
    zip.file('index.html', html);

    return zip.generateAsync({ type: 'blob' });
  }
}
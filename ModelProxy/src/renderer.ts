import * as THREE from 'three';
import { GLTFLoader } from 'three/examples/jsm/loaders/GLTFLoader';
import { RenderConfig, RenderProgress, ProgressCallback, FrameMatrix } from './types';

export class OffscreenRenderer {
  private scene: THREE.Scene;
  private camera: THREE.PerspectiveCamera;
  private renderer: THREE.WebGLRenderer;
  private config: RenderConfig;
  private frameMatrix: string[][] = [];

  constructor(config: RenderConfig) {
    this.config = config;
    
    // Create scene
    this.scene = new THREE.Scene();
    
    // Create camera
    this.camera = new THREE.PerspectiveCamera(
      75,
      1,
      0.1,
      1000
    );
    this.camera.position.z = 2;

    // Create WebGL renderer with transparency
    this.renderer = new THREE.WebGLRenderer({
      antialias: true,
      alpha: this.config.transparent !== false,
    });
    this.renderer.setSize(this.config.pixelSize, this.config.pixelSize);
    this.renderer.setClearColor(0x000000, this.config.transparent ? 0 : 1);
    this.renderer.outputColorSpace = THREE.SRGBColorSpace;

    this.setupLighting();
  }

  private setupLighting(): void {
    // Clear existing lights
    this.scene.children = this.scene.children.filter(c => !(c instanceof THREE.Light));

    if (this.config.lighting === 'bright') {
      const ambientLight = new THREE.AmbientLight(0xffffff, 1.5);
      this.scene.add(ambientLight);
      const directionalLight = new THREE.DirectionalLight(0xffffff, 1);
      directionalLight.position.set(5, 5, 5);
      this.scene.add(directionalLight);
    } else if (this.config.lighting === 'studio') {
      const ambientLight = new THREE.AmbientLight(0xffffff, 0.8);
      this.scene.add(ambientLight);
      const keyLight = new THREE.DirectionalLight(0xffffff, 1.2);
      keyLight.position.set(10, 10, 10);
      this.scene.add(keyLight);
      const fillLight = new THREE.DirectionalLight(0x9090ff, 0.6);
      fillLight.position.set(-10, 5, 5);
      this.scene.add(fillLight);
    } else {
      const ambientLight = new THREE.AmbientLight(0xffffff, 1);
      this.scene.add(ambientLight);
      const directionalLight = new THREE.DirectionalLight(0xffffff, 0.8);
      directionalLight.position.set(5, 5, 5);
      this.scene.add(directionalLight);
    }
  }

  async loadGLB(data: ArrayBuffer): Promise<THREE.Object3D> {
    const loader = new GLTFLoader();
    return new Promise((resolve, reject) => {
      loader.parse(data, '', (gltf) => {
        resolve(gltf.scene);
      }, reject);
    });
  }

  private computeCameraPosition(pitch: number, yaw: number, gridSize: number): void {
    const totalPitch = gridSize;
    const totalYaw = gridSize;
    const pitchAngle = (pitch / (totalPitch - 1)) * Math.PI - Math.PI / 2;
    const yawAngle = (yaw / totalYaw) * Math.PI * 2;

    const radius = 3;
    this.camera.position.x = radius * Math.sin(yawAngle) * Math.cos(pitchAngle);
    this.camera.position.y = radius * Math.sin(pitchAngle);
    this.camera.position.z = radius * Math.cos(yawAngle) * Math.cos(pitchAngle);
    this.camera.lookAt(0, 0, 0);
  }

  private centerModel(model: THREE.Object3D): void {
    const box = new THREE.Box3().setFromObject(model);
    const center = box.getCenter(new THREE.Vector3());
    model.position.sub(center);

    const size = box.getSize(new THREE.Vector3());
    const maxDim = Math.max(size.x, size.y, size.z);
    const scale = 2 / maxDim;
    model.scale.multiplyScalar(scale * (this.config.scale || 1));
  }

  async renderMatrix(
    model: THREE.Object3D,
    onProgress?: ProgressCallback
  ): Promise<FrameMatrix> {
    // Clear scene
    this.scene.clear();
    this.setupLighting();

    // Add model
    this.centerModel(model);
    this.scene.add(model);

    const gridSize = this.config.gridSize;
    const totalFrames = gridSize * gridSize;
    this.frameMatrix = Array(gridSize).fill(null).map(() => Array(gridSize));

    for (let pitch = 0; pitch < gridSize; pitch++) {
      for (let yaw = 0; yaw < gridSize; yaw++) {
        this.computeCameraPosition(pitch, yaw, gridSize);
        this.renderer.render(this.scene, this.camera);

        const canvas = this.renderer.domElement as HTMLCanvasElement;
        this.frameMatrix[pitch][yaw] = canvas.toDataURL('image/png');

        const current = pitch * gridSize + yaw + 1;
        if (onProgress) {
          onProgress({
            current,
            total: totalFrames,
            percentage: (current / totalFrames) * 100,
            message: `Rendering frame ${current}/${totalFrames}`,
          });
        }
      }
    }

    return {
      dimension: gridSize,
      pixelSize: this.config.pixelSize,
      frames: this.frameMatrix,
      timestamp: Date.now(),
    };
  }

  dispose(): void {
    this.renderer.dispose();
    this.scene.clear();
  }
}
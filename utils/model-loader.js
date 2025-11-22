import * as THREE from 'three';
import { GLTFLoader } from 'three/examples/jsm/loaders/GLTFLoader';
import { DRACOLoader } from 'three/examples/jsm/loaders/DRACOLoader';

export class ModelLoader {
  constructor() {
    this.gltfLoader = new GLTFLoader();
    this.dracoLoader = new DRACOLoader();

    // 配置 Draco 解码器路径
    this.dracoLoader.setDecoderPath('https://cdn.example.com/draco/');
    this.gltfLoader.setDRACOLoader(this.dracoLoader);

    this.cache = new Map();
  }

  async load(url, onProgress) {
    // 检查缓存
    if (this.cache.has(url)) {
      return this.cache.get(url).clone();
    }

    return new Promise((resolve, reject) => {
      this.gltfLoader.load(
        url,
        (gltf) => {
          // 处理模型
          const model = gltf.scene;
          model.traverse((child) => {
            if (child.isMesh) {
              child.castShadow = true;
              child.receiveShadow = true;
            }
          });

          // 缓存模型
          this.cache.set(url, model.clone());
          resolve(model);
        },
        (progress) => {
          if (onProgress) {
            const percent = (progress.loaded / progress.total) * 100;
            onProgress(percent);
          }
        },
        reject
      );
    });
  }

  dispose() {
    this.cache.clear();
    this.dracoLoader.dispose();
  }
}

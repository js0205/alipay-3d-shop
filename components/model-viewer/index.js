import * as THREE from 'three';
import { createThreeAdapter, injectGlobals } from '../../utils/three-bindidng';

Component({
  props: {
    modelUrl: '',
    modelType: 'shoe', // shoe, watch, chair, earphone
    backgroundColor: '#f5f5f5',
    cameraPosition: [0, 0, 5],
    onModelLoaded: () => {}
  },

  data: {
    loading: true,
    progress: 0,
    autoRotate: true
  },

  // Three.js 相关对象
  _scene: null,
  _camera: null,
  _renderer: null,
  _model: null,
  _animationId: null,
  _modelLoader: null,
  _touchStartX: 0,
  _touchStartY: 0,
  _lastTouchDistance: 0,

  didMount() {
    this.initCanvas();
  },

  didUnmount() {
    this.dispose();
  },

  methods: {
    async initCanvas() {
      const query = my.createSelectorQuery().in(this);

      query.select('#webgl-canvas').node().exec(async (res) => {
        if (!res[0]) return;

        const canvas = res[0].node;
        const { width, height } = canvas;

        // 创建适配器
        const adapter = createThreeAdapter(canvas);
        injectGlobals(adapter);

        // 初始化 Three.js
        this.initThree(canvas, width, height);

        // 创建演示模型
        this.createDemoModel(this.props.modelType);

        // 开始渲染循环
        this.animate();
      });
    },

    initThree(canvas, width, height) {
      // 场景
      this._scene = new THREE.Scene();
      this._scene.background = new THREE.Color(this.props.backgroundColor);

      // 相机
      const [x, y, z] = this.props.cameraPosition;
      this._camera = new THREE.PerspectiveCamera(45, width / height, 0.1, 1000);
      this._camera.position.set(x, y, z);

      // 渲染器
      this._renderer = new THREE.WebGLRenderer({
        canvas,
        antialias: true,
        alpha: true
      });
      this._renderer.setSize(width, height);
      this._renderer.setPixelRatio(my.getSystemInfoSync().pixelRatio);
      this._renderer.shadowMap.enabled = true;
      this._renderer.shadowMap.type = THREE.PCFSoftShadowMap;
      this._renderer.outputEncoding = THREE.sRGBEncoding;
      this._renderer.toneMapping = THREE.ACESFilmicToneMapping;

      // 灯光
      this.setupLights();
    },

    setupLights() {
      // 环境光
      const ambientLight = new THREE.AmbientLight(0xffffff, 0.5);
      this._scene.add(ambientLight);

      // 主光源
      const mainLight = new THREE.DirectionalLight(0xffffff, 1);
      mainLight.position.set(5, 10, 7);
      mainLight.castShadow = true;
      mainLight.shadow.mapSize.width = 2048;
      mainLight.shadow.mapSize.height = 2048;
      this._scene.add(mainLight);

      // 补光
      const fillLight = new THREE.DirectionalLight(0xffffff, 0.3);
      fillLight.position.set(-5, 0, -5);
      this._scene.add(fillLight);

      // 底部反射光
      const bottomLight = new THREE.DirectionalLight(0xffffff, 0.2);
      bottomLight.position.set(0, -5, 0);
      this._scene.add(bottomLight);
    },

    // 创建演示模型（使用内置几何体）
    createDemoModel(type) {
      this.setData({ loading: true, progress: 50 });

      const group = new THREE.Group();
      group.name = 'main';

      switch (type) {
        case 'shoe':
          this.createShoeModel(group);
          break;
        case 'watch':
          this.createWatchModel(group);
          break;
        case 'chair':
          this.createChairModel(group);
          break;
        case 'earphone':
          this.createEarphoneModel(group);
          break;
        default:
          this.createShoeModel(group);
      }

      this._model = group;
      this._scene.add(this._model);

      this.setData({ loading: false, progress: 100 });
      this.props.onModelLoaded(this._model);
    },

    // 创建鞋子模型
    createShoeModel(group) {
      // 鞋底
      const soleGeometry = new THREE.BoxGeometry(1.2, 0.15, 0.5);
      const soleMaterial = new THREE.MeshStandardMaterial({
        color: 0x333333,
        roughness: 0.8
      });
      const sole = new THREE.Mesh(soleGeometry, soleMaterial);
      sole.position.y = -0.3;
      sole.name = 'body';
      group.add(sole);

      // 鞋面
      const upperGeometry = new THREE.BoxGeometry(1, 0.4, 0.45);
      const upperMaterial = new THREE.MeshStandardMaterial({
        color: 0x1677ff,
        roughness: 0.6
      });
      const upper = new THREE.Mesh(upperGeometry, upperMaterial);
      upper.position.set(-0.05, -0.05, 0);
      upper.name = 'main';
      group.add(upper);

      // 鞋头
      const toeGeometry = new THREE.SphereGeometry(0.25, 16, 16, 0, Math.PI);
      const toe = new THREE.Mesh(toeGeometry, upperMaterial);
      toe.rotation.z = -Math.PI / 2;
      toe.position.set(0.5, -0.1, 0);
      toe.name = 'main';
      group.add(toe);
    },

    // 创建手表模型
    createWatchModel(group) {
      // 表盘
      const faceGeometry = new THREE.CylinderGeometry(0.5, 0.5, 0.1, 32);
      const faceMaterial = new THREE.MeshStandardMaterial({
        color: 0x222222,
        metalness: 0.8,
        roughness: 0.2
      });
      const face = new THREE.Mesh(faceGeometry, faceMaterial);
      face.name = 'body';
      group.add(face);

      // 表圈
      const bezelGeometry = new THREE.TorusGeometry(0.5, 0.05, 16, 32);
      const bezelMaterial = new THREE.MeshStandardMaterial({
        color: 0xcccccc,
        metalness: 1,
        roughness: 0.3
      });
      const bezel = new THREE.Mesh(bezelGeometry, bezelMaterial);
      bezel.rotation.x = Math.PI / 2;
      group.add(bezel);

      // 表带
      const strapGeometry = new THREE.BoxGeometry(0.3, 0.05, 1.5);
      const strapMaterial = new THREE.MeshStandardMaterial({
        color: 0x1677ff,
        roughness: 0.7
      });
      const strap = new THREE.Mesh(strapGeometry, strapMaterial);
      strap.name = 'main';
      group.add(strap);
    },

    // 创建椅子模型
    createChairModel(group) {
      // 座面
      const seatGeometry = new THREE.BoxGeometry(0.8, 0.1, 0.8);
      const seatMaterial = new THREE.MeshStandardMaterial({
        color: 0x1677ff,
        roughness: 0.5
      });
      const seat = new THREE.Mesh(seatGeometry, seatMaterial);
      seat.name = 'main';
      group.add(seat);

      // 靠背
      const backGeometry = new THREE.BoxGeometry(0.8, 0.8, 0.1);
      const back = new THREE.Mesh(backGeometry, seatMaterial);
      back.position.set(0, 0.4, -0.35);
      back.name = 'main';
      group.add(back);

      // 腿
      const legGeometry = new THREE.CylinderGeometry(0.03, 0.03, 0.6, 8);
      const legMaterial = new THREE.MeshStandardMaterial({
        color: 0x333333,
        metalness: 0.8
      });
      const positions = [[-0.3, -0.35, 0.3], [0.3, -0.35, 0.3], [-0.3, -0.35, -0.3], [0.3, -0.35, -0.3]];
      positions.forEach(pos => {
        const leg = new THREE.Mesh(legGeometry, legMaterial);
        leg.position.set(pos[0], pos[1], pos[2]);
        group.add(leg);
      });
    },

    // 创建耳机模型
    createEarphoneModel(group) {
      // 左耳罩
      const cupGeometry = new THREE.SphereGeometry(0.3, 16, 16);
      const cupMaterial = new THREE.MeshStandardMaterial({
        color: 0x1677ff,
        roughness: 0.4
      });
      const leftCup = new THREE.Mesh(cupGeometry, cupMaterial);
      leftCup.position.x = -0.6;
      leftCup.name = 'main';
      group.add(leftCup);

      // 右耳罩
      const rightCup = new THREE.Mesh(cupGeometry, cupMaterial);
      rightCup.position.x = 0.6;
      rightCup.name = 'main';
      group.add(rightCup);

      // 头梁
      const bandGeometry = new THREE.TorusGeometry(0.6, 0.05, 8, 32, Math.PI);
      const bandMaterial = new THREE.MeshStandardMaterial({
        color: 0x333333,
        metalness: 0.6
      });
      const band = new THREE.Mesh(bandGeometry, bandMaterial);
      band.rotation.z = Math.PI;
      band.position.y = 0.1;
      group.add(band);
    },

    animate() {
      this._animationId = requestAnimationFrame(() => this.animate());

      // 自动旋转
      if (this.data.autoRotate && this._model) {
        this._model.rotation.y += 0.005;
      }

      this._renderer.render(this._scene, this._camera);
    },

    // 触摸开始
    onTouchStart(e) {
      if (e.touches.length === 1) {
        this._touchStartX = e.touches[0].clientX;
        this._touchStartY = e.touches[0].clientY;
        this.setData({ autoRotate: false });
      } else if (e.touches.length === 2) {
        this._lastTouchDistance = this.getTouchDistance(e.touches);
      }
    },

    // 触摸移动
    onTouchMove(e) {
      if (!this._model) return;

      if (e.touches.length === 1) {
        const deltaX = e.touches[0].clientX - this._touchStartX;
        const deltaY = e.touches[0].clientY - this._touchStartY;

        this._model.rotation.y += deltaX * 0.01;
        this._model.rotation.x += deltaY * 0.01;
        this._model.rotation.x = Math.max(-Math.PI / 2, Math.min(Math.PI / 2, this._model.rotation.x));

        this._touchStartX = e.touches[0].clientX;
        this._touchStartY = e.touches[0].clientY;

      } else if (e.touches.length === 2) {
        const currentDistance = this.getTouchDistance(e.touches);
        const scale = currentDistance / this._lastTouchDistance;
        const newScale = this._model.scale.x * scale;

        if (newScale >= 0.5 && newScale <= 3) {
          this._model.scale.setScalar(newScale);
        }

        this._lastTouchDistance = currentDistance;
      }
    },

    // 触摸结束
    onTouchEnd(e) {
      if (e.touches.length === 0) {
        this._touchStartX = 0;
        this._touchStartY = 0;
        this._lastTouchDistance = 0;
      }
    },

    // 计算双指距离
    getTouchDistance(touches) {
      const dx = touches[0].clientX - touches[1].clientX;
      const dy = touches[0].clientY - touches[1].clientY;
      return Math.sqrt(dx * dx + dy * dy);
    },

    // 公开方法
    getModel() {
      return this._model;
    },

    getScene() {
      return this._scene;
    },

    resetCamera() {
      const [x, y, z] = this.props.cameraPosition;
      this._camera.position.set(x, y, z);
      this._camera.lookAt(0, 0, 0);

      if (this._model) {
        this._model.rotation.set(0, 0, 0);
      }
    },

    toggleAutoRotate() {
      this.setData({ autoRotate: !this.data.autoRotate });
    },

    dispose() {
      if (this._animationId) {
        cancelAnimationFrame(this._animationId);
      }

      if (this._renderer) {
        this._renderer.dispose();
      }

      if (this._scene) {
        this._scene.traverse((obj) => {
          if (obj.geometry) obj.geometry.dispose();
          if (obj.material) {
            if (Array.isArray(obj.material)) {
              obj.material.forEach(m => m.dispose());
            } else {
              obj.material.dispose();
            }
          }
        });
      }
    }
  }
});

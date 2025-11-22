import * as THREE from 'three';

Component({
  props: {
    colors: [],
    materials: [],
    accessories: [],
    modelViewer: null,
    onConfigChange: () => {}
  },

  data: {
    selectedColor: '',
    selectedMaterial: '',
    selectedAccessories: []
  },

  didMount() {
    if (this.props.colors.length > 0) {
      this.setData({ selectedColor: this.props.colors[0].id });
    }
    if (this.props.materials.length > 0) {
      this.setData({ selectedMaterial: this.props.materials[0].id });
    }
  },

  methods: {
    selectColor(e) {
      const color = e.currentTarget.dataset.color;
      this.setData({ selectedColor: color.id });
      this.applyColor(color.hex);
      this.notifyChange();
    },

    applyColor(hexColor) {
      const model = this.props.modelViewer && this.props.modelViewer.getModel();
      if (!model) return;

      const color = new THREE.Color(hexColor);

      model.traverse((child) => {
        if (child.isMesh && child.material) {
          if (child.name.includes('body') || child.name.includes('main')) {
            if (Array.isArray(child.material)) {
              child.material.forEach(mat => {
                mat.color = color;
              });
            } else {
              child.material.color = color;
            }
          }
        }
      });
    },

    selectMaterial(e) {
      const material = e.currentTarget.dataset.material;
      this.setData({ selectedMaterial: material.id });
      this.applyMaterial(material);
      this.notifyChange();
    },

    applyMaterial(materialConfig) {
      const model = this.props.modelViewer && this.props.modelViewer.getModel();
      if (!model) return;

      model.traverse((child) => {
        if (child.isMesh && child.material) {
          const mat = Array.isArray(child.material)
            ? child.material[0]
            : child.material;

          switch (materialConfig.type) {
            case 'matte':
              mat.roughness = 0.9;
              mat.metalness = 0;
              break;
            case 'glossy':
              mat.roughness = 0.1;
              mat.metalness = 0.3;
              break;
            case 'metallic':
              mat.roughness = 0.3;
              mat.metalness = 1;
              break;
            case 'leather':
              mat.roughness = 0.6;
              mat.metalness = 0;
              break;
          }
        }
      });
    },

    toggleAccessory(e) {
      const accessory = e.currentTarget.dataset.accessory;
      const { selectedAccessories } = this.data;

      const index = selectedAccessories.indexOf(accessory.id);
      if (index > -1) {
        selectedAccessories.splice(index, 1);
        this.hideAccessory(accessory.id);
      } else {
        selectedAccessories.push(accessory.id);
        this.showAccessory(accessory.id);
      }

      this.setData({ selectedAccessories: [...selectedAccessories] });
      this.notifyChange();
    },

    showAccessory(accessoryId) {
      const model = this.props.modelViewer && this.props.modelViewer.getModel();
      if (!model) return;

      model.traverse((child) => {
        if (child.name === accessoryId) {
          child.visible = true;
        }
      });
    },

    hideAccessory(accessoryId) {
      const model = this.props.modelViewer && this.props.modelViewer.getModel();
      if (!model) return;

      model.traverse((child) => {
        if (child.name === accessoryId) {
          child.visible = false;
        }
      });
    },

    notifyChange() {
      const config = {
        color: this.data.selectedColor,
        material: this.data.selectedMaterial,
        accessories: this.data.selectedAccessories
      };
      this.props.onConfigChange(config);
    },

    getConfig() {
      return {
        color: this.data.selectedColor,
        material: this.data.selectedMaterial,
        accessories: this.data.selectedAccessories
      };
    }
  }
});

Page({
  data: {
    product: null,
    totalPrice: 0,
    modelViewerRef: null,
    currentConfig: {}
  },

  onLoad(query) {
    const productId = query.id;
    this.loadProduct(productId);
  },

  async loadProduct(id) {
    // 模拟商品数据，实际项目中从 API 获取
    const products = {
      '1': {
        id: '1',
        name: '经典运动鞋',
        price: 599,
        description: '经典设计，舒适穿着体验。支持 360° 全方位查看，可自定义颜色和材质。',
        modelType: 'shoe',
        colors: [
          { id: 'black', name: '黑色', hex: '#000000' },
          { id: 'white', name: '白色', hex: '#ffffff' },
          { id: 'red', name: '红色', hex: '#ff4d4f' },
          { id: 'blue', name: '蓝色', hex: '#1677ff' }
        ],
        materials: [
          { id: 'leather', name: '真皮', type: 'leather', preview: '/assets/materials/leather.jpg' },
          { id: 'canvas', name: '帆布', type: 'matte', preview: '/assets/materials/canvas.jpg' },
          { id: 'mesh', name: '网面', type: 'glossy', preview: '/assets/materials/mesh.jpg' }
        ],
        accessories: [
          { id: 'laces_gold', name: '金色鞋带', price: 29 },
          { id: 'insole', name: '舒适鞋垫', price: 49 }
        ]
      },
      '2': {
        id: '2',
        name: '智能手表',
        price: 1299,
        description: '精致工艺，智能科技。360° 旋转查看每个细节。',
        modelType: 'watch',
        colors: [
          { id: 'black', name: '黑色', hex: '#000000' },
          { id: 'silver', name: '银色', hex: '#cccccc' },
          { id: 'gold', name: '金色', hex: '#ffd700' }
        ],
        materials: [
          { id: 'metal', name: '金属', type: 'metallic', preview: '/assets/materials/metal.jpg' },
          { id: 'leather', name: '皮革', type: 'leather', preview: '/assets/materials/leather.jpg' }
        ],
        accessories: []
      },
      '3': {
        id: '3',
        name: '设计师椅子',
        price: 2999,
        description: '北欧简约风格，人体工学设计。',
        modelType: 'chair',
        colors: [
          { id: 'blue', name: '蓝色', hex: '#1677ff' },
          { id: 'gray', name: '灰色', hex: '#666666' },
          { id: 'green', name: '绿色', hex: '#52c41a' }
        ],
        materials: [
          { id: 'fabric', name: '布艺', type: 'matte', preview: '/assets/materials/fabric.jpg' },
          { id: 'leather', name: '皮革', type: 'leather', preview: '/assets/materials/leather.jpg' }
        ],
        accessories: []
      },
      '4': {
        id: '4',
        name: '蓝牙耳机',
        price: 899,
        description: '高品质音质，舒适佩戴体验。',
        modelType: 'earphone',
        colors: [
          { id: 'black', name: '黑色', hex: '#000000' },
          { id: 'white', name: '白色', hex: '#ffffff' },
          { id: 'blue', name: '蓝色', hex: '#1677ff' }
        ],
        materials: [
          { id: 'plastic', name: '塑料', type: 'glossy', preview: '/assets/materials/plastic.jpg' },
          { id: 'metal', name: '金属', type: 'metallic', preview: '/assets/materials/metal.jpg' }
        ],
        accessories: []
      }
    };

    const product = products[id] || products['1'];
    this.setData({
      product,
      totalPrice: product.price
    });
  },

  onModelLoaded() {
    this.setData({
      modelViewerRef: this.$refs.modelViewer
    });
  },

  onConfigChange(config) {
    this.setData({ currentConfig: config });
    this.calculatePrice();
  },

  calculatePrice() {
    const { product, currentConfig } = this.data;
    let total = product.price;

    if (currentConfig.accessories) {
      currentConfig.accessories.forEach(accId => {
        const acc = product.accessories.find(a => a.id === accId);
        if (acc) {
          total += acc.price;
        }
      });
    }

    this.setData({ totalPrice: total });
  },

  addToCart() {
    if (!this.data.product) {
      my.showToast({ content: '商品数据加载中', type: 'none' });
      return;
    }

    const config = {
      color: 'blue',
      material: 'leather',
      accessories: []
    };

    const cartItem = {
      productId: this.data.product.id,
      productName: this.data.product.name,
      config,
      price: this.data.totalPrice,
      quantity: 1
    };

    let cart = my.getStorageSync({ key: 'cart' }).data || [];
    cart.push(cartItem);
    my.setStorageSync({ key: 'cart', data: cart });

    my.showToast({ content: '已加入购物车' });
  },

  buyNow() {
    if (!this.data.product) {
      my.showToast({ content: '商品数据加载中', type: 'none' });
      return;
    }

    this.addToCart();
    my.navigateTo({ url: '/pages/cart/cart?checkout=1' });
  }
});

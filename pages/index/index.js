Page({
  data: {
    products: [
      {
        id: '1',
        name: '经典运动鞋',
        price: 599,
        modelType: 'shoe'
      },
      {
        id: '2',
        name: '智能手表',
        price: 1299,
        modelType: 'watch'
      },
      {
        id: '3',
        name: '设计师椅子',
        price: 2999,
        modelType: 'chair'
      },
      {
        id: '4',
        name: '蓝牙耳机',
        price: 899,
        modelType: 'earphone'
      }
    ]
  },

  goToProduct(e) {
    const id = e.currentTarget.dataset.id;
    my.navigateTo({
      url: `/pages/product/product?id=${id}`
    });
  }
});

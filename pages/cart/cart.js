Page({
  data: {
    cartItems: [],
    totalAmount: 0
  },

  onLoad(query) {
    this.loadCart();

    if (query.checkout === '1') {
      setTimeout(() => this.checkout(), 500);
    }
  },

  onShow() {
    this.loadCart();
  },

  loadCart() {
    const cart = my.getStorageSync({ key: 'cart' }).data || [];
    this.setData({ cartItems: cart });
    this.calculateTotal();
  },

  calculateTotal() {
    const total = this.data.cartItems.reduce((sum, item) => {
      return sum + item.price * item.quantity;
    }, 0);
    this.setData({ totalAmount: total });
  },

  increaseQty(e) {
    const index = e.currentTarget.dataset.index;
    const { cartItems } = this.data;
    cartItems[index].quantity++;
    this.setData({ cartItems });
    this.saveCart();
    this.calculateTotal();
  },

  decreaseQty(e) {
    const index = e.currentTarget.dataset.index;
    const { cartItems } = this.data;
    if (cartItems[index].quantity > 1) {
      cartItems[index].quantity--;
      this.setData({ cartItems });
      this.saveCart();
      this.calculateTotal();
    }
  },

  removeItem(e) {
    const index = e.currentTarget.dataset.index;
    const { cartItems } = this.data;
    cartItems.splice(index, 1);
    this.setData({ cartItems });
    this.saveCart();
    this.calculateTotal();
  },

  saveCart() {
    my.setStorageSync({ key: 'cart', data: this.data.cartItems });
  },

  async checkout() {
    if (this.data.cartItems.length === 0) {
      my.showToast({ content: '购物车为空', type: 'fail' });
      return;
    }

    // 演示模式：模拟支付成功
    my.showLoading({ content: '处理中...' });

    setTimeout(() => {
      my.hideLoading();
      my.showToast({ content: '支付成功（演示）' });
      this.clearCart();
      my.redirectTo({ url: '/pages/index/index' });
    }, 1500);

    // 正式环境：取消注释以下代码，删除上面的演示代码
    /*
    my.showLoading({ content: '正在创建订单...' });

    try {
      const orderData = await this.createOrder();

      my.hideLoading();

      my.tradePay({
        tradeNO: orderData.tradeNo,
        success: (res) => {
          if (res.resultCode === '9000') {
            my.showToast({ content: '支付成功' });
            this.clearCart();
            my.redirectTo({ url: '/pages/index/index' });
          } else if (res.resultCode === '6001') {
            my.showToast({ content: '已取消支付', type: 'none' });
          } else {
            my.showToast({ content: '支付失败', type: 'fail' });
          }
        },
        fail: (err) => {
          console.error('支付调用失败:', err);
          my.showToast({ content: '支付调用失败', type: 'fail' });
        }
      });

    } catch (error) {
      my.hideLoading();
      my.showToast({ content: '创建订单失败', type: 'fail' });
      console.error(error);
    }
    */
  },

  async createOrder() {
    return new Promise((resolve, reject) => {
      my.request({
        url: 'https://your-api.com/orders/create',
        method: 'POST',
        data: {
          items: this.data.cartItems,
          totalAmount: this.data.totalAmount
        },
        success: (res) => {
          if (res.data.success) {
            resolve(res.data);
          } else {
            reject(new Error(res.data.message));
          }
        },
        fail: reject
      });
    });
  },

  clearCart() {
    this.setData({ cartItems: [], totalAmount: 0 });
    my.removeStorageSync({ key: 'cart' });
  }
});

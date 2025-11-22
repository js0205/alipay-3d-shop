// Three.js 小程序适配器
// 由于小程序没有 window/document，需要模拟这些对象

export function createThreeAdapter(canvas) {
  // 模拟 window 对象
  const window = {
    innerWidth: canvas.width,
    innerHeight: canvas.height,
    devicePixelRatio: my.getSystemInfoSync().pixelRatio,
    addEventListener: () => {},
    removeEventListener: () => {},
    requestAnimationFrame: canvas.requestAnimationFrame.bind(canvas),
    cancelAnimationFrame: canvas.cancelAnimationFrame.bind(canvas)
  };

  // 模拟 document 对象
  const document = {
    createElement: (type) => {
      if (type === 'canvas') {
        return canvas;
      }
      if (type === 'img') {
        return canvas.createImage();
      }
    },
    createElementNS: (ns, type) => {
      return document.createElement(type);
    },
    body: {
      appendChild: () => {},
      removeChild: () => {}
    }
  };

  // 模拟 XMLHttpRequest
  class XMLHttpRequest {
    constructor() {
      this.onload = null;
      this.onerror = null;
      this.responseType = '';
      this.response = null;
      this.status = 0;
    }

    open(method, url) {
      this._method = method;
      this._url = url;
    }

    send() {
      my.request({
        url: this._url,
        method: this._method,
        dataType: this.responseType === 'arraybuffer' ? 'arraybuffer' : 'text',
        success: (res) => {
          this.status = 200;
          this.response = res.data;
          this.onload && this.onload();
        },
        fail: (err) => {
          this.onerror && this.onerror(err);
        }
      });
    }

    setRequestHeader() {}
  }

  return { window, document, XMLHttpRequest };
}

// 注入全局对象
export function injectGlobals(adapter) {
  if (typeof globalThis !== 'undefined') {
    globalThis.window = adapter.window;
    globalThis.document = adapter.document;
    globalThis.XMLHttpRequest = adapter.XMLHttpRequest;
  }
}

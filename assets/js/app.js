/**
 * 应用入口
 * 1. 注入内联图标精灵
 * 2. 按 DOM 顺序挂载 [data-component] 对应的组件渲染函数
 */
(function (TCO) {
  'use strict';

  function mountComponents() {
    TCO.ui.mountIcons();

    const slots = document.querySelectorAll('[data-component]');
    Array.prototype.forEach.call(slots, function (slot) {
      const name = slot.getAttribute('data-component');
      const init = TCO.components && TCO.components[name];
      if (typeof init !== 'function') {
        console.warn('[tCo] 未找到组件：' + name);
        return;
      }
      try {
        init(slot);
      } catch (error) {
        console.error('[tCo] 组件初始化失败：' + name, error);
      }
    });

    document.documentElement.classList.add('is-ready');
  }

  if (document.readyState === 'loading') {
    document.addEventListener('DOMContentLoaded', mountComponents);
  } else {
    mountComponents();
  }
})(window.TCO = window.TCO || {});

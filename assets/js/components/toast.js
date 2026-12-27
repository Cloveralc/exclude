/**
 * Toast 轻提示
 * 用法：TCO.bus.emit('toast', { message: '已复制', duration: 2400 })
 */
(function (TCO) {
  'use strict';

  TCO.components = TCO.components || {};

  TCO.components.toast = function (slot) {
    slot.classList.add('toast-region');
    slot.setAttribute('role', 'status');
    slot.setAttribute('aria-live', 'polite');
    slot.setAttribute('aria-atomic', 'true');

    let timer = null;
    let hideTimer = null;

    function clearTimers() {
      if (timer) window.clearTimeout(timer);
      if (hideTimer) window.clearTimeout(hideTimer);
      timer = null;
      hideTimer = null;
    }

    function hide() {
      const current = slot.querySelector('.toast');
      if (!current) return;
      current.classList.remove('is-visible');
      hideTimer = window.setTimeout(function () {
        if (current.parentNode === slot) slot.removeChild(current);
      }, 180);
    }

    function show(message, options) {
      if (!message) return;
      clearTimers();
      slot.innerHTML = '';
      const toast = document.createElement('div');
      toast.className = 'toast';
      toast.textContent = message;
      slot.appendChild(toast);
      // 下一帧加类，保证入场过渡触发
      window.requestAnimationFrame(function () {
        toast.classList.add('is-visible');
      });
      const duration = options && options.duration ? options.duration : 2600;
      timer = window.setTimeout(hide, duration);
    }

    TCO.toast = { show: show, hide: hide };
    TCO.bus.on('toast', function (detail) {
      if (detail && detail.message) show(detail.message, detail);
    });
  };
})(window.TCO = window.TCO || {});

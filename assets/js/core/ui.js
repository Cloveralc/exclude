/**
 * 通用 UI 工具：转义、图标引用、图标精灵注入、进度环、本地存储
 */
(function (TCO) {
  'use strict';

  const ui = {};

  ui.esc = function (value) {
    return String(value == null ? '' : value).replace(/[&<>"']/g, function (ch) {
      return { '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;', "'": '&#39;' }[ch];
    });
  };

  ui.icon = function (name, extraClass) {
    return (
      '<svg class="icon' +
      (extraClass ? ' ' + extraClass : '') +
      '" aria-hidden="true" focusable="false"><use href="#icon-' +
      ui.esc(name) +
      '"></use></svg>'
    );
  };

  ui.mountSprite = function () {
    if (document.getElementById('icon-sprite')) return;
    const symbols = Object.keys(TCO.iconSymbols || {})
      .map(function (name) {
        const item = TCO.iconSymbols[name];
        return (
          '<symbol id="icon-' + name + '" viewBox="' + item.viewBox + '">' + item.html + '</symbol>'
        );
      })
      .join('');
    const holder = document.createElement('div');
    holder.innerHTML =
      '<svg id="icon-sprite" class="icon-sprite" xmlns="http://www.w3.org/2000/svg" aria-hidden="true">' +
      symbols +
      '</svg>';
    document.body.insertBefore(holder.firstChild, document.body.firstChild);
  };

  /**
   * 线性进度环：底环 + 进度弧（从 12 点方向顺时针）
   * @param {number} percent 0–100
   * @param {number} size 外径 px
   * @param {number} stroke 线宽 px
   */
  ui.ring = function (percent, size, stroke) {
    const r = (size - stroke) / 2;
    const c = size / 2;
    const value = Math.max(0, Math.min(100, Number(percent) || 0));
    return (
      '<svg class="ring" width="' +
      size +
      '" height="' +
      size +
      '" viewBox="0 0 ' +
      size +
      ' ' +
      size +
      '" aria-hidden="true" focusable="false">' +
      '<circle cx="' + c + '" cy="' + c + '" r="' + r + '" fill="none" stroke="var(--color-ring-track)" stroke-width="' + stroke + '"/>' +
      '<circle cx="' + c + '" cy="' + c + '" r="' + r + '" fill="none" stroke="var(--color-ring-fill)" stroke-width="' + stroke + '" pathLength="100" stroke-dasharray="' + value + ' 100" transform="rotate(-90 ' + c + ' ' + c + ')"/>' +
      '</svg>'
    );
  };

  ui.storage = {
    get: function (key, fallback) {
      try {
        const raw = localStorage.getItem(key);
        return raw == null ? fallback : JSON.parse(raw);
      } catch (error) {
        return fallback;
      }
    },
    set: function (key, value) {
      try {
        localStorage.setItem(key, JSON.stringify(value));
      } catch (error) {
        /* 隐私模式或禁用存储时忽略 */
      }
    }
  };

  TCO.ui = ui;
})(window.TCO = window.TCO || {});

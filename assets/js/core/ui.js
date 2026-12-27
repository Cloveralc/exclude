/**
 * 通用 UI 工具与事件总线
 * 依赖：core/icons.js（TCO.iconSymbols）
 */
(function (TCO) {
  'use strict';

  /* ---------- 极简事件总线：解耦跨组件状态同步 ---------- */
  const listeners = new Map();

  TCO.bus = {
    on(type, handler) {
      if (!listeners.has(type)) listeners.set(type, new Set());
      listeners.get(type).add(handler);
      return function off() {
        const set = listeners.get(type);
        if (!set) return;
        set.delete(handler);
        if (!set.size) listeners.delete(type);
      };
    },
    emit(type, detail) {
      const set = listeners.get(type);
      if (!set) return;
      Array.from(set).forEach(function (handler) {
        try {
          handler(detail);
        } catch (error) {
          console.error('[tCo] 事件处理失败：' + type, error);
        }
      });
    }
  };

  const ESCAPE_MAP = {
    '&': '&amp;',
    '<': '&lt;',
    '>': '&gt;',
    '"': '&quot;',
    "'": '&#39;'
  };

  function escapeHTML(value) {
    return String(value == null ? '' : value).replace(/[&<>"']/g, function (ch) {
      return ESCAPE_MAP[ch];
    });
  }

  const storage = {
    get(key, fallback) {
      try {
        const raw = window.localStorage.getItem(key);
        return raw === null ? fallback : JSON.parse(raw);
      } catch (error) {
        return fallback;
      }
    },
    set(key, value) {
      try {
        window.localStorage.setItem(key, JSON.stringify(value));
      } catch (error) {
        /* 隐私模式或禁用存储时静默降级为内存态 */
      }
    }
  };

  function prefersReducedMotion() {
    return Boolean(window.matchMedia && window.matchMedia('(prefers-reduced-motion: reduce)').matches);
  }

  function formatDate(date) {
    const d = date instanceof Date ? date : new Date(date);
    const pad = function (n) {
      return String(n).padStart(2, '0');
    };
    return d.getFullYear() + '/' + pad(d.getMonth() + 1) + '/' + pad(d.getDate());
  }

  /** 复制文本：优先 Clipboard API，失败时退回隐藏 textarea + execCommand */
  function copyText(text) {
    if (navigator.clipboard && typeof navigator.clipboard.writeText === 'function') {
      return navigator.clipboard.writeText(text).then(
        function () {
          return true;
        },
        function () {
          return legacyCopy(text);
        }
      );
    }
    return Promise.resolve(legacyCopy(text));
  }

  function legacyCopy(text) {
    const area = document.createElement('textarea');
    area.value = text;
    area.setAttribute('readonly', '');
    area.setAttribute('aria-hidden', 'true');
    area.style.position = 'fixed';
    area.style.top = '-1000px';
    area.style.opacity = '0';
    document.body.appendChild(area);
    const selection = document.getSelection();
    const previousRange = selection && selection.rangeCount > 0 ? selection.getRangeAt(0) : null;
    area.select();
    let ok = false;
    try {
      ok = document.execCommand('copy');
    } catch (error) {
      ok = false;
    }
    area.remove();
    if (previousRange && selection) {
      selection.removeAllRanges();
      selection.addRange(previousRange);
    }
    return ok;
  }

  /**
   * 生成图标引用
   * @param {string} name  icons.js 中的 symbol 名称（不含 i- 前缀）
   * @param {string} [className] 追加类名
   */
  function icon(name, className) {
    return (
      '<svg class="icon' +
      (className ? ' ' + className : '') +
      '" aria-hidden="true" focusable="false"><use href="#i-' +
      escapeHTML(name) +
      '"></use></svg>'
    );
  }

  /** 将 icons.js 中的矢量数据注入页面内联 sprite */
  function mountIcons() {
    const sprite = document.getElementById('icon-sprite');
    if (!sprite || sprite.childElementCount > 0) return;
    const symbols = TCO.iconSymbols || {};
    sprite.innerHTML = Object.keys(symbols)
      .map(function (name) {
        return (
          '<symbol id="i-' +
          name +
          '" viewBox="' +
          symbols[name].viewBox +
          '">' +
          symbols[name].html +
          '</symbol>'
        );
      })
      .join('');
  }

  TCO.ui = {
    icon: icon,
    mountIcons: mountIcons,
    esc: escapeHTML,
    copyText: copyText,
    prefersReducedMotion: prefersReducedMotion,
    storage: storage,
    formatDate: formatDate,
    pad2: function (n) {
      return String(n).padStart(2, '0');
    },
    /** 事件委托：在容器上监听某类选择器 */
    delegate(root, selector, type, handler) {
      if (!root) return function () {};
      const listener = function (event) {
        const target = event.target.closest ? event.target.closest(selector) : null;
        if (target && root.contains(target)) handler(event, target);
      };
      root.addEventListener(type, listener);
      return function () {
        root.removeEventListener(type, listener);
      };
    }
  };
})(window.TCO = window.TCO || {});

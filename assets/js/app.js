/**
 * 启动入口：注入图标精灵、注册事件总线、按 data-component 挂载组件
 */
(function (TCO) {
  'use strict';

  TCO.bus = {
    _map: {},
    on: function (name, fn) {
      (this._map[name] = this._map[name] || []).push(fn);
    },
    emit: function (name, payload) {
      (this._map[name] || []).forEach(function (fn) {
        fn(payload);
      });
    }
  };

  TCO.state = {
    chapterIndex: 0,
    favorited: false,
    bookmarked: false,
    readingProgress: 0,  // 当前章节阅读进度 0–1（由 core/reading.js 维护）
    readChapters: []     // 已读完的章节序号（持久化到 localStorage）
  };

  function loadReadChapters() {
    const total = TCO.data.article.chapters.length;
    const saved = TCO.ui.storage.get('tco:read-chapters', []);
    if (!Array.isArray(saved)) return [];
    return saved.filter(function (index, position) {
      return typeof index === 'number' && index >= 0 && index < total && saved.indexOf(index) === position;
    }).sort(function (a, b) { return a - b; });
  }

  /* ---------- 首屏门禁：等所有网页字体就绪后再显示整页，避免字体闪换 / 预渲染闪现 ---------- */
  const FONT_FACES = [
    '400 20px "FZBoYaSong"',
    '700 20px "FZYueKaiZhenS"',
    '400 20px "FZFW ZhuZi GuDianS LMC"',
    '550 28px "Fustat"'
  ];
  const REVEAL_FALLBACK_MS = 3000;

  function revealPage() {
    const root = document.documentElement;
    if (!root.classList.contains('is-booting')) return;
    root.classList.remove('is-booting');
  }

  function whenFontsReady(callback) {
    const fonts = document.fonts;
    let finished = false;
    function finish() {
      if (finished) return;
      finished = true;
      // 连续两帧后再显示，确保字体应用后的布局已经稳定
      window.requestAnimationFrame(function () {
        window.requestAnimationFrame(callback);
      });
    }
    if (!fonts || typeof fonts.load !== 'function') {
      finish();
      return;
    }
    const loads = FONT_FACES.map(function (face) {
      return fonts.load(face, '许Together 2027').catch(function () { return []; });
    });
    Promise.all(loads)
      .then(function () { return fonts.ready; })
      .then(finish, finish);
    // 兜底：字体请求异常或过慢时也不能一直白屏
    window.setTimeout(finish, REVEAL_FALLBACK_MS);
  }

  function boot() {
    const ui = TCO.ui;
    ui.mountSprite();

    TCO.state.favorited = ui.storage.get('tco:favorited', false) === true;
    TCO.state.bookmarked = ui.storage.get('tco:bookmarked', false) === true;
    TCO.state.readChapters = loadReadChapters();

    document.querySelectorAll('[data-component]').forEach(function (slot) {
      const name = slot.getAttribute('data-component');
      const factory = TCO.components[name];
      if (typeof factory === 'function') factory(slot);
    });

    // 组件挂载完成后开始监听滚动，计算当前章节阅读进度
    TCO.reading.bind(document.querySelector('.article-card'));

    // 字体全部就绪后一次性显示页面（移除门禁）
    whenFontsReady(revealPage);
  }

  if (document.readyState === 'loading') {
    document.addEventListener('DOMContentLoaded', boot);
  } else {
    boot();
  }
})(window.TCO = window.TCO || {});

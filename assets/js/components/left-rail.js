/**
 * 左侧阅读工具栏（自上而下：操作条 → 本节统计 → 章节列表）
 * - 操作条：收藏 / 书签 / 返回顶部
 * - 本节统计：页码、预估阅读时间、当前章节真实字数、作者、当前章节阅读进度
 *   （时间 / 字数取自 core/reading.js 的实时计算；进度跟随页面滚动位置）
 * - 章节：章节切换、查找跳页、上一章 / 下一章
 */
(function (TCO) {
  'use strict';

  TCO.components = TCO.components || {};

  TCO.components['left-rail'] = function (slot) {
    const data = TCO.data.article;
    const ui = TCO.ui;
    const reading = TCO.reading;

    slot.innerHTML =
      '<div class="left-rail__inner">' +
      '<div class="rail-actions card">' +
      '<button class="rail-actions__btn" type="button" data-action="favorite" aria-pressed="false" aria-label="收藏本作品">' + ui.icon('action-star') + '</button>' +
      '<button class="rail-actions__btn" type="button" data-action="bookmark" aria-pressed="false" aria-label="加入书签">' + ui.icon('action-bookmark') + '</button>' +
      '<button class="rail-actions__btn" type="button" data-action="top" aria-label="返回页面顶部">' + ui.icon('action-up') + '</button>' +
      '</div>' +
      '<section class="page-stats card" aria-labelledby="page-stats-title">' +
      '<h2 class="page-stats__head">' +
      ui.icon('stat-summary') +
      '<span id="page-stats-title">本节统计</span>' +
      '</h2>' +
      '<ul class="page-stats__list">' +
      '<li class="page-stats__row">' + ui.icon('stat-pages') + '<span data-stat="pages">01/' + ui.esc(data.totalPages) + '</span></li>' +
      '<li class="page-stats__row">' + ui.icon('stat-time') + '<span data-stat="minutes"></span></li>' +
      '<li class="page-stats__row">' + ui.icon('stat-chars') + '<span data-stat="chars"></span></li>' +
      '<li class="page-stats__row">' + ui.icon('stat-author') + '<span data-stat="author">Pick...</span></li>' +
      '</ul>' +
      '<div class="page-stats__progress">' +
      ui.icon('stat-progress') +
      '<span class="page-stats__ring" data-role="page-ring">' + ui.ring(0, 15, 2) + '</span>' +
      '<span data-stat="progress">0.0%</span>' +
      '</div>' +
      '</section>' +
      '<nav class="chapter-card card" aria-labelledby="chapter-card-title">' +
      '<h2 class="chapter-card__head">' +
      ui.icon('chapter-list') +
      '<span id="chapter-card-title">章节</span>' +
      '<span class="chapter-card__chevron" aria-hidden="true">' + ui.icon('chevron-down') + '</span>' +
      '</h2>' +
      '<ol class="chapter-list" data-role="chapter-list">' +
      data.chapters.map(function (chapter, index) {
        return (
          '<li><button class="chapter-item' + (index === 0 ? ' is-current' : '') + '" type="button" data-chapter="' + index + '">' +
          '<span class="chapter-item__no">' + ui.esc(chapter.no || '') + '</span>' +
          '<span class="chapter-item__title">' + ui.esc(chapter.listTitle || '') + '</span>' +
          '</button></li>'
        );
      }).join('') +
      '</ol>' +
      '<span class="chapter-card__indicator" aria-hidden="true">' + ui.icon('chapter-more') + '</span>' +
      '<div class="chapter-search" data-role="search">' +
      '<button class="chapter-search__btn" type="button" data-action="jump">' +
      ui.icon('search-doc') +
      '<span>查找跳页</span>' +
      '</button>' +
      '<form class="chapter-search__form" data-role="jump-form" hidden>' +
      '<label class="sr-only" for="chapter-jump-input">跳转到章节序号</label>' +
      '<input class="chapter-search__input" id="chapter-jump-input" type="text" inputmode="numeric" autocomplete="off" maxlength="' + String(data.chapters.length).length + '" placeholder="章节 1–' + data.chapters.length + '">' +
      '<button class="sr-only" type="submit">跳转</button>' +
      '</form>' +
      '</div>' +
      '<div class="chapter-pager">' +
      '<button class="chapter-pager__btn" type="button" data-action="prev" aria-label="上一章">' + ui.icon('pager-prev') + '</button>' +
      '<button class="chapter-pager__btn" type="button" data-action="next" aria-label="下一章">' + ui.icon('pager-next') + '</button>' +
      '</div>' +
      '</nav>' +
      '</div>';

    const stats = slot.querySelector('.page-stats');
    const list = slot.querySelector('[data-role="chapter-list"]');
    const prevBtn = slot.querySelector('[data-action="prev"]');
    const nextBtn = slot.querySelector('[data-action="next"]');
    const favBtn = slot.querySelector('[data-action="favorite"]');
    const bookBtn = slot.querySelector('[data-action="bookmark"]');
    const upBtn = slot.querySelector('[data-action="top"]');
    const jumpBtn = slot.querySelector('[data-action="jump"]');
    const jumpForm = slot.querySelector('[data-role="jump-form"]');
    const jumpInput = slot.querySelector('#chapter-jump-input');
    const articleEl = document.querySelector('.article-card');

    /* ---------- 吸顶范围：外层与文章卡同高，工具栏最下侧到达文章底部即取消固定 ---------- */
    function syncRailSpan() {
      if (!articleEl) return;
      slot.style.setProperty('--rail-span', articleEl.getBoundingClientRect().height + 'px');
    }
    syncRailSpan();
    if (articleEl && typeof ResizeObserver === 'function') {
      new ResizeObserver(syncRailSpan).observe(articleEl);
    } else {
      window.addEventListener('resize', syncRailSpan);
    }
    window.addEventListener('load', syncRailSpan);

    /* ---------- 本节统计 ---------- */
    const progressText = stats.querySelector('[data-stat="progress"]');
    const progressRing = stats.querySelector('[data-role="page-ring"]');
    let shownPercent = -1;

    function renderProgress(progress) {
      const percent = reading.percentOf(progress);
      if (percent === shownPercent) return;
      shownPercent = percent;
      progressText.textContent = percent.toFixed(1) + '%';
      progressRing.innerHTML = ui.ring(percent, 15, 2);
    }

    function renderStats(chapter) {
      const set = function (key, value) {
        const el = stats.querySelector('[data-stat="' + key + '"]');
        if (el) el.textContent = value;
      };
      const chars = reading.charCount(chapter);
      set('pages', chapter.pageNo + '/' + data.totalPages);
      set('minutes', reading.minutesText(chars));
      set('chars', chars + ' c');
      set('author', 'Pick...');
      renderProgress(TCO.state.readingProgress);
    }

    TCO.bus.on('reading:progress', function (payload) {
      renderProgress(payload.progress);
    });

    /* ---------- 章节切换 ---------- */
    function syncChapter(index) {
      const chapter = data.chapters[index];
      renderStats(chapter);
      Array.prototype.forEach.call(list.querySelectorAll('.chapter-item'), function (item) {
        const active = Number(item.getAttribute('data-chapter')) === index;
        item.classList.toggle('is-current', active);
        if (active) item.setAttribute('aria-current', 'true');
        else item.removeAttribute('aria-current');
      });
      prevBtn.disabled = index <= 0;
      nextBtn.disabled = index >= data.chapters.length - 1;
      // 章节列表可滚动：把当前章节滚到可视区中部（首/尾自动收敛）
      const activeItem = list.querySelector('.chapter-item.is-current');
      if (activeItem) {
        const listRect = list.getBoundingClientRect();
        const itemRect = activeItem.getBoundingClientRect();
        const delta = (itemRect.top - listRect.top) - (list.clientHeight / 2 - itemRect.height / 2);
        const max = Math.max(0, list.scrollHeight - list.clientHeight);
        list.scrollTop = Math.max(0, Math.min(max, list.scrollTop + delta));
      }
    }

    list.addEventListener('click', function (event) {
      const btn = event.target.closest('[data-chapter]');
      if (!btn) return;
      TCO.bus.emit('article:goto', { index: Number(btn.getAttribute('data-chapter')) });
    });
    prevBtn.addEventListener('click', function () {
      TCO.bus.emit('article:goto', { index: TCO.state.chapterIndex - 1 });
    });
    nextBtn.addEventListener('click', function () {
      TCO.bus.emit('article:goto', { index: TCO.state.chapterIndex + 1 });
    });
    TCO.bus.on('article:change', function (payload) {
      syncChapter(payload.index);
    });

    /* ---------- 查找跳页：原地切换为输入框，输入 1–6 回车跳转 ---------- */
    function openJump() {
      jumpBtn.hidden = true;
      jumpForm.hidden = false;
      jumpInput.value = '';
      jumpInput.focus();
    }
    function closeJump() {
      jumpForm.hidden = true;
      jumpBtn.hidden = false;
    }
    jumpBtn.addEventListener('click', openJump);
    jumpForm.addEventListener('submit', function (event) {
      event.preventDefault();
      const value = Number(jumpInput.value.trim());
      if (value >= 1 && value <= data.chapters.length) {
        TCO.bus.emit('article:goto', { index: value - 1 });
        closeJump();
        jumpBtn.focus();
      } else {
        jumpInput.value = '';
        jumpInput.focus();
      }
    });
    jumpInput.addEventListener('keydown', function (event) {
      if (event.key === 'Escape') {
        event.preventDefault();
        closeJump();
        jumpBtn.focus();
      }
    });
    jumpInput.addEventListener('blur', function () {
      // 延迟关闭，避免点击提交前先失焦
      window.setTimeout(function () {
        if (document.activeElement !== jumpInput) closeJump();
      }, 120);
    });

    /* ---------- 收藏 / 书签 / 返回顶部 ---------- */
    function syncFav() {
      const on = TCO.state.favorited;
      favBtn.classList.toggle('is-active', on);
      favBtn.setAttribute('aria-pressed', String(on));
      favBtn.setAttribute('aria-label', on ? '取消收藏本作品' : '收藏本作品');
    }
    function syncBook() {
      const on = TCO.state.bookmarked;
      bookBtn.classList.toggle('is-active', on);
      bookBtn.setAttribute('aria-pressed', String(on));
      bookBtn.setAttribute('aria-label', on ? '移除书签' : '加入书签');
    }
    favBtn.addEventListener('click', function () {
      TCO.state.favorited = !TCO.state.favorited;
      ui.storage.set('tco:favorited', TCO.state.favorited);
      syncFav();
      TCO.bus.emit('favorite:change', { favorited: TCO.state.favorited });
    });
    bookBtn.addEventListener('click', function () {
      TCO.state.bookmarked = !TCO.state.bookmarked;
      ui.storage.set('tco:bookmarked', TCO.state.bookmarked);
      syncBook();
    });
    upBtn.addEventListener('click', function () {
      const reduce = window.matchMedia('(prefers-reduced-motion: reduce)').matches;
      window.scrollTo({ top: 0, behavior: reduce ? 'auto' : 'smooth' });
    });

    syncChapter(TCO.state.chapterIndex);
    syncFav();
    syncBook();
  };
})(window.TCO = window.TCO || {});

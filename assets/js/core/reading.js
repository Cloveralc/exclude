/**
 * 阅读度量（左侧「本节统计」与右侧「总读进度」的唯一数据源）
 * - 字数：当前章节正文的非空白字符数（含标点）
 * - 预估阅读时间：字数 ÷ 300 字/分钟，向上取整，最少 1 min
 * - 章节阅读进度：当前章节卡片在视口中滚过的比例
 *     0%   = 卡片顶部到达视口顶部；100% = 卡片底部到达视口底部
 *     窄屏时章节短于视口，按已露出视口的比例计算
 * - 已读章节：章节进度达到 100% 时记为已读（持久化到 localStorage）；
 *   右侧「总读进度」= 已读章节数 ÷ 章节总数
 */
(function (TCO) {
  'use strict';

  const CHARS_PER_MINUTE = 300;   // 中文默读估算速度（字/分钟），可按需调整
  const READ_THRESHOLD = 0.9995;  // 达到该进度视为读完当前章节
  const JUMP_OFFSET = 100;        // 切换章节后卡片顶部距视口顶部的距离（避开导航）
  const STORAGE_KEY = 'tco:read-chapters:v2'; // v2：分节改为整本小说解析结果

  let articleEl = null;
  let rafId = 0;
  let lastPercent = -1;

  function clamp01(value) {
    return Math.max(0, Math.min(1, value));
  }

  function chapterText(chapter) {
    if (!chapter) return '';
    if (Array.isArray(chapter.lines)) {
      return chapter.lines.map(function (group) { return group.join(''); }).join('');
    }
    return (chapter.paragraphs || []).join('');
  }

  function charCount(chapter) {
    return chapterText(chapter).replace(/\s+/g, '').length;
  }

  function minutes(chars) {
    return Math.max(1, Math.ceil(chars / CHARS_PER_MINUTE));
  }

  function minutesText(chars) {
    return minutes(chars) + ' min';
  }

  function percentOf(progress) {
    return Math.round(clamp01(progress) * 1000) / 10;
  }

  function percentText(progress) {
    return percentOf(progress).toFixed(1) + '%';
  }

  function totalChapters() {
    return TCO.data.article.chapters.length;
  }

  function readList() {
    if (!Array.isArray(TCO.state.readChapters)) TCO.state.readChapters = [];
    return TCO.state.readChapters;
  }

  function readPercent() {
    return readList().length / totalChapters() * 100;
  }

  function readPercentText() {
    return (Math.round(readPercent() * 10) / 10).toFixed(1) + '%';
  }

  /* 当前章节阅读进度（0–1），完全由页面滚动位置决定
   * - 章节高于视口：卡片顶部到达视口顶部为 0%，卡片底部到达视口底部为 100%
   * - 章节短于视口：卡片顶部到达视口顶部为 0%，卡片底部越过视口顶部为 100%
   */
  function computeProgress() {
    if (!articleEl) return 0;
    const vh = window.innerHeight || document.documentElement.clientHeight;
    const scrollY = window.scrollY || window.pageYOffset || 0;
    const rect = articleEl.getBoundingClientRect();
    const top = rect.top + scrollY;
    const height = rect.height;
    if (!height) return 0;
    const span = height > vh ? height - vh : height;
    return clamp01((scrollY - top) / Math.max(1, span));
  }

  function publish(progress, force) {
    const value = clamp01(progress);
    TCO.state.readingProgress = value;
    const percent = percentOf(value);
    if (!force && percent === lastPercent) return;
    lastPercent = percent;
    TCO.bus.emit('reading:progress', {
      progress: value,
      percent: percent,
      text: percentText(value)
    });
  }

  function markRead(index) {
    const list = readList();
    if (list.indexOf(index) !== -1) return;
    list.push(index);
    list.sort(function (a, b) { return a - b; });
    TCO.ui.storage.set(STORAGE_KEY, list);
    TCO.bus.emit('reading:read', {
      index: index,
      read: list.slice(),
      percent: readPercent(),
      text: readPercentText()
    });
  }

  function measure() {
    rafId = 0;
    const progress = computeProgress();
    publish(progress, false);
    if (progress >= READ_THRESHOLD) markRead(TCO.state.chapterIndex);
  }

  function scheduleMeasure() {
    if (rafId) return;
    rafId = window.requestAnimationFrame(measure);
  }

  /* 切换章节：回到章节开头（卡片顶部位于视口上方 JUMP_OFFSET 处），进度归零 */
  function jumpToChapter() {
    if (!articleEl) return;
    const scrollY = window.scrollY || window.pageYOffset || 0;
    const top = articleEl.getBoundingClientRect().top + scrollY;
    window.scrollTo({ top: Math.max(0, top - JUMP_OFFSET), behavior: 'auto' });
    publish(0, true);
    scheduleMeasure();
  }

  function bind(el) {
    if (!el || articleEl) return;
    articleEl = el;
    window.addEventListener('scroll', scheduleMeasure, { passive: true });
    window.addEventListener('resize', scheduleMeasure);
    window.addEventListener('load', scheduleMeasure);
    if (typeof ResizeObserver === 'function') {
      new ResizeObserver(scheduleMeasure).observe(articleEl);
    }
    TCO.bus.on('article:change', function () {
      publish(0, true);
      scheduleMeasure();
    });
    measure();
  }

  TCO.reading = {
    charsPerMinute: CHARS_PER_MINUTE,
    charCount: charCount,
    minutes: minutes,
    minutesText: minutesText,
    percentOf: percentOf,
    percentText: percentText,
    computeProgress: computeProgress,
    readPercent: readPercent,
    readPercentText: readPercentText,
    isRead: function (index) { return readList().indexOf(index) !== -1; },
    bind: bind,
    jumpToChapter: jumpToChapter
  };
})(window.TCO = window.TCO || {});

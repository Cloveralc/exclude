/**
 * 右栏全文统计卡：六项统计 + 总读进度环 + 发布日期
 * - 收藏数跟随左栏收藏按钮状态实时变化
 * - 总读进度 = 已读章节数 ÷ 章节总数（章节读完时由 core/reading.js 发出 reading:read）
 */
(function (TCO) {
  'use strict';

  TCO.components = TCO.components || {};

  TCO.components['stats-card'] = function (slot) {
    const data = TCO.data.sidebar.stats;
    const ui = TCO.ui;
    const reading = TCO.reading;
    const readPercent = reading.readPercent();
    const readText = reading.readPercentText();

    slot.innerHTML =
      '<section class="stats-card card" aria-labelledby="stats-card-title">' +
      '<h2 class="stats-card__title">' +
      ui.icon('stats-total') +
      '<span id="stats-card-title">' + ui.esc(data.title) + '</span>' +
      '</h2>' +
      '<ul class="stats-list">' +
      data.rows.map(function (row) {
        return (
          '<li class="stats-row"' + (row.key ? ' data-stat-row="' + ui.esc(row.key) + '"' : '') + '>' +
          '<span class="stats-row__icon">' + ui.icon(row.icon) + '</span>' +
          '<span class="stats-row__label">' + ui.esc(row.label) + '</span>' +
          '<span class="stats-row__value">' + ui.esc(row.value) + '</span>' +
          '</li>'
        );
      }).join('') +
      '</ul>' +
      '<ul class="stats-extra">' +
      '<li class="stats-row stats-row--progress">' +
      '<span class="stats-row__icon">' + ui.icon(data.progress.icon) + '</span>' +
      '<span class="stats-row__label">' + ui.esc(data.progress.label) + '</span>' +
      '<span class="stats-row__ring" data-role="read-ring">' + ui.ring(readPercent, 18, 2) + '</span>' +
      '<span class="stats-row__value" data-role="read-value">' + ui.esc(readText) + '</span>' +
      '</li>' +
      '<li class="stats-row">' +
      '<span class="stats-row__icon">' + ui.icon(data.date.icon) + '</span>' +
      '<span class="stats-row__label">' + ui.esc(data.date.label) + '</span>' +
      '<span class="stats-row__value">' + ui.esc(data.date.value) + '</span>' +
      '</li>' +
      '</ul>' +
      '</section>';

    /* ---------- 总读进度：按已阅读章节计算 ---------- */
    const readValue = slot.querySelector('[data-role="read-value"]');
    const readRing = slot.querySelector('[data-role="read-ring"]');
    function syncReadProgress(percent) {
      if (readValue) readValue.textContent = (Math.round(percent * 10) / 10).toFixed(1) + '%';
      if (readRing) readRing.innerHTML = ui.ring(percent, 18, 2);
    }
    TCO.bus.on('reading:read', function (payload) {
      syncReadProgress(payload.percent);
    });

    const favRow = slot.querySelector('[data-stat-row="favorites"] .stats-row__value');
    function syncFavorites(favorited) {
      if (favRow) favRow.textContent = String(345 + (favorited ? 1 : 0));
    }
    TCO.bus.on('favorite:change', function (payload) {
      syncFavorites(payload.favorited);
    });
    syncFavorites(TCO.state.favorited);
  };
})(window.TCO = window.TCO || {});

/**
 * 侧栏作品信息卡：贡献者 / 分支 / 收藏数 / 发布日期
 * 收藏数初始化时读取本机收藏状态（345 或 346），并监听 favoritechange 同步。
 */
(function (TCO) {
  'use strict';

  TCO.components = TCO.components || {};

  TCO.components['info-card'] = function (slot) {
    const ui = TCO.ui;
    const data = TCO.data.sidebar;
    const FAV_KEY = 'tco:favorited';

    slot.innerHTML =
      '<section class="info-card surface" aria-label="作品数据">' +
      '<div class="info-row info-row--contributor">' +
      '<span class="info-row__slot">' +
      ui.icon('contributor') +
      '</span>' +
      '<span class="info-row__label">贡献者</span>' +
      '<img class="info-row__avatar" src="' +
      ui.esc(data.contributor.avatar) +
      '" alt="" width="30" height="30">' +
      '<span class="info-row__name" title="' +
      ui.esc(data.contributor.full) +
      '">' +
      ui.esc(data.contributor.display) +
      '</span>' +
      '</div>' +
      '<div class="info-row info-row--branch">' +
      '<span class="info-row__slot">' +
      ui.icon('branch') +
      '</span>' +
      '<span class="info-row__label">分支</span>' +
      '<span class="info-row__value">' +
      ui.esc(data.branches) +
      '</span>' +
      '</div>' +
      '<div class="info-row info-row--favorite">' +
      '<span class="info-row__slot">' +
      ui.icon('star') +
      '</span>' +
      '<span class="info-row__label">收藏数</span>' +
      '<span class="info-row__value" data-role="favorite-count" aria-live="polite"></span>' +
      '</div>' +
      '<div class="info-row info-row--date">' +
      '<span class="info-row__slot">' +
      ui.icon('calendar') +
      '</span>' +
      '<span class="info-row__label">发布日期</span>' +
      '<span class="info-row__value">' +
      ui.esc(data.publishDate) +
      '</span>' +
      '</div>' +
      '</section>';

    const countEl = slot.querySelector('[data-role="favorite-count"]');

    function paint() {
      const favorited = Boolean(ui.storage.get(FAV_KEY, false));
      countEl.textContent = (data.favorites + (favorited ? 1 : 0)) + ' 收藏';
    }

    paint();
    TCO.bus.on('favoritechange', function (detail) {
      const favorited = detail && typeof detail.favorited === 'boolean' ? detail.favorited : Boolean(ui.storage.get(FAV_KEY, false));
      countEl.textContent = (data.favorites + (favorited ? 1 : 0)) + ' 收藏';
      if (!ui.prefersReducedMotion() && typeof countEl.animate === 'function') {
        countEl.animate(
          [
            { opacity: 0.35, transform: 'translateY(-3px)' },
            { opacity: 1, transform: 'translateY(0)' }
          ],
          { duration: 220, easing: 'ease-out' }
        );
      }
    });
  };
})(window.TCO = window.TCO || {});

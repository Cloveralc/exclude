/**
 * 右栏贡献者卡片
 */
(function (TCO) {
  'use strict';

  TCO.components = TCO.components || {};

  TCO.components.contributor = function (slot) {
    const data = TCO.data.sidebar.contributor;
    const ui = TCO.ui;

    slot.innerHTML =
      '<section class="contributor-card card" aria-label="贡献者">' +
      ui.icon('contributor') +
      '<span class="contributor-card__label">' + ui.esc(data.label) + '</span>' +
      '<img class="contributor-card__avatar" src="' + ui.esc(data.avatar) + '" alt="' + ui.esc(data.full) + ' 的头像" width="30" height="30" loading="lazy" decoding="async">' +
      '<span class="contributor-card__name" title="' + ui.esc(data.full) + '">' + ui.esc(data.display) + '</span>' +
      '</section>';
  };
})(window.TCO = window.TCO || {});

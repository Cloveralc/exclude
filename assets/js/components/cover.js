/**
 * 右侧封面卡片（叠层 + 当前图 + 图集入口）
 * 主图当前张与图集弹层通过 bus「gallerychange」保持同步。
 */
(function (TCO) {
  'use strict';

  TCO.components = TCO.components || {};

  TCO.components.cover = function (slot) {
    const ui = TCO.ui;
    const data = TCO.data.covers;
    const total = data.slides.length;
    let current = 0;

    slot.innerHTML =
      '<div class="cover-stack">' +
      '<div class="cover-card cover-card--back cover-card--far" aria-hidden="true"></div>' +
      '<div class="cover-card cover-card--back cover-card--near" aria-hidden="true"></div>' +
      '<article class="cover-card cover-card--front surface" aria-label="封面图集">' +
      '<img class="cover-card__avatar" src="' +
      ui.esc(TCO.data.sidebar.contributor.avatar) +
      '" alt="" width="39" height="39">' +
      '<div class="cover-card__photo">' +
      '<button class="cover-card__open" type="button" data-action="open-gallery">' +
      '<img class="cover-card__img" data-role="cover-img" src="' +
      ui.esc(data.slides[0].src) +
      '" alt="' +
      ui.esc(data.slides[0].alt) +
      '" width="260" height="354" loading="eager" decoding="sync">' +
      '</button>' +
      '<span class="cover-card__badge" data-role="cover-count" aria-hidden="true">1/' +
      total +
      '</span>' +
      '<button class="cover-card__expand" type="button" data-action="open-gallery" aria-label="全屏查看封面" title="查看大图">' +
      ui.icon('expand') +
      '</button>' +
      '</div>' +
      '<div class="cover-card__foot">' +
      '<p class="cover-card__caption">' +
      '<span class="cover-card__label">' +
      ui.esc(data.label) +
      '</span>' +
      '<span class="cover-card__title">' +
      ui.esc(data.title) +
      '</span>' +
      '</p>' +
      '</div>' +
      '<button class="cover-card__arrow" type="button" data-action="open-gallery" aria-label="打开封面图集，共 ' +
      total +
      ' 张" title="打开封面图集">' +
      ui.icon('cover-arrow') +
      '</button>' +
      '</article>' +
      '</div>';

    const img = slot.querySelector('[data-role="cover-img"]');
    const badge = slot.querySelector('[data-role="cover-count"]');
    const openBtn = slot.querySelector('.cover-card__open');

    function paint() {
      const slide = data.slides[current];
      const useSource = Boolean(slide.source);
      img.src = useSource ? slide.source : slide.src;
      img.alt = slide.alt;
      img.classList.toggle('cover-card__img--source', useSource);
      badge.textContent = current + 1 + '/' + total;
      openBtn.setAttribute('aria-label', '查看大图：' + slide.alt + '（第 ' + (current + 1) + ' 张，共 ' + total + ' 张）');
    }

    slot.addEventListener('click', function (event) {
      const trigger = event.target.closest('[data-action="open-gallery"]');
      if (!trigger) return;
      if (TCO.gallery && typeof TCO.gallery.open === 'function') {
        TCO.gallery.open(current);
      }
    });

    TCO.bus.on('gallerychange', function (detail) {
      if (!detail || typeof detail.index !== 'number') return;
      current = Math.max(0, Math.min(total - 1, detail.index));
      paint();
    });

    paint();
  };
})(window.TCO = window.TCO || {});

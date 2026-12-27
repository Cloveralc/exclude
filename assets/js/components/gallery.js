/**
 * 封面图集弹层
 * - 5 张取景，左右切换（按钮 / 方向键 / 缩略图）
 * - 关闭后主封面保持当前张（通过 gallerychange 同步）
 */
(function (TCO) {
  'use strict';

  TCO.components = TCO.components || {};

  TCO.components.gallery = function (slot) {
    const ui = TCO.ui;
    const data = TCO.data.covers;
    const slides = data.slides;
    const total = slides.length;
    let index = 0;
    let opener = null;

    slot.innerHTML =
      '<dialog class="gallery" data-role="gallery-dialog" aria-labelledby="gallery-title">' +
      '<div class="gallery__panel">' +
      '<button class="gallery__close" type="button" data-action="close" aria-label="关闭封面图集" title="关闭">' +
      ui.icon('close') +
      '</button>' +
      '<div class="gallery__view">' +
      '<button class="gallery__nav gallery__nav--prev" type="button" data-action="prev" aria-label="上一张封面" title="上一张">' +
      ui.icon('chevron-left') +
      '</button>' +
      '<figure class="gallery__figure">' +
      '<img class="gallery__img" data-role="img" src="" alt="" width="780" height="1062" decoding="async">' +
      '</figure>' +
      '<button class="gallery__nav gallery__nav--next" type="button" data-action="next" aria-label="下一张封面" title="下一张">' +
      ui.icon('chevron-right') +
      '</button>' +
      '</div>' +
      '<aside class="gallery__side" aria-label="图集信息">' +
      '<p class="gallery__eyebrow">COVER · 封面图集</p>' +
      '<h2 class="gallery__title" id="gallery-title">许其少年时</h2>' +
      '<p class="gallery__caption" data-role="caption"></p>' +
      '<p class="gallery__count" data-role="count" aria-live="polite"></p>' +
      '<div class="gallery__thumbs" role="group" aria-label="选择封面">' +
      slides
        .map(function (slide, i) {
          return (
            '<button class="gallery__thumb" type="button" data-thumb="' +
            i +
            '" aria-label="查看第 ' +
            (i + 1) +
            ' 张：' +
            ui.esc(slide.caption) +
            '">' +
            '<img src="' +
            ui.esc(slide.src) +
            '" alt="" width="54" height="74" loading="lazy">' +
            '</button>'
          );
        })
        .join('') +
      '</div>' +
      '<p class="gallery__hint">← → 切换取景，Esc 关闭</p>' +
      '</aside>' +
      '</div>' +
      '</dialog>';

    const dialog = slot.querySelector('[data-role="gallery-dialog"]');
    const img = slot.querySelector('[data-role="img"]');
    const captionEl = slot.querySelector('[data-role="caption"]');
    const countEl = slot.querySelector('[data-role="count"]');
    const thumbs = Array.prototype.slice.call(slot.querySelectorAll('[data-thumb]'));

    function paint() {
      const slide = slides[index];
      img.src = slide.src;
      img.alt = slide.alt;
      captionEl.textContent = slide.caption;
      countEl.textContent = '第 ' + (index + 1) + ' 张 / 共 ' + total + ' 张';
      thumbs.forEach(function (thumb, i) {
        const active = i === index;
        thumb.classList.toggle('is-active', active);
        if (active) thumb.setAttribute('aria-current', 'true');
        else thumb.removeAttribute('aria-current');
      });
      TCO.bus.emit('gallerychange', { index: index });
    }

    function go(target) {
      index = (target + total) % total;
      paint();
    }

    function open(startIndex) {
      opener = document.activeElement;
      index = Math.max(0, Math.min(total - 1, Number(startIndex) || 0));
      paint();
      if (typeof dialog.showModal === 'function') {
        if (!dialog.open) dialog.showModal();
      } else {
        dialog.setAttribute('open', '');
      }
      document.body.classList.add('is-locked');
      const closeBtn = dialog.querySelector('[data-action="close"]');
      if (closeBtn) closeBtn.focus({ preventScroll: true });
    }

    function close() {
      if (dialog.open) dialog.close();
    }

    dialog.addEventListener('click', function (event) {
      if (event.target === dialog) {
        close();
        return;
      }
      const action = event.target.closest('[data-action]');
      if (action && dialog.contains(action)) {
        const name = action.getAttribute('data-action');
        if (name === 'close') close();
        if (name === 'prev') go(index - 1);
        if (name === 'next') go(index + 1);
        return;
      }
      const thumb = event.target.closest('[data-thumb]');
      if (thumb) go(Number(thumb.getAttribute('data-thumb')) || 0);
    });

    dialog.addEventListener('keydown', function (event) {
      if (event.key === 'ArrowLeft') {
        event.preventDefault();
        go(index - 1);
      } else if (event.key === 'ArrowRight') {
        event.preventDefault();
        go(index + 1);
      }
    });

    dialog.addEventListener('close', function () {
      document.body.classList.remove('is-locked');
      if (opener && typeof opener.focus === 'function' && document.contains(opener)) {
        opener.focus({ preventScroll: true });
      }
      opener = null;
    });

    TCO.gallery = { open: open, close: close };
  };
})(window.TCO = window.TCO || {});

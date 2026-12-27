/**
 * 右栏封面叠层卡
 * - 三层卡片（前 / 中 / 后）向右错位 12px；主卡内为 267 × 354 的封面照片窗口与底部说明。
 * - 第一张使用设计稿内嵌原图按 (294.587 × 386.333, 偏移 -20.38 / -16.65) 裁切，与设计稿逐像素一致；
 *   其余 4 张为同一原图的取景裁切，可通过右下箭头切换，徽标同步 1/5 → 5/5。
 * - 左下展开按钮在新窗口打开当前照片原图。
 */
(function (TCO) {
  'use strict';

  TCO.components = TCO.components || {};

  TCO.components.cover = function (slot) {
    const data = TCO.data.sidebar.covers;
    const author = TCO.data.sidebar.contributor;
    const ui = TCO.ui;
    let index = 0;

    slot.innerHTML =
      '<section class="cover-stack" aria-label="作品封面">' +
      '<span class="cover-stack__layer cover-stack__layer--back2 card" aria-hidden="true"></span>' +
      '<span class="cover-stack__layer cover-stack__layer--back1 card" aria-hidden="true"></span>' +
      '<div class="cover-card card">' +
      '<div class="cover-card__media">' +
      '<img class="cover-card__img" data-role="cover-img" alt="" width="294" height="386" loading="eager" decoding="sync">' +
      '<button class="cover-card__expand" type="button" data-action="expand" aria-label="在新窗口查看封面原图">' +
      ui.icon('expand') +
      '</button>' +
      '<span class="cover-card__badge"><span class="sr-only">第 </span><span data-role="cover-count">1/5</span><span class="sr-only"> 张</span></span>' +
      '</div>' +
      '<span class="cover-card__avatar"><img src="' + ui.esc(author.avatar) + '" alt="' + ui.esc(author.full) + ' 的头像" width="42" height="43"></span>' +
      '<span class="cover-card__label">' + ui.esc(data.label) + '</span>' +
      '<span class="cover-card__title">' + ui.esc(data.title) + '</span>' +
      '<button class="cover-card__next" type="button" data-action="next-cover" aria-label="下一张封面">' +
      ui.icon('cover-next') +
      '</button>' +
      '</div>' +
      '</section>';

    const img = slot.querySelector('[data-role="cover-img"]');
    const count = slot.querySelector('[data-role="cover-count"]');
    const next = slot.querySelector('[data-action="next-cover"]');
    const expand = slot.querySelector('[data-action="expand"]');

    function render() {
      const slide = data.slides[index];
      const useSource = Boolean(slide.source);
      img.classList.toggle('cover-card__img--source', useSource);
      img.src = useSource ? slide.source : slide.src;
      img.alt = slide.alt;
      count.textContent = index + 1 + '/' + data.slides.length;
      slot.querySelector('.cover-stack').setAttribute(
        'aria-label',
        '作品封面：' + slide.caption + '（' + (index + 1) + '/' + data.slides.length + '）'
      );
    }

    next.addEventListener('click', function () {
      index = (index + 1) % data.slides.length;
      render();
    });
    expand.addEventListener('click', function () {
      const target = data.slides[index].source || data.slides[index].src;
      window.open(target, '_blank', 'noopener');
    });

    render();
  };
})(window.TCO = window.TCO || {});

/**
 * 页脚玻璃面板：品牌、简介、四组栏目（FW 古典宋）、版权、MITNC 徽章、致谢
 * 文字与坐标来自设计稿；页面底部的水印装饰在 index.html 中以独立 SVG 资源引入。
 */
(function (TCO) {
  'use strict';

  TCO.components = TCO.components || {};

  TCO.components.footer = function (slot) {
    const data = TCO.data.footer;
    const ui = TCO.ui;

    const columns = data.columns.map(function (col) {
      const id = col.key === 'academic' ? 'footer-academic' : 'footer-' + col.key;
      const links = col.links.map(function (link) {
        const item = typeof link === 'string' ? { label: link, href: '#' + id } : link;
        let liId = '';
        if (item.href === '#top') liId = ' id="footer-the-cover"';
        else if (item.href === '#footer-community') liId = ' id="footer-community"';
        else if (item.href === '#footer-join') liId = ' id="footer-join"';
        return '<li' + liId + '><a class="footer-col__link" href="' + ui.esc(item.href) + '">' + ui.esc(item.label) + '</a></li>';
      }).join('');
      return (
        '<div class="footer-col footer-col--' + ui.esc(col.key) + '" id="' + id + '">' +
        '<h2 class="footer-col__title">' + ui.icon(col.icon) + '<span>' + ui.esc(col.title) + '</span></h2>' +
        '<ul class="footer-col__list">' + links + '</ul>' +
        '</div>'
      );
    }).join('');

    slot.innerHTML =
      '<div class="footer-card">' +
      '<div class="footer-brand">' +
      '<span class="footer-brand__logo" aria-hidden="true">' + ui.icon('site-logo') + '</span>' +
      '<span class="footer-brand__name">' + ui.esc(data.brand) + '</span>' +
      '</div>' +
      '<p class="footer-desc">' + data.description.map(function (line) { return '<span class="footer-desc__line">' + ui.esc(line) + '</span>'; }).join('') + '</p>' +
      '<p class="footer-copy">' + ui.esc(data.copyright) + '</p>' +
      '<nav class="footer-cols" aria-label="页脚导航">' + columns + '</nav>' +
      '<div class="footer-bottom">' +
      '<span class="footer-badge">' + ui.esc(data.badge) + '</span>' +
      '<p class="footer-thanks">' + ui.esc(data.thanks) + '</p>' +
      '</div>' +
      '</div>';
  };
})(window.TCO = window.TCO || {});

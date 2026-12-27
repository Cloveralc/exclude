/**
 * 阅读卡片
 * - 按数据渲染当前页（序言 / 旧夏 / 灯下 / 归途），总页数仍显示 /56
 * - 上一页 / 下一页切换章节，派发 pagechange 供评论区同步「# 章节名」
 * - 支持外部通过 bus：「article:goto」跳转到指定试读页
 */
(function (TCO) {
  'use strict';

  TCO.components = TCO.components || {};

  TCO.components.article = function (slot) {
    const ui = TCO.ui;
    const data = TCO.data.article;
    const pages = data.pages;
    let index = 0;

    slot.innerHTML =
      '<article class="article-card" aria-labelledby="article-heading">' +
      '<div class="article-meta" role="group" aria-label="阅读信息">' +
      '<span class="article-meta__item article-meta__item--pages">' +
      ui.icon('meta-book', 'article-meta__icon article-meta__icon--book') +
      '<span data-role="pages"></span>' +
      '</span>' +
      '<span class="article-meta__item article-meta__item--time">' +
      ui.icon('meta-clock', 'article-meta__icon article-meta__icon--clock') +
      '<span>' +
      ui.esc(data.meta.minutes) +
      '</span>' +
      '</span>' +
      '<span class="article-meta__item article-meta__item--stat">' +
      ui.icon('meta-char', 'article-meta__icon article-meta__icon--char') +
      '<span>' +
      ui.esc(data.meta.stat) +
      '</span>' +
      '</span>' +
      '<span class="article-meta__item article-meta__item--author">' +
      ui.icon('meta-pen', 'article-meta__icon article-meta__icon--pen') +
      '<span>' +
      ui.esc(data.meta.author) +
      '</span>' +
      '</span>' +
      '</div>' +
      '<div class="article-content" data-role="content">' +
      '<div class="article-heading">' +
      ui.icon('hash', 'article-heading__hash') +
      '<h2 id="article-heading" data-role="heading"></h2>' +
      '</div>' +
      '<div class="article-body" data-role="body"></div>' +
      '</div>' +
      '<button class="article-pager article-pager--prev" type="button" data-action="prev" aria-label="上一页" title="上一页">' +
      ui.icon('pager-prev') +
      '</button>' +
      '<button class="article-pager article-pager--next" type="button" data-action="next" aria-label="下一页" title="下一页">' +
      ui.icon('pager-next') +
      '</button>' +
      '<p class="sr-only" role="status" aria-live="polite" data-role="status"></p>' +
      '</article>';

    const card = slot.querySelector('.article-card');
    const content = slot.querySelector('[data-role="content"]');
    const heading = slot.querySelector('[data-role="heading"]');
    const body = slot.querySelector('[data-role="body"]');
    const pagesEl = slot.querySelector('[data-role="pages"]');
    const prevBtn = slot.querySelector('[data-action="prev"]');
    const nextBtn = slot.querySelector('[data-action="next"]');
    const statusEl = slot.querySelector('[data-role="status"]');

    function pageNumber(position) {
      return ui.pad2(position + 1) + '/' + data.totalPages;
    }

    function renderBody(page) {
      if (page.lines) {
        body.classList.add('article-body--lines');
        body.innerHTML = page.lines
          .map(function (line) {
            return '<span class="article-body__line">' + ui.esc(line) + '</span>';
          })
          .join('');
      } else {
        body.classList.remove('article-body--lines');
        body.innerHTML = page.paragraphs
          .map(function (paragraph) {
            return '<p class="article-body__para">' + ui.esc(paragraph) + '</p>';
          })
          .join('');
      }
    }

    function render(animate) {
      const page = pages[index];
      pagesEl.textContent = pageNumber(index);
      heading.textContent = page.title;
      renderBody(page);
      prevBtn.disabled = index === 0;
      prevBtn.setAttribute('aria-disabled', String(index === 0));
      card.setAttribute('aria-label', '正文：' + page.title);
      statusEl.textContent = '第 ' + (index + 1) + ' 页，共 ' + data.totalPages + ' 页：' + page.title;

      if (animate && !ui.prefersReducedMotion() && typeof content.animate === 'function') {
        content.animate(
          [
            { opacity: 0, transform: 'translateY(6px)' },
            { opacity: 1, transform: 'translateY(0)' }
          ],
          { duration: 220, easing: 'cubic-bezier(0.22, 0.61, 0.36, 1)' }
        );
      }
    }

    function go(target, options) {
      const opts = options || {};
      if (target < 0) return false;
      if (target >= pages.length) {
        TCO.bus.emit('toast', {
          message: '试读章节已读完，完整作品共 ' + data.totalPages + ' 页'
        });
        return false;
      }
      const changed = target !== index;
      index = target;
      render(changed);
      if (changed || opts.force) {
        TCO.bus.emit('pagechange', {
          index: index,
          title: pages[index].title,
          total: pages.length
        });
      }
      return true;
    }

    prevBtn.addEventListener('click', function () {
      go(index - 1);
    });
    nextBtn.addEventListener('click', function () {
      go(index + 1);
    });
    TCO.bus.on('article:goto', function (detail) {
      if (!detail) return;
      go(Number(detail.index) || 0);
    });

    render(false);
  };
})(window.TCO = window.TCO || {});

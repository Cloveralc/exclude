/**
 * 阅读卡：标题、署名、分隔线、章节标题与正文
 * - 正文来自整本小说解析出的分节数据（data/article.js → core/novel.js）：每节按自然段渲染为 <p>。
 * - 章节标题：序号（chapter.no）+ 标题（chapter.headingTitle，可为空，如「49. 我们结婚吧」「5.」）。
 * - 单字不成行（避孤字）：排版后用 Range 从段尾向前测量行盒（只量末行与上一行末尾，长章节也很快），
 *   若末行实字（标点不计）少于 2 个，就在前一个实字前插入 <br data-widow> 把它带到末行；
 *   章节切换、字体就绪、宽度变化（ResizeObserver）时清除旧断点并重算。
 */
(function (TCO) {
  'use strict';

  TCO.components = TCO.components || {};

  // 空白与标点：不计入「实字」，也不能作为新末行的开头
  const PUNCT = /[\s，。、；：？！“”‘’（）【】《》〈〉「」『』…—·,.!?;:'"()\[\]{}<>\/\\|-]/;

  function nonPunctCount(text) {
    let count = 0;
    for (let i = 0; i < text.length; i++) {
      if (!PUNCT.test(text.charAt(i))) count++;
    }
    return count;
  }

  TCO.components.article = function (slot) {
    const data = TCO.data.article;
    const ui = TCO.ui;

    slot.innerHTML =
      '<header class="article-head">' +
      '<h1 class="article-title" id="work-title">' + ui.esc(data.workTitle) + '</h1>' +
      '<p class="article-byline">' +
      ui.icon('byline-pen') +
      '<span>' + ui.esc(data.author) + '</span>' +
      '</p>' +
      '</header>' +
      '<div class="article-content">' +
      '<h2 class="article-heading" id="article-heading">' +
      '<span class="article-heading__no" data-role="chapter-no"></span>' +
      '<span class="article-heading__title" data-role="chapter-title"></span>' +
      '</h2>' +
      '<div class="article-prose" data-role="prose"></div>' +
      '</div>';

    const noEl = slot.querySelector('[data-role="chapter-no"]');
    const titleEl = slot.querySelector('[data-role="chapter-title"]');
    const proseEl = slot.querySelector('[data-role="prose"]');

    function renderProse(chapter) {
      return (chapter.paragraphs || [])
        .map(function (text) {
          return '<p>' + ui.esc(text) + '</p>';
        })
        .join('');
    }

    /* ---------- 单字不成行：避孤字 ---------- */
    function clearWidowBreaks() {
      Array.prototype.forEach.call(proseEl.querySelectorAll('br[data-widow]'), function (br) {
        const parent = br.parentNode;
        parent.removeChild(br);
        parent.normalize();
      });
    }

    function textNodesOf(p) {
      const nodes = [];
      const walker = document.createTreeWalker(p, NodeFilter.SHOW_TEXT);
      let node;
      while ((node = walker.nextNode())) nodes.push(node);
      return nodes;
    }

    function rectOfChar(node, index) {
      const range = document.createRange();
      range.setStart(node, index);
      range.setEnd(node, index + 1);
      const rect = range.getClientRects()[0];
      return rect ? { left: rect.left, top: rect.top } : null;
    }

    /* 从段尾向前测量（不比较 top：标点 / 引号可能回退到其他字体，行盒顶边与汉字不同）：
     * 1) 用「左边界是否继续向左」判断同一视觉行，收集末行文字；
     * 2) 若末行实字（标点不计）少于 2 个，继续向前数实字，凑够 2 个时所在的实字即新末行起点。
     * 返回 { multiLine, lastLine, cut }；cut 为 null 表示无需调整。 */
    function scanTail(p) {
      const nodes = textNodesOf(p);
      let started = false;
      let prevLeft = 0;
      let lastLine = '';
      let crossed = false;
      let need = 0;

      for (let n = nodes.length - 1; n >= 0; n--) {
        const node = nodes[n];
        const text = node.textContent;
        for (let i = text.length - 1; i >= 0; i--) {
          const ch = text.charAt(i);
          if (/\s/.test(ch)) continue;
          const rect = rectOfChar(node, i);
          if (!rect) continue;
          if (!started) {
            started = true;
            prevLeft = rect.left;
            lastLine = ch;
            continue;
          }
          if (!crossed && rect.left < prevLeft - 2) {
            // 同一末行：向左回走时 left 逐个字符减小
            prevLeft = rect.left;
            lastLine = ch + lastLine;
            continue;
          }
          if (!crossed) {
            crossed = true;
            need = Math.max(0, 2 - nonPunctCount(lastLine));
            if (need === 0) return { multiLine: true, lastLine: lastLine, cut: null };
          }
          if (!PUNCT.test(ch)) {
            need -= 1;
            if (need <= 0) {
              return { multiLine: true, lastLine: lastLine, cut: { node: node, index: i } };
            }
          }
        }
      }
      return { multiLine: crossed, lastLine: lastLine, cut: null };
    }

    function fitWidows() {
      clearWidowBreaks();
      Array.prototype.forEach.call(proseEl.querySelectorAll('p'), function (p) {
        const tail = scanTail(p);
        if (!tail.multiLine || !tail.cut) return;
        const br = document.createElement('br');
        br.setAttribute('data-widow', '');
        br.setAttribute('aria-hidden', 'true');
        const after = tail.cut.node.splitText(tail.cut.index);
        after.parentNode.insertBefore(br, after);
      });
    }

    let fitRaf = 0;
    function scheduleFit() {
      if (fitRaf) return;
      fitRaf = window.requestAnimationFrame(function () {
        fitRaf = 0;
        fitWidows();
      });
    }
    window.addEventListener('resize', scheduleFit);
    if (document.fonts && document.fonts.ready) {
      document.fonts.ready.then(scheduleFit, scheduleFit);
    }
    if (typeof ResizeObserver === 'function') {
      let lastWidth = 0;
      new ResizeObserver(function (entries) {
        const width = entries[0].contentRect.width;
        if (Math.abs(width - lastWidth) > 0.5) {
          lastWidth = width;
          scheduleFit();
        }
      }).observe(proseEl);
    }

    function render() {
      const index = TCO.state.chapterIndex;
      const chapter = data.chapters[index];
      if (!chapter) return;
      noEl.textContent = chapter.no || '';
      titleEl.textContent = chapter.headingTitle || '';
      proseEl.innerHTML = renderProse(chapter);
      fitWidows();
      TCO.bus.emit('article:change', { index: index, chapter: chapter });
    }

    TCO.bus.on('article:goto', function (payload) {
      const next = Math.max(0, Math.min(data.chapters.length - 1, payload.index));
      if (next === TCO.state.chapterIndex) return;
      TCO.state.chapterIndex = next;
      render();
      // 跳转到新章节开头，阅读进度归零
      if (TCO.reading && TCO.reading.jumpToChapter) TCO.reading.jumpToChapter();
    });

    render();
  };
})(window.TCO = window.TCO || {});

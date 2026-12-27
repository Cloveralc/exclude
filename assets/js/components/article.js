/**
 * 阅读卡：标题、署名、分隔线、章节标题与正文
 * - 设计稿仅展示第 1 章「序言」；切换章节时替换章节标题与正文，并更新右侧评论区章节标签。
 * - 第 1 章使用显式断行（lines），窄屏时行内仍可自然换行。
 * - 单字不成行（避孤字）：
 *   · 显式断行章节（桌面）：渲染前对每个段落做 balanceLines，末行若只剩单字（可带标点），
 *     从上一行末尾借字到末行（2 个实字起、且不以标点开头），段落总文字不变；
 *   · 自然换行段落（第 2–6 章，以及 ≤700px 时第 1 章）：排版后用 Range 逐字测量行盒，
 *     若末行实字（不含标点）少于 2 个，在最近的前一个实字前插入 <br data-widow> 把它带到末行；
 *     章节切换、字体就绪、宽度变化（ResizeObserver）时重算。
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

  /* 显式断行：末行若只剩单字，从上一行末尾借字（不改变段落总文字） */
  function balanceLines(groups) {
    return groups.map(function (lines) {
      const out = lines.slice();
      let guard = 0;
      while (out.length > 1 && guard++ < 8) {
        const lastIndex = out.length - 1;
        const last = out[lastIndex];
        if (nonPunctCount(last) >= 2 && !PUNCT.test(last.charAt(0))) break;
        const prev = out[lastIndex - 1];
        if (!prev) break;
        out[lastIndex] = prev.slice(-1) + last;
        out[lastIndex - 1] = prev.slice(0, -1);
      }
      return out;
    });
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
      if (Array.isArray(chapter.lines)) {
        return balanceLines(chapter.lines)
          .map(function (group) {
            return '<p>' + group.map(function (line) {
              return '<span class="prose__line">' + ui.esc(line) + '</span>';
            }).join('') + '</p>';
          })
          .join('');
      }
      return (chapter.paragraphs || [])
        .map(function (text) {
          return '<p>' + ui.esc(text) + '</p>';
        })
        .join('');
    }

    /* ---------- 单字不成行：自然换行段落的避孤字 ---------- */
    function isExplicitLayout(p) {
      const span = p.querySelector('.prose__line');
      // 桌面显式断行（block）由 balanceLines 处理；≤700px 为 inline，参与自然换行测量
      return !!span && window.getComputedStyle(span).display !== 'inline';
    }

    function collectChars(p) {
      const chars = [];
      const walker = document.createTreeWalker(p, NodeFilter.SHOW_TEXT);
      let node;
      while ((node = walker.nextNode())) {
        const text = node.textContent;
        for (let i = 0; i < text.length; i++) {
          const ch = text.charAt(i);
          if (/\s/.test(ch)) continue;
          const range = document.createRange();
          range.setStart(node, i);
          range.setEnd(node, i + 1);
          const rect = range.getClientRects()[0];
          if (!rect) continue;
          chars.push({ node: node, index: i, ch: ch, top: rect.top });
        }
      }
      return chars;
    }

    function groupLines(chars) {
      const lines = [];
      chars.forEach(function (c) {
        const cur = lines[lines.length - 1];
        if (!cur || Math.abs(c.top - cur.top) > 4) lines.push({ top: c.top, chars: [c] });
        else cur.chars.push(c);
      });
      return lines;
    }

    function clearWidowBreaks() {
      Array.prototype.forEach.call(proseEl.querySelectorAll('br[data-widow]'), function (br) {
        const parent = br.parentNode;
        parent.removeChild(br);
        parent.normalize();
      });
    }

    function fitWidows() {
      clearWidowBreaks();
      Array.prototype.forEach.call(proseEl.querySelectorAll('p'), function (p) {
        if (isExplicitLayout(p)) return;
        for (let attempt = 0; attempt < 3; attempt++) {
          const chars = collectChars(p);
          if (chars.length < 2) return;
          const lines = groupLines(chars);
          if (lines.length < 2) return;
          const lastChars = lines[lines.length - 1].chars;
          const lastText = lastChars.map(function (c) { return c.ch; }).join('');
          if (nonPunctCount(lastText) >= 2) return; // 末行已有至少 2 个实字
          // 末行首字在整段字符序列里的下标；向前取最近的实字作为新末行起点（避免以标点开头）
          const start = chars.indexOf(lastChars[0]);
          let cut = start - 1;
          while (cut > 0 && PUNCT.test(chars[cut].ch)) cut--;
          if (cut < 0) return;
          const target = chars[cut];
          const br = document.createElement('br');
          br.setAttribute('data-widow', '');
          br.setAttribute('aria-hidden', 'true');
          const after = target.node.splitText(target.index);
          after.parentNode.insertBefore(br, after);
          // 继续下一轮复测：若末行原本全是标点，再借一个实字
        }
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
      noEl.textContent = chapter.no + '.';
      titleEl.textContent = chapter.title;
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

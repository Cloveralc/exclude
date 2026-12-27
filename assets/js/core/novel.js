/**
 * 小说原文分节解析器
 * 输入：assets/js/data/novel-text.js 中的整本原文（来自 assets/data/novel.txt）
 * 输出：{ totalChars, sections: [{ id, kind, no, headingTitle, label, listTitle, pageNo, paragraphs }] }
 *
 * 分节规则（与原文排版对应）：
 * - 首个「序言」→ 序言节
 * - 主文编号「1.」「2.」…「61.」（允许带标题，如「49.我们结婚吧」「29.(没错这章也是番外）」，最长 24 字且不含句末标点）
 *   紧跟的无标题短行「第X章…」并入标题（如「60.」+「第五十九章」）；仍无标题的章节不自拟标题，
 *   统一显示为「x.第x节」（x 为原文章节序号）
 * - 「碎碎念1」…「碎碎念13」→ 随笔节
 * - 「碎碎念N」之后重新从 1 开始的编号（文末「小片段」）→ 「小片段 N」
 * - 文末以「文止于此」开头的收尾段落 → 「后记」一节
 * - 其余非空行按自然段收入当前节（去掉首尾空白与全角缩进，不改动文字）
 */
(function (TCO) {
  'use strict';

  const NUMBERED = /^(\d{1,2})\s*[\.、．]\s*(.*)$/;
  const NOTES = /^碎碎念\s*(\d+)$/;
  const SUBTITLE = /^第[零一二三四五六七八九十百千0-9]+章(?:[（(][^）)]*[）)])?$/;
  const SENTENCE_PUNCT = /[。！？；…]/;

  function trimLine(line) {
    return line.replace(/^[\s\u3000]+/, '').replace(/[\s\u3000]+$/, '');
  }

  function pad2(n) {
    return n < 10 ? '0' + n : String(n);
  }

  /* 判断一行是否是主文/小片段编号标题；是则返回 { n, rest } */
  function numberedHeading(trimmed) {
    if (trimmed.length > 24) return null;
    const m = NUMBERED.exec(trimmed);
    if (!m) return null;
    const rest = m[2].trim();
    if (SENTENCE_PUNCT.test(rest)) return null;
    return { n: parseInt(m[1], 10), rest: rest };
  }

  function parse(text) {
    const lines = String(text == null ? '' : text)
      .replace(/^\ufeff/, '')
      .replace(/\r\n?/g, '\n')
      .split('\n');

    const raw = []; // 逐个节：{ kind, no, headingTitle, paragraphs }
    let cur = null;
    let phase = 'front'; // front → body → notes → extra
    let lastChapter = 0;
    let extraNo = 0;

    function start(kind, no, headingTitle, number) {
      cur = { kind: kind, no: no, headingTitle: headingTitle, number: number || 0, paragraphs: [] };
      raw.push(cur);
    }

    for (let i = 0; i < lines.length; i++) {
      const t = trimLine(lines[i]);
      if (!t) continue;

      if (t === '序言' && raw.length === 0) {
        start('preface', '', '序言');
        continue;
      }

      const notes = NOTES.exec(t);
      if (notes) {
        phase = 'notes';
        start('notes', '', '碎碎念' + notes[1]);
        continue;
      }

      const head = numberedHeading(t);
      if (head) {
        if (phase !== 'extra' && (lastChapter === 0 || head.n > lastChapter)) {
          phase = 'body';
          lastChapter = head.n;
          start('chapter', head.n + '.', head.rest, head.n);
          continue;
        }
        if (phase === 'notes' || phase === 'body' || phase === 'extra') {
          // 文末重新从 1 开始编号的小片段
          if (phase !== 'extra') {
            phase = 'extra';
            extraNo = 0;
          }
          extraNo += 1;
          start('extra', '', '小片段 ' + extraNo);
          continue;
        }
      }

      if (!cur) {
        // 文首极端情况：标题之前的内容单独成节
        start('preface', '', '序言');
      }

      // 末尾「文止于此……」独立为「后记」一节
      if (cur.kind === 'extra' && t.indexOf('文止于此') === 0) {
        start('afterword', '', '后记');
        cur.paragraphs.push(t);
        continue;
      }

      // 无标题章节紧跟的「第X章…」短行并入标题
      if (cur.kind === 'chapter' && !cur.headingTitle && cur.paragraphs.length === 0 &&
          t.length <= 20 && SUBTITLE.test(t)) {
        cur.headingTitle = t;
        continue;
      }

      cur.paragraphs.push(t);
    }

    const sections = raw.map(function (sec, index) {
      // 原文没有标题的编号章节不自拟标题：统一用「x.第x节」（x 为原文章节序号）
      let title = sec.headingTitle;
      if (sec.kind === 'chapter' && !title) title = '第' + sec.number + '节';
      const isNumbered = sec.kind === 'chapter';
      const label = isNumbered ? sec.no + title : title;
      let listTitle = title;
      if (!listTitle) listTitle = sec.no || ('第 ' + (index + 1) + ' 节');

      return {
        id: 'sec-' + pad2(index + 1),
        kind: sec.kind,
        no: sec.no,
        headingTitle: title,
        label: label,
        listTitle: listTitle,
        pageNo: pad2(index + 1),
        paragraphs: sec.paragraphs
      };
    });

    return { sections: sections };
  }

  TCO.novel = {
    parse: parse
  };
})(window.TCO = window.TCO || {});

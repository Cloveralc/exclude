/**
 * 文章数据：整本小说由 core/novel.js 从原文解析为分节数据。
 * - 原文：assets/js/data/novel-text.js（由 tools/build-novel-data.py 从 assets/data/novel.txt 生成）
 * - workTitle / author 沿用设计稿
 * - totalPages = 分节总数（左侧「本节统计」xx/N、右侧全文统计「总节数」）
 * - totalChars = 原文统一 LF 换行后的字符数（168,273，与设计稿「总字数」一致）
 * - chapters：每节含 no（序号，如「1.」）、headingTitle（标题，可为空）、label（评论标签）、
 *   listTitle（章节列表标题，无标题章节取首段预览）、pageNo（01…）、paragraphs（自然段数组）
 */
(function (TCO) {
  'use strict';

  TCO.data = TCO.data || {};

  const parsed = TCO.novel.parse(TCO.data.novelText || '');
  const meta = TCO.data.novelMeta || {};

  TCO.data.article = {
    workTitle: '许其少年时',
    author: 'Pickchiu-Q',
    totalPages: parsed.sections.length,
    totalChars: meta.totalChars || (TCO.data.novelText || '').length,
    chapters: parsed.sections
  };
})(window.TCO = window.TCO || {});

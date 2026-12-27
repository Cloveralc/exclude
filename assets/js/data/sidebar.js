/**
 * 侧栏数据：贡献者、全文统计、封面叠层
 * 封面图 1 使用设计稿内嵌原图 cover-source.jpg，并按 294.587 × 386.333 的缩放与偏移裁切；
 * 图 2–5 为同一原图的取景裁切（设计稿只内嵌了一张照片，其余 4 张为可替换的演示素材）。
 */
(function (TCO) {
  'use strict';

  TCO.data = TCO.data || {};

  // 总字数 / 总节数取自当前载入的小说原文（data/article.js 在 sidebar.js 之前解析完成）
  const article = TCO.data.article || { totalChars: 0, totalPages: 0 };

  TCO.data.sidebar = {
    contributor: {
      label: '贡献者',
      display: 'pickach...',
      full: 'Pickchiu-Q',
      avatar: 'assets/images/avatar.jpg'
    },
    stats: {
      title: '全文统计',
      rows: [
        { icon: 'stats-sections', label: '总字数', value: Number(article.totalChars || 0).toLocaleString('en-US') },
        { icon: 'stats-favorites', label: '总节数', value: String(article.totalPages || 0) },
        { icon: 'stats-threads', label: '收藏数', value: '345', key: 'favorites' },
        { icon: 'stats-media', label: '讨论串', value: '234' },
        { icon: 'stats-play', label: '媒体数', value: '25' },
        { icon: 'stats-branches', label: '分支', value: '6' }
      ],
      progress: { icon: 'stats-book', label: '总读进度' }, // 数值由已读章节数实时计算（core/reading.js）
      date: { icon: 'stats-calendar', label: '发布日期', value: '2026/11/28' }
    },
    covers: {
      label: '封面',
      title: '# 许其少年时',
      altBase: '孩子在桌前写作业的侧脸',
      slides: [
        {
          src: 'assets/images/cover-1.jpg',
          source: 'assets/images/cover-source.jpg',
          alt: '孩子在木桌前低头写作业的侧脸，手里握着铅笔',
          caption: '侧脸全貌'
        },
        {
          src: 'assets/images/cover-2.jpg',
          alt: '孩子低头写字的面部与头发特写',
          caption: '低头特写'
        },
        {
          src: 'assets/images/cover-3.jpg',
          alt: '孩子握着铅笔在草稿纸上演算的瞬间',
          caption: '握笔瞬间'
        },
        {
          src: 'assets/images/cover-4.jpg',
          alt: '写满算式的作业纸与铅笔笔尖特写',
          caption: '纸上的算式'
        },
        {
          src: 'assets/images/cover-5.jpg',
          alt: '书桌一角，台灯下正在写作业的场景',
          caption: '书桌一角'
        }
      ]
    }
  };
})(window.TCO = window.TCO || {});

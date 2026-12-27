/**
 * 评论数据
 * - 主评论为设计稿展示的卡片，背后两层为叠层装饰。
 * - 回复串：同一作者对 @pixes 的两条回复。
 * - 底部为回复编辑卡（设计稿中带有草稿文案与「回复：@pickaxe666」状态）。
 */
(function (TCO) {
  'use strict';

  TCO.data = TCO.data || {};

  TCO.data.comments = {
    total: 234,
    emojiAsset: {
      '😍': 'assets/images/emoji-love.png'
    },
    main: {
      id: 'c-001',
      author: 'pickaxe666',
      avatar: 'assets/images/avatar.jpg',
      likes: 237,
      liked: false,
      date: '2026/11/28',
      text: '楼主加油更新，真的好好看！！！',
      emoji: '😍'
    },
    replies: [
      {
        id: 'r-001',
        author: 'pickaxe666',
        replyTo: '@pixes',
        likes: 237,
        liked: false,
        date: '2026/11/28',
        text: '确实是！我也这么觉得！'
      },
      {
        id: 'r-002',
        author: 'pickaxe666',
        replyTo: '@pixes',
        likes: 237,
        liked: false,
        date: '2026/11/28',
        text: '+1'
      }
    ],
    draft: {
      avatar: 'assets/images/avatar.jpg',
      replyTo: '@pickaxe666',
      text: '我觉得你们简直说得太对了，我直接愿意举双手支持你们！昨天我刚看了这篇文章，差点哭了！！！'
    }
  };
})(window.TCO = window.TCO || {});

/**
 * 评论数据
 * 初始三条：第一条为设计稿展示评论，其余两条藏在叠层中，用于「下一条评论」轮换。
 * emojiAsset 为设计稿内嵌的 160 × 160 PNG，命中时按原图渲染。
 */
(function (TCO) {
  'use strict';

  TCO.data = TCO.data || {};

  TCO.data.comments = {
    total: 234,
    emojiAsset: {
      '😍': 'assets/images/emoji-love.png'
    },
    items: [
      {
        id: 'c-001',
        author: 'pickaxe666',
        likes: 237,
        liked: false,
        date: '2026/11/25',
        text: '楼主加油更新，真的好好看！！！',
        emoji: '😍'
      },
      {
        id: 'c-002',
        author: '晚风抄写员',
        likes: 64,
        liked: false,
        date: '2026/11/24',
        text: '写作业的侧脸太温柔了，等你的下一章。',
        emoji: '🌙'
      },
      {
        id: 'c-003',
        author: '小满',
        likes: 118,
        liked: false,
        date: '2026/11/23',
        text: '“一晃已经过去了好几年”，看到这里忽然有点想哭。',
        emoji: '🥹'
      }
    ]
  };
})(window.TCO = window.TCO || {});

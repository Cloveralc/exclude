/**
 * 导航数据：主导航项 + 点击后展示的栏目说明
 * 注：本页为单页复现，四个栏目在没有独立路由时以说明面板承接，
 *     面板内容仅用于演示信息架构，可替换为真实页面路由。
 */
(function (TCO) {
  'use strict';

  TCO.data = TCO.data || {};

  TCO.data.navigation = {
    brand: 'tCo',
    items: [
      { key: 'archive', label: 'Archive', icon: 'archive' },
      { key: 'program', label: 'Program', icon: 'program' },
      { key: 'academics', label: 'Academics', icon: 'academics' },
      { key: 'about', label: 'About', icon: 'about' }
    ],
    login: { label: 'Log in', icon: 'login' },
    panels: {
      archive: {
        eyebrow: 'ARCHIVE · 归档',
        title: '作品归档',
        intro: '这里收拢 tCo 上正在连载与已经完结的私人书写。《许其少年时》共 56 页，下面是四个可以先读的试读章节。',
        kind: 'chapters'
      },
      program: {
        eyebrow: 'PROGRAM · 计划',
        title: '创作计划',
        intro: 'tCo 想给长篇私人书写留一块安静的地方：不追热点，不做榜单，只把每一页慢慢写完。',
        facts: [
          { label: '更新节奏', value: '每周至少 1 页' },
          { label: '当前连载', value: '《许其少年时》56 页' },
          { label: '封面记录', value: '5 张生活切片' }
        ]
      },
      academics: {
        eyebrow: 'ACADEMICS · 阅读',
        title: '阅读与讨论',
        intro: '评论区只保留认真说话的位置。你可以为喜欢的段落点赞、回复，也可以把想法留在讨论串里。',
        facts: [
          { label: '讨论方式', value: '最新评论排在讨论串最前' },
          { label: '阅读体验', value: '全部操作可用键盘完成' },
          { label: '内容尺度', value: '温和表达，不公开他人隐私' }
        ]
      },
      about: {
        eyebrow: 'ABOUT · 关于',
        title: '关于 tCo',
        intro: 'tCo 是一个轻量的个人作品发布空间，名字来自 “to carry on”。我们相信一段真实的记录，值得被好好排版、慢慢读完。',
        facts: [
          { label: '此刻正在读', value: '《许其少年时》' },
          { label: '作者', value: 'Pickachu-Q' },
          { label: '版本', value: '2026 · 冬' }
        ]
      }
    }
  };
})(window.TCO = window.TCO || {});

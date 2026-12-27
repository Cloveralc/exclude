/**
 * 导航与页脚数据
 * 导航栏目指向页脚对应分组的锚点（设计稿不包含登录 / 说明弹窗，故不提供弹窗）。
 */
(function (TCO) {
  'use strict';

  TCO.data = TCO.data || {};

  TCO.data.navigation = {
    brand: 'the Cover',
    items: [
      { key: 'archive', label: 'Archive', icon: 'archive', href: '#footer-archive' },
      { key: 'program', label: 'Program', icon: 'program', href: '#footer-program' },
      { key: 'academics', label: 'Academic', icon: 'academics', href: '#footer-academic' },
      { key: 'about', label: 'About', icon: 'about', href: '#footer-about' }
    ],
    login: { label: 'Log in', icon: 'login', href: '#footer-join' }
  };

  TCO.data.footer = {
    brand: 'the Cover',
    description: ['tCo是一个开放的文化资产归', '档、研究与共享的社区项目。'],
    copyright: '©2027 the Cover Community | DAO',
    thanks: 'Thanks to Cloudflare for hosting and CDN delivery.',
    badge: 'MITNC',
    columns: [
      {
        key: 'archive',
        title: 'Archive',
        icon: 'archive',
        links: ['Literatures', 'Collections', 'Anti-CSAM']
      },
      {
        key: 'program',
        title: 'Program',
        icon: 'program',
        links: ['Plain Build', 'Entropy', 'Enthalpy']
      },
      {
        key: 'academic',
        title: 'Academic',
        icon: 'academics',
        links: ['Documents', 'Developers', 'Publications']
      },
      {
        key: 'about',
        title: 'About',
        icon: 'about',
        links: [
          { label: 'the Cover', href: '#top' },
          { label: 'Community', href: '#footer-community' },
          { label: 'Join us', href: '#footer-join' }
        ]
      }
    ]
  };
})(window.TCO = window.TCO || {});

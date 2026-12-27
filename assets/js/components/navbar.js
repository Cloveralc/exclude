/**
 * 顶部胶囊导航
 * - 桌面：Logo / 四个栏目 / Log in / 两枚四叶草；窄屏折叠为菜单按钮 + 抽屉
 * - 栏目为页脚对应分组的锚点链接；Log in 指向页脚 Join us（设计稿不包含登录弹窗）
 * - 滚动行为：下滑收起、快速上滑按胶囊动画展开；保留上一版交互与动效参数
 */
(function (TCO) {
  'use strict';

  TCO.components = TCO.components || {};

  TCO.components.navbar = function (slot) {
    const data = TCO.data.navigation;
    const ui = TCO.ui;

    function navLink(item, extraClass) {
      return (
        '<a class="' + extraClass + '" href="' + ui.esc(item.href) + '" data-nav="' + ui.esc(item.key) + '">' +
        ui.icon(item.icon) +
        '<span>' + ui.esc(item.label) + '</span></a>'
      );
    }

    slot.innerHTML =
      '<nav class="navbar" aria-label="主导航">' +
      '<span class="navbar__capsule" aria-hidden="true"></span>' +
      '<div class="navbar__inner">' +
      '<a class="navbar__logo" href="#top" aria-label="' + ui.esc(data.brand) + '，返回页面顶部" title="返回顶部">' +
      ui.icon('site-logo') +
      '</a>' +
      '<ul class="navbar__menu" aria-label="栏目">' +
      data.items.map(function (item) {
        return '<li class="navbar__item">' + navLink(item, 'navbar__link') + '</li>';
      }).join('') +
      '</ul>' +
      '<div class="navbar__right">' +
      '<a class="navbar__login" href="' + ui.esc(data.login.href) + '">' +
      ui.icon(data.login.icon) +
      '<span>' + ui.esc(data.login.label) + '</span>' +
      '</a>' +
      '<span class="navbar__flower" aria-hidden="true">' + ui.icon('flower') + '</span>' +
      '</div>' +
      '<button class="navbar__toggle" type="button" data-action="toggle-menu" aria-expanded="false" aria-controls="mobile-menu" aria-label="打开导航菜单">' +
      ui.icon('menu') +
      '</button>' +
      '</div>' +
      '</nav>' +
      '<div class="navbar-scrim" data-role="scrim" hidden></div>' +
      '<div class="navbar-drawer" id="mobile-menu" data-role="drawer" hidden>' +
      '<ul class="navbar-drawer__list">' +
      data.items.map(function (item) {
        return '<li>' + navLink(item, 'navbar-drawer__link') + '</li>';
      }).join('') +
      '</ul>' +
      '<a class="navbar-drawer__login" href="' + ui.esc(data.login.href) + '">' +
      ui.icon(data.login.icon) +
      '<span>' + ui.esc(data.login.label) + '</span>' +
      '</a>' +
      '</div>';

    const nav = slot.querySelector('.navbar');
    const toggle = slot.querySelector('.navbar__toggle');
    const drawer = slot.querySelector('[data-role="drawer"]');
    const scrim = slot.querySelector('[data-role="scrim"]');

    /* ---------- 移动端抽屉 ---------- */
    function setDrawer(open) {
      if (open) slot.classList.remove('is-hidden');
      drawer.hidden = !open;
      scrim.hidden = !open;
      toggle.setAttribute('aria-expanded', String(open));
      toggle.setAttribute('aria-label', open ? '关闭导航菜单' : '打开导航菜单');
      nav.classList.toggle('is-menu-open', open);
    }

    toggle.addEventListener('click', function () {
      setDrawer(drawer.hidden);
    });
    scrim.addEventListener('click', function () {
      setDrawer(false);
    });
    drawer.addEventListener('click', function (event) {
      const link = event.target.closest('a');
      if (link) setDrawer(false);
    });
    document.addEventListener('keydown', function (event) {
      if (event.key === 'Escape' && !drawer.hidden) {
        setDrawer(false);
        toggle.focus();
      }
    });
    window.addEventListener('resize', function () {
      if (window.innerWidth > 1080 && !drawer.hidden) setDrawer(false);
    });

    /* ---------- 滚动：下滑收起、快速上滑展开（胶囊式） ---------- */
    const SCROLL_HIDE_AFTER = 56;       // 距顶超过该值才开始允许收起
    const SCROLL_HIDE_DISTANCE = 40;    // 累计下滑距离达到该值后收起
    const SCROLL_REVEAL_DISTANCE = 140; // 「快速」判定：时间窗内累计上滑至少这么多
    const SCROLL_REVEAL_WINDOW = 280;   // 「快速」判定时间窗（ms）
    let lastY = window.scrollY || 0;
    let downAccum = 0;
    let upSamples = [];
    let ticking = false;

    function navIsLocked() {
      return !drawer.hidden || document.body.classList.contains('is-locked');
    }

    function showNav() {
      slot.classList.remove('is-hidden');
    }

    function readScroll() {
      ticking = false;
      const y = Math.max(0, window.scrollY || 0);
      const dy = y - lastY;
      lastY = y;

      if (y <= 4) {
        downAccum = 0;
        upSamples = [];
        slot.classList.remove('is-floating');
        showNav();
        return;
      }

      slot.classList.add('is-floating');
      if (Math.abs(dy) < 0.5) return;

      if (dy > 0) {
        upSamples = [];
        downAccum += dy;
        if (downAccum >= SCROLL_HIDE_DISTANCE && y > SCROLL_HIDE_AFTER && !navIsLocked()) {
          slot.classList.add('is-hidden');
        }
        return;
      }

      downAccum = 0;
      const now = performance.now();
      upSamples.push({ t: now, d: -dy });
      while (upSamples.length && now - upSamples[0].t > SCROLL_REVEAL_WINDOW) upSamples.shift();
      let upSum = 0;
      for (let i = 0; i < upSamples.length; i++) upSum += upSamples[i].d;
      if (upSum >= SCROLL_REVEAL_DISTANCE) {
        upSamples = [];
        showNav();
      }
    }

    window.addEventListener('scroll', function () {
      if (ticking) return;
      ticking = true;
      window.requestAnimationFrame(readScroll);
    }, { passive: true });

    slot.addEventListener('focusin', showNav);

    /* 内容层宽度锁定为整条导航宽度，由胶囊居中裁切展开 */
    function syncNavMetrics() {
      const width = nav.getBoundingClientRect().width;
      if (width > 0) slot.style.setProperty('--nav-inner-width', width + 'px');
    }
    syncNavMetrics();
    if (typeof ResizeObserver === 'function') {
      new ResizeObserver(syncNavMetrics).observe(nav);
    } else {
      window.addEventListener('resize', syncNavMetrics);
    }
    if ((window.scrollY || 0) > 4) slot.classList.add('is-floating');

    /* Logo：回到页面顶部 */
    slot.querySelector('.navbar__logo').addEventListener('click', function (event) {
      event.preventDefault();
      const reduce = window.matchMedia('(prefers-reduced-motion: reduce)').matches;
      window.scrollTo({ top: 0, behavior: reduce ? 'auto' : 'smooth' });
      history.replaceState(null, '', '#top');
    });
  };
})(window.TCO = window.TCO || {});

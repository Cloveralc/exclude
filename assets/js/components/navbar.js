/**
 * 顶部胶囊导航
 * - 桌面：Logo / 四个栏目 / Log in / 两枚四叶草
 * - 窄屏：折叠为菜单按钮 + 抽屉
 * - 栏目点击：打开说明面板（Archive 可跳转试读章节）
 * - Log in：演示登录（localStorage 记录昵称）
 */
(function (TCO) {
  'use strict';

  TCO.components = TCO.components || {};

  TCO.components.navbar = function (slot) {
    const data = TCO.data.navigation;
    const ui = TCO.ui;
    const STORAGE_KEY = 'tco:user';

    function navItem(item, extraClass) {
      return (
        '<a class="' +
        extraClass +
        '" href="#' +
        ui.esc(item.key) +
        '" data-nav="' +
        ui.esc(item.key) +
        '">' +
        ui.icon(item.icon) +
        '<span>' +
        ui.esc(item.label) +
        '</span></a>'
      );
    }

    slot.innerHTML =
      '<nav class="navbar" aria-label="主导航">' +
      '<span class="navbar__capsule" aria-hidden="true"></span>' +
      '<div class="navbar__inner">' +
      '<button class="navbar__logo" type="button" data-action="home" aria-label="' +
      ui.esc(data.brand) +
      '，返回页面顶部" title="返回顶部">' +
      ui.icon('site-logo') +
      '</button>' +
      '<ul class="navbar__menu" aria-label="栏目">' +
      data.items
        .map(function (item) {
          return '<li class="navbar__item">' + navItem(item, 'navbar__link') + '</li>';
        })
        .join('') +
      '</ul>' +
      '<div class="navbar__right">' +
      '<button class="navbar__login" type="button" data-action="login" aria-haspopup="dialog">' +
      ui.icon(data.login.icon) +
      '<span data-role="login-label">' +
      ui.esc(data.login.label) +
      '</span>' +
      '</button>' +
      '<span class="navbar__flower" aria-hidden="true">' +
      ui.icon('flower') +
      '</span>' +
      '<span class="navbar__flower" aria-hidden="true">' +
      ui.icon('flower') +
      '</span>' +
      '</div>' +
      '<button class="navbar__toggle" type="button" data-action="toggle-menu" aria-expanded="false" aria-controls="mobile-menu" aria-label="打开导航菜单">' +
      ui.icon('menu') +
      '</button>' +
      '</div>' +
      '</nav>' +
      '<div class="navbar-scrim" data-role="scrim" hidden></div>' +
      '<div class="navbar-drawer" id="mobile-menu" data-role="drawer" hidden>' +
      '<ul class="navbar-drawer__list">' +
      data.items
        .map(function (item) {
          return '<li>' + navItem(item, 'navbar-drawer__link') + '</li>';
        })
        .join('') +
      '</ul>' +
      '<button class="navbar-drawer__login" type="button" data-action="login" aria-haspopup="dialog">' +
      ui.icon(data.login.icon) +
      '<span data-role="login-label">' +
      ui.esc(data.login.label) +
      '</span>' +
      '</button>' +
      '</div>';

    const nav = slot.querySelector('.navbar');
    const toggle = slot.querySelector('.navbar__toggle');
    const drawer = slot.querySelector('[data-role="drawer"]');
    const scrim = slot.querySelector('[data-role="scrim"]');

    const getUser = function () {
      return ui.storage.get(STORAGE_KEY, '');
    };

    function syncLoginLabels() {
      const user = getUser();
      Array.prototype.forEach.call(slot.querySelectorAll('[data-role="login-label"]'), function (el) {
        el.textContent = user || data.login.label;
      });
      Array.prototype.forEach.call(slot.querySelectorAll('[data-action="login"]'), function (btn) {
        btn.setAttribute('aria-label', user ? '账户：' + user : '登录');
        btn.title = user ? '账户：' + user : '登录 tCo';
        btn.classList.toggle('is-logged-in', Boolean(user));
      });
    }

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
    document.addEventListener('keydown', function (event) {
      if (event.key === 'Escape' && !drawer.hidden) {
        setDrawer(false);
        toggle.focus();
      }
    });
    window.addEventListener('resize', function () {
      if (window.innerWidth > 960 && !drawer.hidden) setDrawer(false);
    });

    /* ---------- 滚动：下滑收起、快速上滑展开（胶囊式） ---------- */
    const SCROLL_HIDE_AFTER = 56;      // 距顶超过该值才开始允许收起
    const SCROLL_HIDE_DISTANCE = 40;   // 累计下滑距离达到该值后收起
    const SCROLL_REVEAL_DISTANCE = 300; // 「快速」判定：时间窗内累计上滑至少这么多（单次滚轮格约 100px 不足以触发）
    const SCROLL_REVEAL_WINDOW = 100;   // 「快速」判定时间窗（ms），超过该时间的慢速上滑不会累计
    let lastY = window.scrollY || 0;
    let downAccum = 0;
    let upSamples = []; // 最近时间窗内的上滑采样 { t, d }，只认「快速、连续」的上滑手势
    let ticking = false;

    function navIsLocked() {
      // 抽屉或弹层打开时保持导航可见，避免焦点 / 操作目标被藏起来
      return (
        !drawer.hidden ||
        document.body.classList.contains('is-locked') ||
        Boolean(document.querySelector('dialog[open]'))
      );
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

      // 向上滚动：只统计最近时间窗内的累计上滑距离；正常慢速上滑不会呼出导航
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

    window.addEventListener(
      'scroll',
      function () {
        if (ticking) return;
        ticking = true;
        window.requestAnimationFrame(readScroll);
      },
      { passive: true }
    );

    // 键盘聚焦进入导航（例如从隐藏状态 Tab 进来）时立即重新展开
    slot.addEventListener('focusin', showNav);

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

    /* ---------- 栏目说明面板 ---------- */
    function buildPanel(key) {
      const panel = data.panels[key];
      if (!panel) return '';
      let html = '<p class="modal__lead">' + ui.esc(panel.intro) + '</p>';
      if (panel.kind === 'chapters') {
        html +=
          '<ol class="chapter-list">' +
          TCO.data.article.pages
            .map(function (page, index) {
              return (
                '<li><button class="chapter-list__item" type="button" data-goto-page="' +
                index +
                '"><span class="chapter-list__no">' +
                ui.pad2(index + 1) +
                '</span><span class="chapter-list__text"><strong>' +
                ui.esc(page.title) +
                '</strong><small>' +
                ui.esc(page.summary) +
                '</small></span>' +
                ui.icon('chevron-right') +
                '</button></li>'
              );
            })
            .join('') +
          '</ol>';
      }
      if (panel.facts) {
        html +=
          '<dl class="fact-list">' +
          panel.facts
            .map(function (fact) {
              return (
                '<div class="fact-list__row"><dt>' +
                ui.esc(fact.label) +
                '</dt><dd>' +
                ui.esc(fact.value) +
                '</dd></div>'
              );
            })
            .join('') +
          '</dl>';
      }
      return html;
    }

    function openPanel(key) {
      const panel = data.panels[key];
      if (!panel) return;
      setDrawer(false);
      TCO.dialog.open({
        eyebrow: panel.eyebrow,
        title: panel.title,
        html: buildPanel(key),
        onMount: function (panelEl, api) {
          Array.prototype.forEach.call(panelEl.querySelectorAll('[data-goto-page]'), function (btn) {
            btn.addEventListener('click', function () {
              const index = Number(btn.getAttribute('data-goto-page')) || 0;
              api.close();
              TCO.bus.emit('article:goto', { index: index });
            });
          });
        }
      });
      if (location.hash !== '#' + key) {
        try {
          history.replaceState(null, '', '#' + key);
        } catch (error) {
          /* file:// 下个别环境禁止 replaceState，忽略即可 */
        }
      }
    }

    /* ---------- 演示登录 ---------- */
    function openAccount() {
      const user = getUser();
      if (user) {
        TCO.dialog.open({
          eyebrow: 'ACCOUNT · 账户',
          title: '已登录',
          html:
            '<p class="modal__lead">当前登录为 <strong>' +
            ui.esc(user) +
            '</strong>。收藏与讨论串状态会保存在本机浏览器中。</p>' +
            '<div class="modal__actions"><button class="btn btn--ghost" type="button" data-dialog-close>继续阅读</button>' +
            '<button class="btn btn--primary" type="button" data-logout>退出登录</button></div>',
          onMount: function (panelEl, api) {
            const logout = panelEl.querySelector('[data-logout]');
            if (!logout) return;
            logout.addEventListener('click', function () {
              ui.storage.set(STORAGE_KEY, '');
              syncLoginLabels();
              api.close();
              TCO.bus.emit('toast', { message: '已退出登录' });
            });
          }
        });
        return;
      }

      TCO.dialog.open({
        eyebrow: 'WELCOME BACK · 登录',
        title: '登录 tCo',
        html:
          '<p class="modal__lead">登录后可以同步收藏与讨论串。这是本地演示，不会向服务器发送任何信息。</p>' +
          '<form class="form" id="login-form" novalidate>' +
          '<div class="field">' +
          '<label class="field__label" for="login-account">邮箱或昵称</label>' +
          '<input class="field__input" id="login-account" name="account" type="text" autocomplete="username" required minlength="2" placeholder="例如：pickaxe666" aria-describedby="login-account-error">' +
          '<p class="field__error" id="login-account-error" hidden></p>' +
          '</div>' +
          '<div class="field">' +
          '<label class="field__label" for="login-password">密码</label>' +
          '<input class="field__input" id="login-password" name="password" type="password" autocomplete="current-password" required minlength="6" placeholder="至少 6 位字符" aria-describedby="login-password-error">' +
          '<p class="field__error" id="login-password-error" hidden></p>' +
          '</div>' +
          '<div class="modal__actions">' +
          '<button class="btn btn--ghost" type="button" data-dialog-close>取消</button>' +
          '<button class="btn btn--primary" type="submit">登录</button>' +
          '</div>' +
          '</form>',
        onMount: function (panelEl, api) {
          const form = panelEl.querySelector('#login-form');
          if (!form) return;

          function setError(input, errorEl, message) {
            const hasError = Boolean(message);
            errorEl.hidden = !hasError;
            errorEl.textContent = message || '';
            input.setAttribute('aria-invalid', hasError ? 'true' : 'false');
            input.classList.toggle('has-error', hasError);
          }

          function validate() {
            const account = form.elements.account;
            const password = form.elements.password;
            const accountError = panelEl.querySelector('#login-account-error');
            const passwordError = panelEl.querySelector('#login-password-error');
            let firstInvalid = null;

            const accountValue = account.value.trim();
            if (accountValue.length < 2) {
              setError(account, accountError, '请输入至少 2 个字符的邮箱或昵称。');
              firstInvalid = firstInvalid || account;
            } else {
              setError(account, accountError, '');
            }

            if (password.value.length < 6) {
              setError(password, passwordError, '密码至少需要 6 位字符。');
              firstInvalid = firstInvalid || password;
            } else {
              setError(password, passwordError, '');
            }

            if (firstInvalid) {
              firstInvalid.focus();
              return null;
            }
            return { account: accountValue };
          }

          form.addEventListener('submit', function (event) {
            event.preventDefault();
            const result = validate();
            if (!result) return;
            ui.storage.set(STORAGE_KEY, result.account);
            syncLoginLabels();
            api.close();
            TCO.bus.emit('toast', { message: '欢迎回来，' + result.account });
          });

          form.addEventListener('input', function (event) {
            const field = event.target;
            if (field.id === 'login-account' || field.id === 'login-password') {
              setError(field, panelEl.querySelector('#' + field.id + '-error'), '');
            }
          });
        }
      });
    }

    /* ---------- 事件委托 ---------- */
    slot.addEventListener('click', function (event) {
      const navLink = event.target.closest('[data-nav]');
      if (navLink) {
        event.preventDefault();
        openPanel(navLink.getAttribute('data-nav'));
        return;
      }
      const home = event.target.closest('[data-action="home"]');
      if (home) {
        setDrawer(false);
        const reduce = TCO.ui.prefersReducedMotion();
        window.scrollTo({ top: 0, behavior: reduce ? 'auto' : 'smooth' });
        return;
      }
      const login = event.target.closest('[data-action="login"]');
      if (login) {
        setDrawer(false);
        openAccount();
      }
    });

    syncLoginLabels();
  };
})(window.TCO = window.TCO || {});

/**
 * 评论区
 * - 标题计数（评论(234)）随新增评论递增，并跟随文章章节切换「# 章节名」
 * - 输入串：输入后发送键激活；Enter 发送；更多按钮展开表情面板
 * - 叠层评论卡：展示最新一条，右侧露出两张背卡；可轮换 3 条示例评论
 * - 单条操作：点赞（237 ↔ 238）、更多菜单（复制 / 下一条 / 举报）、回复
 * - 新增评论写入 localStorage（tco:user-comments），刷新后仍保留
 */
(function (TCO) {
  'use strict';

  TCO.components = TCO.components || {};

  TCO.components.comments = function (slot) {
    const ui = TCO.ui;
    const source = TCO.data.comments;
    const EMOJI = ['😍', '🥹', '🌙', '👏', '❤️', '✨'];
    const STORAGE_KEY = 'tco:user-comments';
    const MAX_LENGTH = 80;

    const saved = ui.storage.get(STORAGE_KEY, []);
    const savedList = Array.isArray(saved) ? saved : [];
    const items = savedList
      .filter(function (item) {
        return item && typeof item.text === 'string';
      })
      .map(function (item) {
        return Object.assign({ likes: 0, liked: false, emoji: '', author: 'pickaxe666' }, item);
      });
    source.items.forEach(function (item) {
      items.push(Object.assign({}, item));
    });

    let total = source.total + items.length - source.items.length;
    let front = 0;
    let replyTo = null;

    const initialChapter = TCO.data.article.pages[0].title;

    slot.innerHTML =
      '<section class="comments" aria-labelledby="comments-heading">' +
      '<div class="comments__head">' +
      ui.icon('comments', 'comments__icon') +
      '<h2 class="comments__title" id="comments-heading">评论(<span data-role="comment-total">' +
      total +
      '</span>)</h2>' +
      '<span class="comments__chapter" data-role="chapter"># <span data-role="chapter-title">' +
      ui.esc(initialChapter) +
      '</span></span>' +
      '</div>' +
      '<form class="comment-form" data-role="comment-form" novalidate>' +
      '<img class="comment-form__avatar" src="' +
      'assets/images/avatar.jpg' +
      '" alt="" width="40" height="40">' +
      '<div class="comment-form__pill">' +
      '<label class="sr-only" for="comment-input">加入讨论</label>' +
      '<input class="comment-form__input" id="comment-input" name="comment" type="text" maxlength="' +
      MAX_LENGTH +
      '" placeholder="输入以加入讨论串......" autocomplete="off" enterkeyhint="send">' +
      '<button class="comment-form__btn comment-form__btn--more" type="button" data-action="more" aria-label="插入表情" aria-haspopup="true" aria-expanded="false" title="插入表情">' +
      ui.icon('more') +
      '</button>' +
      '<button class="comment-form__btn comment-form__btn--send" type="submit" aria-label="发送评论" title="发送评论" disabled>' +
      ui.icon('send') +
      '</button>' +
      '</div>' +
      '<div class="emoji-popover" id="emoji-popover" data-role="emoji-popover" role="group" aria-label="选择表情" hidden>' +
      EMOJI.map(function (emoji) {
        return (
          '<button class="emoji-popover__btn" type="button" data-emoji="' +
          emoji +
          '" aria-label="插入表情 ' +
          emoji +
          '">' +
          emoji +
          '</button>'
        );
      }).join('') +
      '</div>' +
      '</form>' +
      '<div class="comment-deck" data-role="deck">' +
      '<div class="comment-card comment-card--back comment-card--far" aria-hidden="true"></div>' +
      '<div class="comment-card comment-card--back comment-card--near" aria-hidden="true"></div>' +
      '<article class="comment-card comment-card--front" data-role="front"></article>' +
      '<button class="comment-deck__next" type="button" data-action="next-comment" aria-label="查看下一条评论" title="下一条评论"></button>' +
      '</div>' +
      '<p class="sr-only" role="status" aria-live="polite" data-role="deck-status"></p>' +
      '</section>';

    const root = slot.querySelector('.comments');
    const form = slot.querySelector('[data-role="comment-form"]');
    const input = slot.querySelector('#comment-input');
    const sendBtn = slot.querySelector('.comment-form__btn--send');
    const moreBtn = slot.querySelector('[data-action="more"]');
    const emojiPopover = slot.querySelector('[data-role="emoji-popover"]');
    const totalEl = slot.querySelector('[data-role="comment-total"]');
    const chapterTitleEl = slot.querySelector('[data-role="chapter-title"]');
    const deck = slot.querySelector('[data-role="deck"]');
    const frontEl = slot.querySelector('[data-role="front"]');
    const deckStatus = slot.querySelector('[data-role="deck-status"]');

    /* ---------- 渲染 ---------- */
    function emojiMarkup(comment) {
      if (!comment.emoji) return '';
      const asset = source.emojiAsset && source.emojiAsset[comment.emoji];
      if (asset) {
        return (
          '<img class="comment__emoji" src="' +
          ui.esc(asset) +
          '" alt="' +
          ui.esc(comment.emoji) +
          '" width="20" height="20">'
        );
      }
      return (
        '<span class="comment__emoji-text" role="img" aria-label="表情 ' +
        ui.esc(comment.emoji) +
        '">' +
        ui.esc(comment.emoji) +
        '</span>'
      );
    }

    function menuId() {
      const current = items[front % items.length];
      return 'comment-menu-' + String(current.id).replace(/[^a-zA-Z0-9_-]/g, '');
    }

    function renderFront() {
      const comment = items[front % items.length];
      const likedLabel = '点赞评论，当前 ' + comment.likes + ' 个赞';
      frontEl.setAttribute('aria-label', '评论，来自 ' + comment.author);
      frontEl.innerHTML =
        '<header class="comment__head">' +
        '<img class="comment__avatar" src="assets/images/avatar.jpg" alt="" width="32" height="32">' +
        '<span class="comment__author">' +
        ui.esc(comment.author) +
        '</span>' +
        '<div class="comment__actions">' +
        '<span class="comment__like-count" data-role="like-count">' +
        comment.likes +
        '</span>' +
        '<button class="comment__icon-btn comment__like" type="button" data-action="like" aria-pressed="' +
        (comment.liked ? 'true' : 'false') +
        '" aria-label="' +
        ui.esc(likedLabel) +
        '" title="点赞">' +
        '<span class="comment__like-idle">' +
        ui.icon('like-star') +
        '</span>' +
        '<span class="comment__like-active">' +
        ui.icon('star-fill') +
        '</span>' +
        '</button>' +
        '<button class="comment__icon-btn comment__kebab" type="button" data-action="menu" aria-haspopup="menu" aria-expanded="false" aria-label="更多评论操作" title="更多操作">' +
        ui.icon('kebab') +
        '</button>' +
        '</div>' +
        '</header>' +
        '<p class="comment__body">' +
        ui.esc(comment.text) +
        emojiMarkup(comment) +
        '</p>' +
        '<footer class="comment__foot">' +
        '<span class="comment__date">' +
        ui.icon('calendar-sm', 'comment__date-icon') +
        '<span>' +
        ui.esc(comment.date) +
        '</span>' +
        '</span>' +
        '<button class="comment__icon-btn comment__reply" type="button" data-action="reply" aria-label="回复 ' +
        ui.esc(comment.author) +
        '" title="回复">' +
        ui.icon('reply') +
        '</button>' +
        '</footer>' +
        '<div class="comment__menu" id="' +
        ui.esc(menuId()) +
        '" role="menu" aria-label="评论操作" hidden>' +
        '<button class="comment__menu-item" type="button" role="menuitem" data-menu="copy">复制评论</button>' +
        '<button class="comment__menu-item" type="button" role="menuitem" data-menu="next">下一条评论</button>' +
        '<button class="comment__menu-item" type="button" role="menuitem" data-menu="report">举报评论</button>' +
        '</div>';
    }

    function animateFront() {
      if (ui.prefersReducedMotion() || typeof frontEl.animate !== 'function') return;
      frontEl.animate(
        [
          { opacity: 0.25, transform: 'translateX(10px)' },
          { opacity: 1, transform: 'translateX(0)' }
        ],
        { duration: 200, easing: 'cubic-bezier(0.22, 0.61, 0.36, 1)' }
      );
    }

    /* ---------- 表情面板 ---------- */
    function closeEmoji(restoreFocus) {
      if (emojiPopover.hidden) return;
      emojiPopover.hidden = true;
      moreBtn.setAttribute('aria-expanded', 'false');
      if (restoreFocus) moreBtn.focus();
    }

    function openEmoji() {
      emojiPopover.hidden = false;
      moreBtn.setAttribute('aria-expanded', 'true');
      const first = emojiPopover.querySelector('[data-emoji]');
      if (first) first.focus();
    }

    /* ---------- 评论菜单 ---------- */
    function closeMenu(restoreFocus) {
      const openMenu = frontEl.querySelector('.comment__menu:not([hidden])');
      if (!openMenu) return;
      openMenu.hidden = true;
      const trigger = frontEl.querySelector('[data-action="menu"]');
      if (trigger) trigger.setAttribute('aria-expanded', 'false');
      if (restoreFocus && trigger) trigger.focus();
    }

    function openMenu(menu, trigger) {
      menu.hidden = false;
      trigger.setAttribute('aria-expanded', 'true');
      const first = menu.querySelector('[role="menuitem"]');
      if (first) first.focus();
    }

    /* ---------- 评论动作 ---------- */
    function updateSendState() {
      sendBtn.disabled = input.value.trim().length === 0;
    }

    function clearReply() {
      replyTo = null;
      input.placeholder = '输入以加入讨论串......';
    }

    function rotateDeck() {
      closeEmoji(false);
      front = (front + 1) % items.length;
      renderFront();
      animateFront();
      const current = items[front % items.length];
      deckStatus.textContent = '已切换到下一条评论，来自 ' + current.author;
    }

    function handleLike(button) {
      const comment = items[front % items.length];
      comment.liked = !comment.liked;
      comment.likes += comment.liked ? 1 : -1;
      renderFront();
      const nextLike = frontEl.querySelector('[data-action="like"]');
      if (nextLike) nextLike.focus({ preventScroll: true });
    }

    function handleMenuAction(action) {
      const comment = items[front % items.length];
      if (action === 'copy') {
        closeMenu(true);
        ui.copyText(comment.text + (comment.emoji || '')).then(function (ok) {
          TCO.bus.emit('toast', { message: ok ? '评论内容已复制' : '复制失败，请手动选择文字' });
        });
        return;
      }
      if (action === 'next') {
        rotateDeck();
        const nextBtn = deck.querySelector('[data-action="next-comment"]');
        if (nextBtn) nextBtn.focus({ preventScroll: true });
        return;
      }
      if (action === 'report') {
        closeMenu(true);
        TCO.bus.emit('toast', { message: '已收到举报，我们会尽快核实' });
      }
    }

    function startReply() {
      const comment = items[front % items.length];
      replyTo = comment.author;
      input.placeholder = '回复 @' + comment.author + '：';
      input.focus();
      TCO.bus.emit('toast', { message: '正在回复 @' + comment.author });
    }

    function addComment() {
      const raw = input.value.trim();
      if (!raw) return;
      let text = raw;
      if (replyTo) text = '回复 @' + replyTo + '：' + raw;
      const comment = {
        id: 'c-user-' + Date.now(),
        author: 'pickaxe666',
        likes: 0,
        liked: false,
        date: ui.formatDate(new Date()),
        text: text,
        emoji: ''
      };
      items.unshift(comment);
      front = 0;
      total += 1;
      totalEl.textContent = String(total);

      const nextSaved = savedList.slice();
      nextSaved.unshift(comment);
      savedList.length = 0;
      Array.prototype.push.apply(savedList, nextSaved.slice(0, 20));
      ui.storage.set(STORAGE_KEY, savedList);

      input.value = '';
      clearReply();
      updateSendState();
      closeEmoji(false);
      renderFront();
      animateFront();
      deckStatus.textContent = '评论已发布，当前共 ' + total + ' 条评论';
      TCO.bus.emit('toast', { message: '评论已发布' });
      input.focus();
    }

    /* ---------- 事件 ---------- */
    form.addEventListener('submit', function (event) {
      event.preventDefault();
      addComment();
    });

    input.addEventListener('input', function () {
      updateSendState();
      if (input.value.trim().length > 0) closeEmoji(false);
    });

    input.addEventListener('keydown', function (event) {
      if (event.key === 'Escape') {
        if (!emojiPopover.hidden) {
          closeEmoji(true);
          return;
        }
        if (replyTo) {
          clearReply();
          TCO.bus.emit('toast', { message: '已取消回复' });
        }
      }
    });

    form.addEventListener('click', function (event) {
      const emojiBtn = event.target.closest('[data-emoji]');
      if (emojiBtn) {
        const emoji = emojiBtn.getAttribute('data-emoji');
        if (input.value.length + emoji.length <= MAX_LENGTH) {
          input.value += emoji;
        }
        updateSendState();
        closeEmoji(false);
        input.focus();
        input.setSelectionRange(input.value.length, input.value.length);
        return;
      }
      const more = event.target.closest('[data-action="more"]');
      if (more) {
        if (emojiPopover.hidden) openEmoji();
        else closeEmoji(true);
      }
    });

    root.addEventListener('click', function (event) {
      const nextOverlay = event.target.closest('[data-action="next-comment"]');
      if (nextOverlay) {
        rotateDeck();
        return;
      }

      const menuItem = event.target.closest('[data-menu]');
      if (menuItem) {
        handleMenuAction(menuItem.getAttribute('data-menu'));
        return;
      }

      const actionBtn = event.target.closest('[data-action]');
      if (!actionBtn || !frontEl.contains(actionBtn)) return;
      const action = actionBtn.getAttribute('data-action');
      if (action === 'like') {
        handleLike(actionBtn);
        return;
      }
      if (action === 'menu') {
        const menu = frontEl.querySelector('.comment__menu');
        const isOpen = Boolean(menu && !menu.hidden);
        closeMenu(false);
        if (menu && !isOpen) openMenu(menu, actionBtn);
        else actionBtn.focus();
        return;
      }
      if (action === 'reply') startReply();
    });

    document.addEventListener('click', function (event) {
      const target = event.target;
      if (!target || !target.closest) return;
      if (!target.closest('.comment__menu') && !target.closest('[data-action="menu"]')) {
        closeMenu(false);
      }
      if (!target.closest('[data-role="emoji-popover"]') && !target.closest('[data-action="more"]')) {
        closeEmoji(false);
      }
    });

    document.addEventListener('keydown', function (event) {
      const openMenuEl = frontEl.querySelector('.comment__menu:not([hidden])');
      if (openMenuEl) {
        const menuItems = Array.prototype.slice.call(openMenuEl.querySelectorAll('[role="menuitem"]'));
        const currentIndex = menuItems.indexOf(document.activeElement);
        let nextIndex = -1;
        if (event.key === 'ArrowDown') nextIndex = (currentIndex + 1) % menuItems.length;
        else if (event.key === 'ArrowUp') nextIndex = (currentIndex - 1 + menuItems.length) % menuItems.length;
        else if (event.key === 'Home') nextIndex = 0;
        else if (event.key === 'End') nextIndex = menuItems.length - 1;

        if (nextIndex >= 0) {
          event.preventDefault();
          if (menuItems[nextIndex]) menuItems[nextIndex].focus();
          return;
        }
      }
      if (event.key !== 'Escape') return;
      if (openMenuEl) {
        event.stopPropagation();
        closeMenu(true);
      }
    });

    TCO.bus.on('pagechange', function (detail) {
      if (detail && detail.title) chapterTitleEl.textContent = detail.title;
    });

    updateSendState();
    renderFront();
  };
})(window.TCO = window.TCO || {});

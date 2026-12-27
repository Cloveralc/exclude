/**
 * 评论区
 * - 标题「评论(234) # 序言」、评论输入胶囊、主评论叠层卡、回复串卡、底部回复编辑卡。
 * - 交互：
 *   1) 输入评论并发送：新评论替换主评论卡，评论总数 +1；
 *   2) 点赞（星标）：计数 237 ↔ 238，状态写入 aria-pressed；
 *   3) 评论气泡「+」：把底部回复目标设为该条作者并聚焦输入框（不使用浮层小标签）；
 *   4) 底部回复输入卡：发送后把回复追加到回复串，并清空文案。
 * - 设计稿中所有 kebab / 叠层 / 日历 / 发送图标均按原坐标还原，不额外添加设计稿之外的菜单弹窗与 hover / focus 样式。
 */
(function (TCO) {
  'use strict';

  TCO.components = TCO.components || {};

  TCO.components.comments = function (slot) {
    const src = TCO.data.comments;
    const ui = TCO.ui;

    const state = {
      total: src.total,
      main: Object.assign({}, src.main),
      replies: src.replies.map(function (r) { return Object.assign({}, r); })
    };

    function today() {
      const d = new Date();
      return d.getFullYear() + '/' + (d.getMonth() + 1) + '/' + d.getDate();
    }

    function formatMetaDate(value) {
      const parts = String(value).split('/');
      if (parts.length !== 3) return value;
      return parts[0] + '/' + parts[1].padStart(2, '0') + '/' + parts[2].padStart(2, '0');
    }

    function actionGroup(item, scope) {
      return (
        '<div class="' + scope + '__actions">' +
        '<span class="' + scope + '__like-count" data-role="like-count">' + item.likes + '</span>' +
        '<button class="' + scope + '__like' + (item.liked ? ' is-liked' : '') + '" type="button" data-action="like" aria-pressed="' + (item.liked ? 'true' : 'false') + '" aria-label="点赞（当前 ' + item.likes + ' 个赞）">' +
        ui.icon('like-star') +
        '</button>' +
        '<span class="' + scope + '__kebab" aria-hidden="true">' + ui.icon('kebab') + '</span>' +
        '</div>'
      );
    }

    function renderMainComment() {
      const c = state.main;
      const emoji = c.emoji && src.emojiAsset[c.emoji]
        ? '<img class="comment__emoji" src="' + ui.esc(src.emojiAsset[c.emoji]) + '" alt="' + ui.esc(c.emoji) + '" width="20" height="20">'
        : (c.emoji ? ui.esc(c.emoji) : '');
      return (
        '<article class="comment-card card" data-role="main-comment" aria-label="主评论">' +
        '<img class="comment__avatar" src="' + ui.esc(c.avatar || 'assets/images/avatar.jpg') + '" alt="' + ui.esc(c.author) + ' 的头像" width="34" height="34">' +
        '<span class="comment__author">' + ui.esc(c.author) + '</span>' +
        actionGroup(c, 'comment') +
        '<p class="comment__body">' + ui.esc(c.text) + emoji + '</p>' +
        '<div class="comment__foot">' +
        '<span class="comment__date">' + ui.icon('calendar-sm') + '<span>' + ui.esc(formatMetaDate(c.date)) + '</span></span>' +
        '<span class="comment__tool comment__tool--layers" aria-hidden="true">' + ui.icon('comment-layers') + '</span>' +
        '<button class="comment__tool comment__tool--reply" type="button" data-action="reply" data-reply-to="@' + ui.esc(c.author) + '" aria-label="回复 ' + ui.esc(c.author) + '">' + ui.icon('comment-plus') + '</button>' +
        '</div>' +
        '</article>'
      );
    }

    function renderReply(r, index) {
      return (
        '<article class="reply" data-reply="' + index + '" aria-label="回复 ' + (index + 1) + '">' +
        '<img class="reply__avatar" src="' + ui.esc(r.avatar || 'assets/images/avatar.jpg') + '" alt="' + ui.esc(r.author) + ' 的头像" width="34" height="34">' +
        '<span class="reply__author">' + ui.esc(r.author) + '</span>' +
        actionGroup(r, 'reply') +
        '<p class="reply__to">回复：' + ui.esc(r.replyTo) + '</p>' +
        '<p class="reply__body">' + ui.esc(r.text) + '</p>' +
        '<div class="reply__foot">' +
        '<span class="reply__date">' + ui.icon('calendar-sm') + '<span>' + ui.esc(formatMetaDate(r.date)) + '</span></span>' +
        '<button class="reply__tool" type="button" data-action="reply" data-reply-to="' + ui.esc(r.replyTo) + '" aria-label="回复 ' + ui.esc(r.replyTo) + '">' + ui.icon('comment-plus') + '</button>' +
        '</div>' +
        '</article>'
      );
    }

    slot.innerHTML =
      '<header class="comments__head">' +
      '<span class="comments__icon" aria-hidden="true">' + ui.icon('bubble') + '</span>' +
      '<h2 class="comments__title" id="comments-title">评论(<span data-role="comment-total">' + state.total + '</span>)</h2>' +
      '<span class="comments__chapter"># <span data-role="comments-chapter">序言</span></span>' +
      '</header>' +
      '<form class="comment-form" data-role="comment-form">' +
      '<img class="comment-form__avatar" src="assets/images/avatar.jpg" alt="当前用户头像" width="40" height="40">' +
      '<div class="comment-form__pill card">' +
      '<label class="sr-only" for="comment-input">输入评论</label>' +
      '<input class="comment-form__input" id="comment-input" type="text" placeholder="输入以加入讨论串......" autocomplete="off">' +
      '<span class="comment-form__more" aria-hidden="true">' + ui.icon('more') + '</span>' +
      '<button class="comment-form__send" type="submit" aria-label="发送评论">' + ui.icon('send') + '</button>' +
      '</div>' +
      '</form>' +
      '<div class="comment-deck" data-role="comment-deck">' +
      '<span class="comment-deck__layer comment-deck__layer--back2 card" aria-hidden="true"></span>' +
      '<span class="comment-deck__layer comment-deck__layer--back1 card" aria-hidden="true"></span>' +
      '<div data-role="main-slot"></div>' +
      '</div>' +
      '<div class="reply-panel card" data-role="reply-panel"></div>' +
      '<form class="reply-composer" data-role="reply-form">' +
      '<img class="reply-composer__avatar" src="' + ui.esc(src.draft.avatar) + '" alt="当前用户头像" width="40" height="40">' +
      '<div class="reply-composer__card card">' +
      '<label class="sr-only" for="reply-input">回复内容</label>' +
      '<textarea class="reply-composer__input" id="reply-input" rows="2" spellcheck="false">' + ui.esc(src.draft.text) + '</textarea>' +
      '<span class="reply-composer__meta" data-role="reply-to">回复：' + ui.esc(src.draft.replyTo) + '</span>' +
      '<span class="reply-composer__more" aria-hidden="true">' + ui.icon('kebab') + '</span>' +
      '<button class="reply-composer__send" type="submit" aria-label="发送回复">' + ui.icon('send') + '</button>' +
      '</div>' +
      '</form>';

    const totalEl = slot.querySelector('[data-role="comment-total"]');
    const chapterEl = slot.querySelector('[data-role="comments-chapter"]');
    const mainSlot = slot.querySelector('[data-role="main-slot"]');
    const replyPanel = slot.querySelector('[data-role="reply-panel"]');
    const commentForm = slot.querySelector('[data-role="comment-form"]');
    const commentInput = slot.querySelector('#comment-input');
    const replyForm = slot.querySelector('[data-role="reply-form"]');
    const replyInput = slot.querySelector('#reply-input');
    const replyToEl = slot.querySelector('[data-role="reply-to"]');
    let replyTarget = src.draft.replyTo;

    function renderMain() {
      mainSlot.innerHTML = renderMainComment();
    }

    function renderReplies() {
      replyPanel.innerHTML = state.replies.map(renderReply).join('');
      replyPanel.hidden = state.replies.length === 0;
    }

    function syncTotal() {
      totalEl.textContent = String(state.total);
    }

    /* ---------- 点赞（主评论 / 回复） ---------- */
    slot.addEventListener('click', function (event) {
      const likeBtn = event.target.closest('[data-action="like"]');
      if (likeBtn) {
        const host = likeBtn.closest('.comment-card, .reply');
        let item;
        if (host.classList.contains('comment-card')) item = state.main;
        else item = state.replies[Number(host.getAttribute('data-reply'))];
        if (!item) return;
        item.liked = !item.liked;
        item.likes += item.liked ? 1 : -1;
        const countEl = likeBtn.parentNode.querySelector('[data-role="like-count"]');
        if (countEl) countEl.textContent = String(item.likes);
        likeBtn.classList.toggle('is-liked', item.liked);
        likeBtn.setAttribute('aria-pressed', String(item.liked));
        likeBtn.setAttribute('aria-label', '点赞（当前 ' + item.likes + ' 个赞）');
        return;
      }
      const replyBtn = event.target.closest('[data-action="reply"]');
      if (replyBtn) {
        const to = replyBtn.getAttribute('data-reply-to');
        if (to) {
          replyTarget = to;
          replyToEl.textContent = '回复：' + replyTarget;
          replyInput.focus();
          const end = replyInput.value.length;
          try { replyInput.setSelectionRange(end, end); } catch (error) { /* ignore */ }
        }
      }
    });

    /* ---------- 主评论发布 ---------- */
    commentForm.addEventListener('submit', function (event) {
      event.preventDefault();
      const value = commentInput.value.trim();
      if (!value) {
        commentInput.focus();
        return;
      }
      state.main = {
        id: 'c-' + Date.now(),
        author: '我',
        avatar: 'assets/images/avatar.jpg',
        likes: 0,
        liked: false,
        date: today(),
        text: value,
        emoji: ''
      };
      state.total += 1;
      syncTotal();
      renderMain();
      commentInput.value = '';
      commentInput.focus();
    });

    /* ---------- 回复发布 ---------- */
    replyForm.addEventListener('submit', function (event) {
      event.preventDefault();
      const value = replyInput.value.trim();
      if (!value) {
        replyInput.focus();
        return;
      }
      state.replies.push({
        id: 'r-' + Date.now(),
        author: '我',
        avatar: 'assets/images/avatar.jpg',
        replyTo: replyTarget,
        likes: 0,
        liked: false,
        date: today(),
        text: value
      });
      replyInput.value = '';
      renderReplies();
      replyInput.focus();
    });

    /* ---------- 章节切换时同步标题 ---------- */
    TCO.bus.on('article:change', function (payload) {
      if (chapterEl && payload && payload.chapter) chapterEl.textContent = payload.chapter.label || payload.chapter.title || '';
    });

    renderMain();
    renderReplies();
    syncTotal();
  };
})(window.TCO = window.TCO || {});

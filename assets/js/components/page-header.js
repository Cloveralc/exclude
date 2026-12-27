/**
 * 作品标题区 + 操作按钮
 * - 收藏：切换 aria-pressed，并通知信息卡更新收藏数（345 ↔ 346）
 * - 分享：复制当前作品链接（不依赖系统分享面板，保证各端一致）
 * - 关注作者：切换关注状态
 */
(function (TCO) {
  'use strict';

  TCO.components = TCO.components || {};

  TCO.components['work-head'] = function (slot) {
    const ui = TCO.ui;
    const article = TCO.data.article;
    const FAV_KEY = 'tco:favorited';
    const FOLLOW_KEY = 'tco:following';

    slot.innerHTML =
      '<section class="work-head" aria-labelledby="work-title">' +
      '<div class="work-head__title">' +
      ui.icon('hash', 'work-head__hash') +
      '<h1 id="work-title">' +
      ui.esc(article.workTitle) +
      '</h1>' +
      '</div>' +
      '<div class="work-actions" role="group" aria-label="作品操作">' +
      '<div class="action-pill">' +
      '<button class="action-btn" type="button" data-action="favorite" aria-pressed="false" aria-label="收藏作品" title="收藏作品">' +
      '<span class="action-btn__idle">' +
      ui.icon('action-star') +
      '</span>' +
      '<span class="action-btn__active">' +
      ui.icon('star-fill') +
      '</span>' +
      '</button>' +
      '<button class="action-btn action-btn--share" type="button" data-action="share" aria-label="分享作品" title="分享作品">' +
      ui.icon('action-share') +
      '</button>' +
      '</div>' +
      '<button class="action-circle" type="button" data-action="follow" aria-pressed="false" aria-label="关注作者 Pickachu-Q" title="关注作者">' +
      '<span class="action-btn__idle">' +
      ui.icon('action-plus') +
      '</span>' +
      '<span class="action-btn__active">' +
      ui.icon('check') +
      '</span>' +
      '</button>' +
      '</div>' +
      '</section>';

    const favBtn = slot.querySelector('[data-action="favorite"]');
    const shareBtn = slot.querySelector('[data-action="share"]');
    const followBtn = slot.querySelector('[data-action="follow"]');

    function paintFavorite(favorited) {
      favBtn.setAttribute('aria-pressed', String(favorited));
      favBtn.setAttribute('aria-label', favorited ? '取消收藏作品' : '收藏作品');
      favBtn.title = favorited ? '取消收藏' : '收藏作品';
    }

    function paintFollow(following) {
      followBtn.setAttribute('aria-pressed', String(following));
      followBtn.setAttribute('aria-label', following ? '取消关注作者 Pickachu-Q' : '关注作者 Pickachu-Q');
      followBtn.title = following ? '取消关注' : '关注作者';
    }

    let favorited = Boolean(ui.storage.get(FAV_KEY, false));
    let following = Boolean(ui.storage.get(FOLLOW_KEY, false));
    paintFavorite(favorited);
    paintFollow(following);

    favBtn.addEventListener('click', function () {
      favorited = !favorited;
      ui.storage.set(FAV_KEY, favorited);
      paintFavorite(favorited);
      TCO.bus.emit('favoritechange', { favorited: favorited });
      TCO.bus.emit('toast', {
        message: favorited ? '已收藏《' + article.workTitle + '》' : '已取消收藏'
      });
    });

    followBtn.addEventListener('click', function () {
      following = !following;
      ui.storage.set(FOLLOW_KEY, following);
      paintFollow(following);
      TCO.bus.emit('toast', {
        message: following ? '已关注 Pickachu-Q' : '已取消关注 Pickachu-Q'
      });
    });

    shareBtn.addEventListener('click', function () {
      // 复制作品链接：不依赖系统分享面板，桌面与移动端行为一致
      const url = location.href.split('#')[0];
      ui.copyText(url).then(function (ok) {
        TCO.bus.emit('toast', {
          message: ok ? '分享链接已复制' : '复制失败，请手动复制浏览器地址'
        });
      });
    });
  };
})(window.TCO = window.TCO || {});

/**
 * 通用模态弹窗（基于原生 <dialog>，自带焦点陷阱与 Esc 关闭）
 * 用法：TCO.dialog.open({ eyebrow, title, html, onMount(panel, api) })
 */
(function (TCO) {
  'use strict';

  TCO.components = TCO.components || {};

  TCO.components.dialog = function (dialog) {
    let options = null;
    let opener = null;

    function panelTemplate() {
      const eyebrow = options.eyebrow
        ? '<p class="modal__eyebrow">' + TCO.ui.esc(options.eyebrow) + '</p>'
        : '';
      return (
        '<div class="modal__panel" role="document">' +
        '<button class="modal__close" type="button" data-dialog-close aria-label="关闭弹窗">' +
        TCO.ui.icon('close') +
        '</button>' +
        eyebrow +
        '<h2 class="modal__title" id="site-dialog-title">' +
        TCO.ui.esc(options.title) +
        '</h2>' +
        '<div class="modal__body">' +
        (options.html || '') +
        '</div>' +
        '</div>'
      );
    }

    function close() {
      if (dialog.open) dialog.close();
    }

    const api = { close: close, open: open, get element() { return dialog; } };

    function open(nextOptions) {
      options = nextOptions || {};
      opener = document.activeElement;
      dialog.innerHTML = panelTemplate();
      dialog.setAttribute('aria-labelledby', 'site-dialog-title');
      if (typeof dialog.showModal === 'function') {
        if (!dialog.open) dialog.showModal();
      } else {
        dialog.setAttribute('open', '');
      }
      document.body.classList.add('is-locked');

      const panel = dialog.querySelector('.modal__panel');
      const focusTarget =
        dialog.querySelector('[data-autofocus]') ||
        dialog.querySelector('input:not([type="hidden"]), select, textarea') ||
        dialog.querySelector('.modal__close');

      window.requestAnimationFrame(function () {
        if (focusTarget && typeof focusTarget.focus === 'function') {
          focusTarget.focus({ preventScroll: true });
        }
      });

      if (typeof options.onMount === 'function') options.onMount(panel, api);
    }

    dialog.addEventListener('click', function (event) {
      if (event.target === dialog) {
        close();
        return;
      }
      const closer = event.target.closest ? event.target.closest('[data-dialog-close]') : null;
      if (closer && dialog.contains(closer)) close();
    });

    dialog.addEventListener('close', function () {
      document.body.classList.remove('is-locked');
      dialog.innerHTML = '';
      const previous = opener;
      options = null;
      opener = null;
      if (previous && typeof previous.focus === 'function' && document.contains(previous)) {
        previous.focus({ preventScroll: true });
      }
    });

    TCO.dialog = api;
  };
})(window.TCO = window.TCO || {});

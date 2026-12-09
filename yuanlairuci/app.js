/* ==========================================================================
   元来如此 · 独立专栏页交互与增量数据加载
   1. 优先保留 index.html 静态预渲染内容，确保微信 WebView 首屏零等待渲染；
   2. 异步拉取 ./catalog.json 覆盖刷新，后续仅需增量修改 catalog.json 即可生效。
   ========================================================================== */
(function () {
  'use strict';

  var toastTimer = null;

  function esc(str) {
    return String(str == null ? '' : str)
      .replace(/&/g, '&amp;')
      .replace(/</g, '&lt;')
      .replace(/>/g, '&gt;')
      .replace(/"/g, '&quot;')
      .replace(/'/g, '&#39;');
  }

  function showToast(msg) {
    var el = document.getElementById('toast');
    if (!el) return;
    el.textContent = msg;
    el.classList.add('show');
    clearTimeout(toastTimer);
    toastTimer = setTimeout(function () {
      el.classList.remove('show');
    }, 2600);
  }

  function copyText(text, msg) {
    if (navigator.clipboard && navigator.clipboard.writeText) {
      navigator.clipboard.writeText(text).then(
        function () { showToast(msg); },
        function () { fallbackCopy(text, msg); }
      );
    } else {
      fallbackCopy(text, msg);
    }
  }

  function fallbackCopy(text, msg) {
    try {
      var ta = document.createElement('textarea');
      ta.value = text;
      ta.setAttribute('readonly', '');
      ta.style.position = 'fixed';
      ta.style.opacity = '0';
      document.body.appendChild(ta);
      ta.select();
      ta.setSelectionRange(0, text.length);
      document.execCommand('copy');
      ta.remove();
      showToast(msg);
    } catch (_) {
      showToast('请手动复制：' + text);
    }
  }

  function bindCopyButtons() {
    var btns = document.querySelectorAll('[data-copy]');
    for (var i = 0; i < btns.length; i++) {
      (function (btn) {
        if (btn.dataset.copyBound === '1') return;
        btn.dataset.copyBound = '1';
        btn.addEventListener('click', function () {
          copyText(btn.dataset.copy, btn.dataset.toast || ('已复制：' + btn.dataset.copy));
        });
      })(btns[i]);
    }
  }

  function renderCatalog(data) {
    if (!data) return;

    var articles = Array.isArray(data.articles) ? data.articles : [];
    var videos = Array.isArray(data.videos) ? data.videos : [];
    var upcoming = Array.isArray(data.upcomingTopics) ? data.upcomingTopics : [];

    var elArticleCount = document.getElementById('article-count');
    var elJumpArticleCount = document.getElementById('jump-article-count');
    var elVideoCount = document.getElementById('video-count');
    var elJumpVideoCount = document.getElementById('jump-video-count');
    if (elArticleCount) elArticleCount.textContent = '共 ' + articles.length + ' 篇';
    if (elJumpArticleCount) elJumpArticleCount.textContent = String(articles.length);
    if (elVideoCount) elVideoCount.textContent = '已发 ' + videos.length + ' 集';
    if (elJumpVideoCount) elJumpVideoCount.textContent = String(videos.length);

    var articleList = document.getElementById('article-list');
    if (articleList && articles.length) {
      articleList.innerHTML = articles.map(function (a, idx) {
        var no = a.no || String(idx + 1).padStart(2, '0');
        var latestTag = a.isLatest ? '<span class="tag-latest">最新</span>' : '';
        return (
          '<a class="article-card" href="' + esc(a.url) + '" rel="noopener">' +
            '<span class="article-no">' + esc(no) + '</span>' +
            '<div class="article-main">' +
              '<div class="article-title-row">' +
                '<span class="article-title">' + esc(a.title) + '</span>' +
                latestTag +
              '</div>' +
              '<div class="article-meta">' +
                '<span>' + esc(a.date) + '</span>' +
                '<span>微信公众号「问思狸狸」· 点击直达</span>' +
              '</div>' +
            '</div>' +
            '<span class="article-arrow" aria-hidden="true">→</span>' +
          '</a>'
        );
      }).join('');
    }

    var upcomingEl = document.getElementById('upcoming-tags');
    if (upcomingEl && upcoming.length) {
      upcomingEl.innerHTML = upcoming.map(function (topic) {
        return '<span class="upcoming-tag">' + esc(topic) + '</span>';
      }).join('');
    }

    var videoGrid = document.getElementById('video-grid');
    if (videoGrid && videos.length) {
      videoGrid.innerHTML = videos.map(function (v) {
        var latestTag = v.isLatest ? '<span class="tag-latest">最新</span>' : '';
        var companion = v.articleUrl
          ? '<a class="video-article-link" href="' + esc(v.articleUrl) + '" rel="noopener">[读配套图文]</a>'
          : '';
        return (
          '<article class="video-item">' +
            '<span class="video-code">' + esc(v.code) + '</span>' +
            '<div class="video-body">' +
              '<h3 class="video-title">' + esc(v.title) + '</h3>' +
              '<div class="video-meta">' +
                '<span>' + esc(v.date) + '</span>' +
                latestTag +
                companion +
              '</div>' +
            '</div>' +
          '</article>'
        );
      }).join('');
    }

    var updatedEl = document.getElementById('updated-at');
    if (updatedEl && data.updatedAt) {
      updatedEl.textContent = '台账更新：' + data.updatedAt;
    }

    bindCopyButtons();
  }

  bindCopyButtons();

  // Live refresh from catalog.json (works on HTTPS / HTTP; silently falls back to pre-rendered HTML on file://)
  if (window.fetch && window.location.protocol !== 'file:') {
    fetch('./catalog.json', { cache: 'no-cache' })
      .then(function (res) {
        if (!res.ok) throw new Error('HTTP ' + res.status);
        return res.json();
      })
      .then(renderCatalog)
      .catch(function () { /* keep static pre-rendered HTML */ });
  }
})();

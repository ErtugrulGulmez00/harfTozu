// ============================================
// HarfTozu — Reader View Logic
// Satır içi yorum + okuma deneyimi
// ============================================
import { apiService } from './apiService.js';
import { appStore } from './stateManager.js';

export const readerView = {
  commentCounts: {},

  /**
   * Okuma sayfasını başlat
   */
  async init(slug) {
    const post = await apiService.getPostBySlug(slug);
    if (!post) {
      document.getElementById('reader-content').innerHTML = '<div class="empty-state"><div class="empty-state__icon">📄</div><div class="empty-state__title">Eser Bulunamadı</div></div>';
      return;
    }

    appStore.setState('readerPost', post);
    await apiService.incrementViewCount(post.id);

    // Beğeni ve yer imi durumu
    const [liked, bookmarked] = await Promise.all([
      apiService.checkLikeStatus(post.id),
      apiService.checkBookmarkStatus(post.id)
    ]);
    appStore.batchUpdate({ readerLiked: liked, readerBookmarked: bookmarked });

    this.renderHeader(post);
    this.renderContent(post);
    this.renderFAB(post);
    this.initProgressBar();
    await this.loadCommentCounts(post.id);
    this.updateMetaTags(post);
  },

  renderHeader(post) {
    const header = document.getElementById('reader-header');
    if (!header) return;
    const typeLabels = { poem: 'Şiir', story: 'Öykü', essay: 'Deneme', quote: 'Söz' };
    const date = new Date(post.created_at).toLocaleDateString('tr-TR', { year: 'numeric', month: 'long', day: 'numeric' });
    const initial = (post.author?.display_name || 'A')[0].toUpperCase();

    header.innerHTML = `
      <span class="reader__type">${typeLabels[post.type] || post.type}</span>
      <h1 class="reader__title animate-fade-in-up">${post.title}</h1>
      <div class="reader__author-bar">
        <div class="avatar avatar--md">${initial}</div>
        <div>
          <div class="reader__author-name">${post.author?.display_name || 'Anonim'}</div>
          <div class="reader__date">${date}</div>
        </div>
      </div>
      <div class="reader__meta-row">
        <span class="reader__meta-item">👁 ${this.formatNumber(post.view_count)}</span>
        <span class="reader__meta-item">❤️ ${this.formatNumber(post.like_count)}</span>
        <span class="reader__meta-item">💬 ${post.comment_count}</span>
        <span class="reader__meta-item">📖 ${post.reading_time_minutes} dk</span>
      </div>
      <div class="reader__divider"></div>
    `;
  },

  renderContent(post) {
    const container = document.getElementById('reader-content');
    if (!container) return;

    container.className = 'reader__content';
    if (post.type === 'poem') container.classList.add('reader__content--poem');
    else if (post.type === 'quote') container.classList.add('reader__content--quote');
    else container.classList.add('reader__content--prose');

    if (post.type === 'quote') {
      container.innerHTML = `<blockquote>${post.content}</blockquote><p class="quote-card__author">— ${post.author?.display_name || 'Anonim'}</p>`;
      return;
    }

    // Paragrafları işle
    const lines = post.content.split('\n');
    let html = '';
    let pIndex = 0;

    if (post.type === 'poem') {
      lines.forEach((line, i) => {
        if (line.trim() === '') {
          html += '<div class="stanza-break"></div>';
        } else {
          html += `<div class="reader__paragraph" data-paragraph-index="${pIndex}">
            <p>${line}</p>
            <button class="reader__paragraph-action" onclick="window.harfTozu.openParagraphComment(${pIndex})" title="Yorum bırak">💬</button>
          </div>`;
          pIndex++;
        }
      });
    } else {
      // Düzyazı: Boş satırlarda paragraf böl
      const paragraphs = post.content.split(/\n\n+/);
      paragraphs.forEach((para, i) => {
        if (para.trim()) {
          html += `<div class="reader__paragraph" data-paragraph-index="${i}">
            <p>${para.trim()}</p>
            <button class="reader__paragraph-action" onclick="window.harfTozu.openParagraphComment(${i})" title="Yorum bırak">💬</button>
          </div>`;
        }
      });
    }

    container.innerHTML = html;
  },

  renderFAB(post) {
    const fab = document.getElementById('reader-fab');
    if (!fab) return;
    const liked = appStore.getState('readerLiked');
    const bookmarked = appStore.getState('readerBookmarked');

    fab.innerHTML = `
      <button class="reader__fab-btn ${liked ? 'active' : ''}" id="fab-like" onclick="window.harfTozu.toggleLike()">
        <span class="fab-icon fab-icon--heart">${liked ? '❤️' : '🤍'}</span>
        <span class="reader__fab-count" id="like-count">${this.formatNumber(post.like_count)}</span>
      </button>
      <div class="reader__fab-divider"></div>
      <button class="reader__fab-btn" id="fab-comment" onclick="window.harfTozu.toggleCommentPanel()">
        <span class="fab-icon">💬</span>
        <span>${post.comment_count}</span>
      </button>
      <div class="reader__fab-divider"></div>
      <button class="reader__fab-btn ${bookmarked ? 'active' : ''}" id="fab-bookmark" onclick="window.harfTozu.toggleBookmark()">
        <span class="fab-icon">${bookmarked ? '🔖' : '📑'}</span>
      </button>
      <div class="reader__fab-divider"></div>
      <button class="reader__fab-btn" id="fab-share" onclick="window.harfTozu.openShareModal()">
        <span class="fab-icon">📤</span>
      </button>
    `;
  },

  initProgressBar() {
    const progressBar = document.getElementById('reading-progress');
    if (!progressBar) return;
    window.addEventListener('scroll', () => {
      const scrollTop = window.scrollY;
      const docHeight = document.documentElement.scrollHeight - window.innerHeight;
      const progress = docHeight > 0 ? (scrollTop / docHeight) * 100 : 0;
      progressBar.style.width = `${Math.min(progress, 100)}%`;
    });
  },

  async loadCommentCounts(postId) {
    this.commentCounts = await apiService.getCommentCounts(postId);
    // Yorum olan paragraflara gösterge ekle
    Object.entries(this.commentCounts).forEach(([idx, count]) => {
      const el = document.querySelector(`[data-paragraph-index="${idx}"]`);
      if (el) {
        el.classList.add('reader__paragraph--has-comments');
        const badge = document.createElement('span');
        badge.className = 'reader__paragraph-comment-count';
        badge.textContent = count;
        el.appendChild(badge);
      }
    });
  },

  updateMetaTags(post) {
    document.title = `${post.title} — HarfTozu`;
    this._setMeta('description', post.excerpt || post.content.substring(0, 160));
    this._setMeta('og:title', `${post.title} — HarfTozu`);
    this._setMeta('og:description', post.excerpt || post.content.substring(0, 160));
    this._setMeta('og:type', 'article');
    this._setMeta('og:url', window.location.href);
    this._setMeta('twitter:card', 'summary_large_image');
  },

  _setMeta(name, content) {
    const attr = name.startsWith('og:') ? 'property' : 'name';
    let el = document.querySelector(`meta[${attr}="${name}"]`);
    if (!el) {
      el = document.createElement('meta');
      el.setAttribute(attr, name);
      document.head.appendChild(el);
    }
    el.setAttribute('content', content);
  },

  formatNumber(n) {
    if (n >= 1000) return (n / 1000).toFixed(1).replace('.0', '') + 'B';
    return String(n);
  }
};

export default readerView;

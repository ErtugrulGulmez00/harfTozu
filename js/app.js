// ============================================
// HarfTozu — App Bootstrap
// ============================================
import { appStore } from './stateManager.js';
import { themeManager } from './themeManager.js';
import { authService } from './authService.js';
import { apiService } from './apiService.js';
import { readerView } from './readerView.js';
import { shareCard } from './shareCard.js';
import { searchEngine } from './searchEngine.js';

// ============================================
// Global API (inline onclick'ler için)
// ============================================
window.harfTozu = {
  // Like toggle
  async toggleLike() {
    const post = appStore.getState('readerPost');
    if (!post) return;
    const result = await apiService.toggleLike(post.id);
    appStore.setState('readerLiked', result.liked);

    const btn = document.getElementById('fab-like');
    const countEl = document.getElementById('like-count');
    if (btn) {
      btn.classList.toggle('active', result.liked);
      btn.querySelector('.fab-icon--heart').textContent = result.liked ? '❤️' : '🤍';
      btn.querySelector('.fab-icon--heart').classList.add('animate-heart');
      setTimeout(() => btn.querySelector('.fab-icon--heart')?.classList.remove('animate-heart'), 500);
    }
    if (countEl && result.likeCount !== undefined) {
      countEl.textContent = readerView.formatNumber(result.likeCount);
    }
  },

  // Bookmark toggle
  async toggleBookmark() {
    const post = appStore.getState('readerPost');
    if (!post) return;
    const result = await apiService.toggleBookmark(post.id);
    appStore.setState('readerBookmarked', result.bookmarked);

    const btn = document.getElementById('fab-bookmark');
    if (btn) {
      btn.classList.toggle('active', result.bookmarked);
      btn.querySelector('.fab-icon').textContent = result.bookmarked ? '🔖' : '📑';
      btn.querySelector('.fab-icon').classList.add('animate-bookmark');
      setTimeout(() => btn.querySelector('.fab-icon')?.classList.remove('animate-bookmark'), 500);
    }
    showToast(result.bookmarked ? 'Kitaplığa eklendi' : 'Kitaplıktan çıkarıldı', 'success');
  },

  // Comment panel toggle
  toggleCommentPanel() {
    const panel = document.getElementById('comment-panel');
    if (panel) {
      const isOpen = panel.classList.toggle('open');
      appStore.setState('commentPanelOpen', isOpen);
      if (isOpen) this.loadAllComments();
    }
  },

  // Paragraf bazlı yorum aç
  async openParagraphComment(paragraphIndex) {
    appStore.setState('commentParagraphIndex', paragraphIndex);
    const panel = document.getElementById('comment-panel');
    if (panel && !panel.classList.contains('open')) {
      panel.classList.add('open');
      appStore.setState('commentPanelOpen', true);
    }
    await this.loadCommentsForParagraph(paragraphIndex);
  },

  // Tüm yorumları yükle
  async loadAllComments() {
    const post = appStore.getState('readerPost');
    if (!post) return;
    const comments = await apiService.getComments(post.id);
    this.renderComments(comments);
  },

  async loadCommentsForParagraph(idx) {
    const post = appStore.getState('readerPost');
    if (!post) return;
    const comments = await apiService.getComments(post.id, idx);
    this.renderComments(comments, idx);
  },

  renderComments(comments, paragraphIndex = null) {
    const body = document.getElementById('comment-panel-body');
    if (!body) return;
    const title = document.getElementById('comment-panel-title');
    if (title) {
      title.textContent = paragraphIndex !== null ? `Satır ${paragraphIndex + 1} — Yorumlar` : 'Tüm Yorumlar';
    }

    if (comments.length === 0) {
      body.innerHTML = '<div class="empty-state" style="padding:2rem"><div class="empty-state__icon">💬</div><p class="empty-state__text">Henüz yorum yok. İlk yorumu siz yazın!</p></div>';
      return;
    }

    body.innerHTML = comments.map(c => {
      const initial = (c.user?.display_name || 'A')[0].toUpperCase();
      const time = new Date(c.created_at).toLocaleDateString('tr-TR', { day: 'numeric', month: 'short' });
      return `<div class="comment">
        <div class="avatar avatar--sm">${initial}</div>
        <div class="comment__body">
          <span class="comment__author">${c.user?.display_name || 'Anonim'}</span>
          <span class="comment__time">${time}</span>
          <p class="comment__text">${c.content}</p>
        </div>
      </div>`;
    }).join('');
  },

  // Yorum gönder
  async submitComment() {
    const input = document.getElementById('comment-input');
    if (!input || !input.value.trim()) return;
    const post = appStore.getState('readerPost');
    if (!post) return;
    const paragraphIndex = appStore.getState('commentParagraphIndex');
    try {
      await apiService.addComment({ postId: post.id, content: input.value.trim(), paragraphIndex });
      input.value = '';
      showToast('Yorumunuz eklendi!', 'success');
      if (paragraphIndex !== null) await this.loadCommentsForParagraph(paragraphIndex);
      else await this.loadAllComments();
    } catch (err) {
      showToast('Yorum eklenirken hata oluştu.', 'error');
    }
  },

  // Share modal
  openShareModal() {
    const post = appStore.getState('readerPost');
    if (!post) return;

    // Seçili metin veya içerik
    const selection = window.getSelection();
    const selectedText = selection.toString().trim() || post.content.substring(0, 200);

    const canvas = shareCard.create({
      text: selectedText,
      author: post.author?.display_name || 'Anonim',
      type: post.type,
      title: post.title
    });

    const overlay = document.getElementById('share-modal-overlay');
    const preview = document.getElementById('share-preview');
    if (overlay && preview) {
      preview.innerHTML = '';
      const previewCanvas = document.createElement('canvas');
      previewCanvas.width = canvas.width;
      previewCanvas.height = canvas.height;
      previewCanvas.style.width = '100%';
      previewCanvas.style.height = 'auto';
      previewCanvas.style.borderRadius = '12px';
      previewCanvas.getContext('2d').drawImage(canvas, 0, 0);
      preview.appendChild(previewCanvas);
      overlay.classList.add('active');

      // Download & share buton handler
      document.getElementById('share-download')?.addEventListener('click', () => shareCard.download(canvas, `harftozu-${post.slug}.png`), { once: true });
      document.getElementById('share-native')?.addEventListener('click', () => shareCard.share(canvas, post.title), { once: true });
    }
  },

  closeShareModal() {
    document.getElementById('share-modal-overlay')?.classList.remove('active');
  },

  // Navigate
  goToPost(slug) {
    window.location.href = `reader.html?slug=${slug}`;
  },

  goToProfile(username) {
    window.location.href = `profile.html?user=${username}`;
  }
};

// ============================================
// TOAST SİSTEMİ
// ============================================
function showToast(message, type = 'info') {
  let container = document.getElementById('toast-container');
  if (!container) {
    container = document.createElement('div');
    container.id = 'toast-container';
    container.className = 'toast-container';
    document.body.appendChild(container);
  }
  const toast = document.createElement('div');
  toast.className = `toast toast--${type}`;
  const icons = { success: '✅', error: '❌', info: 'ℹ️' };
  toast.innerHTML = `<span>${icons[type] || 'ℹ️'}</span><span>${message}</span>`;
  container.appendChild(toast);
  setTimeout(() => { toast.style.opacity = '0'; setTimeout(() => toast.remove(), 300); }, 3000);
}
window.showToast = showToast;

// ============================================
// INIT
// ============================================
document.addEventListener('DOMContentLoaded', async () => {
  // Tema başlat
  themeManager.init();

  // Auth başlat
  await authService.init();

  // Tema toggle click
  document.getElementById('theme-toggle')?.addEventListener('click', () => themeManager.cycleTheme());

  // Auth state UI yansıması
  appStore.subscribe('isAuthenticated', (isAuth) => {
    const authBtn = document.getElementById('auth-btn');
    if (authBtn) {
      authBtn.textContent = isAuth ? '👤' : 'Giriş';
      authBtn.onclick = isAuth ? () => window.location.href = 'profile.html' : () => window.location.href = 'auth.html';
    }
  });

  // Arama input
  const searchInput = document.getElementById('search-input');
  if (searchInput) {
    searchInput.addEventListener('input', (e) => {
      searchEngine.debounceSearch(e.target.value);
    });
  }

  console.log('✦ HarfTozu başlatıldı');
});

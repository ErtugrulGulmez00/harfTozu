// ============================================
// HarfTozu — State Manager (Reactive)
// Proxy-tabanlı basit reactive state yönetimi
// ============================================

/**
 * Basit reactive store oluşturur
 * @param {Object} initialState - Başlangıç state'i
 * @returns {Object} Store nesnesi (state, subscribe, setState, getState)
 */
export function createStore(initialState = {}) {
  const listeners = new Map();

  const handler = {
    set(target, key, value) {
      const oldValue = target[key];
      target[key] = value;

      // Değişiklik varsa listener'ları çağır
      if (oldValue !== value) {
        const keyListeners = listeners.get(key) || [];
        keyListeners.forEach(callback => {
          try {
            callback(value, oldValue, key);
          } catch (err) {
            console.error(`State listener error [${key}]:`, err);
          }
        });

        // Wildcard listener'lar ('*')
        const wildcardListeners = listeners.get('*') || [];
        wildcardListeners.forEach(callback => {
          try {
            callback(value, oldValue, key);
          } catch (err) {
            console.error('Wildcard listener error:', err);
          }
        });
      }

      return true;
    }
  };

  const state = new Proxy({ ...initialState }, handler);

  return {
    state,

    /**
     * State değişikliğine abone ol
     * @param {string} key - İzlenecek state anahtarı ('*' = tümü)
     * @param {Function} callback - (newValue, oldValue, key) => void
     * @returns {Function} Aboneliği iptal fonksiyonu
     */
    subscribe(key, callback) {
      if (!listeners.has(key)) {
        listeners.set(key, []);
      }
      listeners.get(key).push(callback);

      // Unsubscribe fonksiyonu döndür
      return () => {
        const arr = listeners.get(key);
        const idx = arr.indexOf(callback);
        if (idx > -1) arr.splice(idx, 1);
      };
    },

    /**
     * State'i güncelle
     * @param {string} key
     * @param {*} value
     */
    setState(key, value) {
      state[key] = value;
    },

    /**
     * State'i oku
     * @param {string} key
     * @returns {*}
     */
    getState(key) {
      return state[key];
    },

    /**
     * Toplu güncelleme (batch — tek seferde birden fazla key)
     * @param {Object} updates - { key: value, ... }
     */
    batchUpdate(updates) {
      Object.entries(updates).forEach(([key, value]) => {
        state[key] = value;
      });
    }
  };
}

// ============================================
// Global Application Store
// ============================================
export const appStore = createStore({
  // Auth
  currentUser: null,
  isAuthenticated: false,

  // Theme
  theme: localStorage.getItem('harftozu-theme') || 'dark',

  // Current page / route
  currentPage: 'home',
  currentPost: null,

  // Feed
  posts: [],
  feedFilter: 'all', // 'all', 'poem', 'story', 'essay', 'quote'
  feedLoading: false,
  feedPage: 0,
  feedHasMore: true,

  // Reader
  readerPost: null,
  readerLiked: false,
  readerBookmarked: false,
  readerComments: [],
  readerChapters: [],
  readerCurrentChapter: 0,

  // Search
  searchQuery: '',
  searchResults: [],
  searchLoading: false,

  // UI
  commentPanelOpen: false,
  commentParagraphIndex: null,
  shareModalOpen: false,
  toasts: []
});

// Theme değişikliğini LocalStorage'a kaydet
appStore.subscribe('theme', (newTheme) => {
  localStorage.setItem('harftozu-theme', newTheme);
  document.documentElement.setAttribute('data-theme', newTheme);
});

export default appStore;

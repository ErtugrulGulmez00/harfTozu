// ============================================
// HarfTozu — Search Engine Wrapper
// ============================================
import { apiService } from './apiService.js';
import { appStore } from './stateManager.js';

export const searchEngine = {
  debounceTimer: null,

  async search(query) {
    if (!query || query.trim().length < 2) {
      appStore.batchUpdate({ searchResults: [], searchLoading: false });
      return;
    }
    appStore.setState('searchLoading', true);
    try {
      const results = await apiService.searchPosts(query.trim());
      appStore.batchUpdate({ searchResults: results, searchLoading: false, searchQuery: query });
    } catch (err) {
      console.error('Arama hatası:', err);
      appStore.batchUpdate({ searchResults: [], searchLoading: false });
    }
  },

  debounceSearch(query, delay = 300) {
    clearTimeout(this.debounceTimer);
    this.debounceTimer = setTimeout(() => this.search(query), delay);
  }
};
export default searchEngine;

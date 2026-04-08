// ============================================
// HarfTozu — Theme Manager
// Light / Dark / Papyrus tema yönetimi
// ============================================

import { appStore } from './stateManager.js';

const THEMES = ['light', 'dark', 'papyrus'];
const THEME_ICONS = {
  light: '☀️',
  dark: '🌙',
  papyrus: '📜'
};
const THEME_LABELS = {
  light: 'Aydınlık',
  dark: 'Karanlık',
  papyrus: 'Papirüs'
};

/**
 * Tema yöneticisi
 */
export const themeManager = {
  /**
   * Temayı başlat
   */
  init() {
    const savedTheme = appStore.getState('theme') || 'dark';
    this.setTheme(savedTheme);

    // Sistem tema tercihini dinle
    const mediaQuery = window.matchMedia('(prefers-color-scheme: dark)');
    mediaQuery.addEventListener('change', (e) => {
      // Kullanıcı manuel seçim yapmadıysa sistemi takip et
      if (!localStorage.getItem('harftozu-theme')) {
        this.setTheme(e.matches ? 'dark' : 'light');
      }
    });
  },

  /**
   * Temayı ayarla
   * @param {string} theme - 'light' | 'dark' | 'papyrus'
   */
  setTheme(theme) {
    if (!THEMES.includes(theme)) return;
    document.documentElement.setAttribute('data-theme', theme);
    appStore.setState('theme', theme);
    this.updateToggleButton();
  },

  /**
   * Sıradaki temaya geç
   */
  cycleTheme() {
    const currentIdx = THEMES.indexOf(appStore.getState('theme'));
    const nextIdx = (currentIdx + 1) % THEMES.length;
    this.setTheme(THEMES[nextIdx]);
  },

  /**
   * Toggle butonunu güncelle
   */
  updateToggleButton() {
    const btn = document.getElementById('theme-toggle');
    if (!btn) return;
    const theme = appStore.getState('theme');
    btn.innerHTML = THEME_ICONS[theme];
    btn.setAttribute('aria-label', `Tema: ${THEME_LABELS[theme]}`);
    btn.setAttribute('title', `Tema: ${THEME_LABELS[theme]} — Değiştirmek için tıklayın`);
  },

  /**
   * Mevcut temayı al
   * @returns {string}
   */
  getCurrentTheme() {
    return appStore.getState('theme');
  }
};

export default themeManager;

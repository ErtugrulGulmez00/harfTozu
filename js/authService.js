// ============================================
// HarfTozu — Auth Service
// ============================================
import { getSupabase, IS_DEMO_MODE } from './supabaseClient.js';
import { appStore } from './stateManager.js';

export const authService = {
  async init() {
    if (IS_DEMO_MODE) {
      const demoUser = JSON.parse(localStorage.getItem('harftozu-demo-user') || 'null');
      if (demoUser) {
        appStore.batchUpdate({ currentUser: demoUser, isAuthenticated: true });
      }
      return;
    }
    const supabase = getSupabase();
    if (!supabase) return;
    const { data: { session } } = await supabase.auth.getSession();
    if (session?.user) await this._setUser(session.user);
    supabase.auth.onAuthStateChange(async (event, session) => {
      if (event === 'SIGNED_IN' && session?.user) await this._setUser(session.user);
      else if (event === 'SIGNED_OUT') appStore.batchUpdate({ currentUser: null, isAuthenticated: false });
    });
  },

  async register({ email, password, username, displayName }) {
    if (IS_DEMO_MODE) {
      const u = { id: 'demo-' + Date.now(), email, username: username || email.split('@')[0], display_name: displayName || username, avatar_url: '' };
      localStorage.setItem('harftozu-demo-user', JSON.stringify(u));
      appStore.batchUpdate({ currentUser: u, isAuthenticated: true });
      return { user: u, error: null };
    }
    const supabase = getSupabase();
    const { data, error } = await supabase.auth.signUp({ email, password, options: { data: { username, display_name: displayName } } });
    return error ? { user: null, error: error.message } : { user: data.user, error: null };
  },

  async login({ email, password }) {
    if (IS_DEMO_MODE) {
      const u = { id: 'demo-user', email, username: email.split('@')[0], display_name: email.split('@')[0], avatar_url: '' };
      localStorage.setItem('harftozu-demo-user', JSON.stringify(u));
      appStore.batchUpdate({ currentUser: u, isAuthenticated: true });
      return { user: u, error: null };
    }
    const supabase = getSupabase();
    const { data, error } = await supabase.auth.signInWithPassword({ email, password });
    return error ? { user: null, error: error.message } : { user: data.user, error: null };
  },

  async loginWithGoogle() {
    if (IS_DEMO_MODE) return { error: 'Demo modda Google OAuth desteklenmez.' };
    const supabase = getSupabase();
    const { error } = await supabase.auth.signInWithOAuth({ provider: 'google', options: { redirectTo: window.location.origin } });
    return error ? { error: error.message } : { error: null };
  },

  async logout() {
    if (IS_DEMO_MODE) { localStorage.removeItem('harftozu-demo-user'); }
    else { const s = getSupabase(); await s.auth.signOut(); }
    appStore.batchUpdate({ currentUser: null, isAuthenticated: false });
  },

  async _setUser(authUser) {
    const supabase = getSupabase();
    const { data: profile } = await supabase.from('profiles').select('*').eq('id', authUser.id).single();
    appStore.batchUpdate({
      currentUser: profile || { id: authUser.id, email: authUser.email, username: authUser.email?.split('@')[0], display_name: authUser.user_metadata?.display_name || authUser.email?.split('@')[0] },
      isAuthenticated: true
    });
  }
};
export default authService;

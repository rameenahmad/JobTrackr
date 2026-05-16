import { create } from 'zustand';
import { persist } from 'zustand/middleware';
import { api } from '../lib/api';

export const useAuthStore = create(
  persist(
    (set) => ({
      user: null,
      token: null,
      isAuthenticated: false,
      isLoading: false,
      error: null,

      login: async (email, password) => {
        set({ isLoading: true, error: null });
        try {
          const data = await api('/auth/login', {
            method: 'POST',
            body: JSON.stringify({ email, password }),
          });
          set({
            user: data.user,
            token: data.session.access_token,
            isAuthenticated: true,
            isLoading: false,
          });
          return true;
        } catch (error) {
          set({ error: error.message, isLoading: false, isAuthenticated: false });
          return false;
        }
      },

      signup: async (email, password, name) => {
        set({ isLoading: true, error: null });
        try {
          // Supabase signup flow might require login immediately after if auto-confirm is off
          // If auto-confirm is ON, we might get user info, but no session directly unless signInWithPassword is used.
          // Because of how the API is built, a successful signup returns user object but not a full session yet (or depending on settings).
          // We'll trust the API, if it doesn't return a session, we redirect to login, OR we just attempt login.
          const data = await api('/auth/signup', {
            method: 'POST',
            body: JSON.stringify({ email, password, name }),
          });
          set({ isLoading: false });
          return true; // Indicate success 
        } catch (error) {
          set({ error: error.message, isLoading: false });
          return false;
        }
      },

      logout: async () => {
        try {
          await api('/auth/logout', { method: 'POST' });
        } catch (e) {
          // Ignore network errors on logout
        } finally {
          set({ user: null, token: null, isAuthenticated: false });
          // Clear cached job data so next user doesn't see stale cards
          localStorage.removeItem('jobtrackr-applications');
        }
      },
      
      clearError: () => set({ error: null }),
    }),
    {
      name: 'jobtrackr-auth',
      partialize: (state) => ({ token: state.token, user: state.user, isAuthenticated: state.isAuthenticated }),
    }
  )
);

import { reactive } from 'vue';
import { useAuthStore } from '../stores/auth';
import { useToastStore } from '../stores/toast';
import { API_BASE } from '../stores/siteNav';
import { authHeaders } from '../utils/playground';

export const usePlaygroundStreak = () => {
  const auth = useAuthStore();
  const toast = useToastStore();

  const state = reactive({
    loaded: false,
    loading: false,
    currentStreak: 0,
    bestStreak: 0,
    totalDays: 0,
    achievements: [],
  });

  const load = async () => {
    if (!auth.user || !auth.token || state.loading) return;
    state.loading = true;
    try {
      const res = await fetch(`${API_BASE}/v1/playground/streak`, {
        headers: authHeaders(auth.token),
      });
      if (!res.ok) throw new Error(`HTTP ${res.status}`);
      const data = await res.json();
      state.currentStreak = data.current_streak || 0;
      state.bestStreak = data.best_streak || 0;
      state.totalDays = data.total_days || 0;
      state.achievements = data.achievements || [];
      state.loaded = true;
    } catch {
      // Silent: streak panel is non-critical.
    } finally {
      state.loading = false;
    }
  };

  const reset = () => {
    state.loaded = false;
    state.loading = false;
    state.currentStreak = 0;
    state.bestStreak = 0;
    state.totalDays = 0;
    state.achievements = [];
  };

  return { state, load, reset };
};

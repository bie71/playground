import { defineStore } from 'pinia';
import { ref } from 'vue';

const THEME_KEY = 'portfolio-theme';

export const useThemeStore = defineStore('theme', () => {
  const getInitialTheme = () => {
    if (typeof window === 'undefined') return 'dark';
    const stored = window.localStorage.getItem(THEME_KEY);
    if (stored === 'light' || stored === 'dark') {
      return stored;
    }
    const prefersLight = window.matchMedia('(prefers-color-scheme: light)').matches;
    return prefersLight ? 'light' : 'dark';
  };

  const theme = ref(getInitialTheme());

  const applyTheme = (newTheme) => {
    theme.value = newTheme;
    if (typeof document !== 'undefined') {
      document.documentElement.setAttribute('data-theme', newTheme);
      document.documentElement.classList.toggle('dark', newTheme === 'dark');
    }
    if (typeof window !== 'undefined') {
      window.localStorage.setItem(THEME_KEY, newTheme);
    }
  };

  const toggleTheme = () => {
    applyTheme(theme.value === 'light' ? 'dark' : 'light');
  };

  const initTheme = () => {
    applyTheme(theme.value);
  };

  return { theme, toggleTheme, applyTheme, initTheme };
});

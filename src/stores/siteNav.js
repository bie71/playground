import { defineStore } from 'pinia';
import { ref } from 'vue';

export const API_BASE = (import.meta.env.VITE_API_BASE || 'https://api.idebox.my.id').replace(/\/+$/, '');
export const PORTFOLIO_ORIGIN = (
  import.meta.env.VITE_PORTFOLIO_ORIGIN || 'https://www.idebox.my.id'
).replace(/\/+$/, '');

const DEFAULT_BRAND = {
  name: 'Bie77',
  sub: 'dev',
  status: 'Social Space',
  headerCtaText: '',
  headerCtaTarget: 'contact',
  favicon: '',
  playgroundFavicon: '',
};

export const useSiteNavStore = defineStore('siteNav', () => {
  const brand = ref({ ...DEFAULT_BRAND });

  const loadRemoteConfig = async () => {
    try {
      const res = await fetch(`${API_BASE}/v1/site/config`);
      if (!res.ok) return;
      const payload = await res.json();
      const cfg = payload?.data;
      if (!payload?.configured || !cfg) return;

      if (cfg.brand) {
        brand.value = { ...DEFAULT_BRAND, ...cfg.brand };
      }
    } catch {
      // Keep defaults when offline/unreachable
    }
  };

  return {
    brand,
    loadRemoteConfig,
  };
});

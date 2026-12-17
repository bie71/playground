import { defineStore } from 'pinia';
import { computed, ref } from 'vue';

export const API_BASE = (import.meta.env.VITE_API_BASE || 'https://api.idebox.my.id').replace(/\/+$/, '');
export const PORTFOLIO_ORIGIN = (
  import.meta.env.VITE_PORTFOLIO_ORIGIN || 'https://www.idebox.my.id'
).replace(/\/+$/, '');

const DEFAULT_BRAND = {
  name: 'Bie77',
  sub: 'dev',
  status: 'Open for Work',
  headerCtaText: 'Mari Diskusi',
  headerCtaTarget: 'contact',
  favicon: '',
  playgroundFavicon: '',
};

const DEFAULT_NAV_LINKS = [
  { id: 'hero', label: 'Beranda', href: `${PORTFOLIO_ORIGIN}/#hero`, to: '', children: [] },
  { id: 'about', label: 'Tentang', href: `${PORTFOLIO_ORIGIN}/#about`, to: '', children: [] },
  { id: 'portfolio', label: 'Proyek', href: `${PORTFOLIO_ORIGIN}/#portfolio`, to: '', children: [] },
  {
    id: 'idebox',
    label: 'Idebox',
    href: '',
    to: '',
    children: [
      { id: 'tools', label: 'Tools', href: `${PORTFOLIO_ORIGIN}/tools`, to: '' },
      { id: 'news', label: 'News', href: `${PORTFOLIO_ORIGIN}/news`, to: '' },
      { id: 'docs', label: 'Docs', href: `${PORTFOLIO_ORIGIN}/docs`, to: '' },
      { id: 'playground', label: 'Playground', href: '/', to: '' },
    ],
  },
  { id: 'contact', label: 'Kontak', href: `${PORTFOLIO_ORIGIN}/#contact`, to: '', children: [] },
];

const DEFAULT_FOOTER = {
  brand: 'Bie77.dev',
  tagline: 'Membangun aplikasi web dan mobile berskala produksi.',
  copyright: '© 2026 Habibi (Bie77). All rights reserved.',
  location: 'Indonesia',
  backToTopLabel: 'Ke Atas',
};

const normalizeTargetHref = (item) => {
  const to = (item?.to || '').trim();
  const href = (item?.href || '').trim();
  const raw = to || href;
  if (!raw) return '';

  if (
    raw === '/playground' ||
    raw === '/playground/' ||
    raw.startsWith('https://playground.idebox.my.id')
  ) {
    return '/';
  }
  if (/^https?:\/\//i.test(raw)) return raw;
  if (raw.startsWith('#')) return `${PORTFOLIO_ORIGIN}/${raw}`;
  if (raw.startsWith('/')) return `${PORTFOLIO_ORIGIN}${raw}`;
  return `${PORTFOLIO_ORIGIN}/${raw}`;
};

const mapNavItem = (item, idx) => {
  const children = Array.isArray(item?.children)
    ? item.children
        .filter((c) => typeof c?.label === 'string' && c.label.trim().length > 0)
        .map((c, cIdx) => ({
          id: c.id || `sub-${idx}-${cIdx}`,
          label: c.label.trim(),
          href: normalizeTargetHref(c),
        }))
        .filter((c) => c.href.length > 0)
    : [];
  return {
    id: item?.id || `nav-${idx}`,
    label: (item?.label || '').trim(),
    href: normalizeTargetHref(item),
    children,
  };
};

export const useSiteNavStore = defineStore('siteNav', () => {
  const brand = ref({ ...DEFAULT_BRAND });
  const navLinks = ref(DEFAULT_NAV_LINKS);
  const footer = ref({ ...DEFAULT_FOOTER });

  const visibleNavItems = computed(() =>
    navLinks.value.filter(
      (item) => item.label && (item.href || (item.children && item.children.length > 0))
    )
  );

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
      if (Array.isArray(cfg.navLinks) && cfg.navLinks.length > 0) {
        navLinks.value = cfg.navLinks.map(mapNavItem);
      }
      if (cfg.footer) {
        footer.value = { ...DEFAULT_FOOTER, ...cfg.footer };
      }
    } catch {
      // Keep defaults when offline/unreachable
    }
  };

  return {
    brand,
    footer,
    visibleNavItems,
    loadRemoteConfig,
  };
});

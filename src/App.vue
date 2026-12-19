<template>
  <div class="relative min-h-screen flex flex-col">
    <AmbientBackground />
    <HeaderNav />
    <div class="flex-1">
      <PlaygroundFeed />
    </div>
    <FooterSection />
    <ToastNotification />
  </div>
</template>

<script setup>
import { onMounted, watch } from 'vue';
import AmbientBackground from './components/AmbientBackground.vue';
import HeaderNav from './components/HeaderNav.vue';
import PlaygroundFeed from './components/playground/PlaygroundFeed.vue';
import FooterSection from './components/FooterSection.vue';
import ToastNotification from './components/ToastNotification.vue';
import { useThemeStore } from './stores/theme';
import { PORTFOLIO_ORIGIN, useSiteNavStore } from './stores/siteNav';

const themeStore = useThemeStore();
const siteNav = useSiteNavStore();

const resolveFaviconHref = (raw) => {
  const val = typeof raw === 'string' ? raw.trim() : '';
  if (!val) return '/favicon.svg';
  if (/^(https?:)?\/\//i.test(val) || val.startsWith('data:')) return val;
  if (val.startsWith('/')) return `${PORTFOLIO_ORIGIN}${val}`;
  return `${PORTFOLIO_ORIGIN}/${val}`;
};

watch(
  () => [siteNav.brand?.playgroundFavicon, siteNav.brand?.favicon],
  ([pgFavicon, mainFavicon]) => {
    if (typeof document === 'undefined') return;
    const chosen = (pgFavicon || '').trim() || (mainFavicon || '').trim();
    const href = resolveFaviconHref(chosen);
    let link = document.querySelector("link[rel~='icon']");
    if (!link) {
      link = document.createElement('link');
      link.rel = 'icon';
      document.head.appendChild(link);
    }
    link.href = href;
  },
  { immediate: true }
);

onMounted(() => {
  themeStore.initTheme();
  siteNav.loadRemoteConfig();
});
</script>

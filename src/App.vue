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
import { onMounted } from 'vue';
import AmbientBackground from './components/AmbientBackground.vue';
import HeaderNav from './components/HeaderNav.vue';
import PlaygroundFeed from './components/PlaygroundFeed.vue';
import FooterSection from './components/FooterSection.vue';
import ToastNotification from './components/ToastNotification.vue';
import { useThemeStore } from './stores/theme';
import { useSiteNavStore } from './stores/siteNav';

const themeStore = useThemeStore();
const siteNav = useSiteNavStore();

onMounted(() => {
  themeStore.initTheme();
  siteNav.loadRemoteConfig();
});
</script>

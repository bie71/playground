<template>
  <footer class="site-footer">
    <div class="container footer-container">
      <div class="footer-top">
        <div class="footer-brand">
          <a :href="PORTFOLIO_ORIGIN" class="brand-logo" :aria-label="`${siteNav.footer.brand || 'Bie77.dev'} Homepage`">
            <span class="logo-text">
              {{ brandParts.main }}<template v-if="brandParts.sub"><span class="accent-dot">.</span><span class="logo-sub">{{ brandParts.sub }}</span></template>
            </span>
          </a>
          <p v-if="siteNav.footer.tagline" class="footer-tagline">{{ siteNav.footer.tagline }}</p>
        </div>

        <nav v-if="flatLinks.length > 0" class="footer-nav" aria-label="Navigasi Footer">
          <ul class="footer-links">
            <li v-for="item in flatLinks" :key="item.id">
              <a :href="item.href">{{ item.label }}</a>
            </li>
          </ul>
        </nav>
      </div>

      <div class="footer-divider"></div>

      <div class="footer-bottom">
        <p class="copyright-text">{{ siteNav.footer.copyright }}</p>
        <div v-if="siteNav.footer.location" class="footer-location">
          <span class="location-dot"></span>
          <span>{{ siteNav.footer.location }}</span>
        </div>
        <button
          type="button"
          class="back-to-top-btn"
          aria-label="Kembali ke atas"
          @click="scrollToTop"
        >
          <svg width="18" height="18" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2">
            <path d="M18 15l-6-6-6 6" />
          </svg>
          <span>{{ siteNav.footer.backToTopLabel || 'Ke Atas' }}</span>
        </button>
      </div>
    </div>
  </footer>
</template>

<script setup>
import { computed } from 'vue';
import { PORTFOLIO_ORIGIN, useSiteNavStore } from '../stores/siteNav';

const siteNav = useSiteNavStore();

const brandParts = computed(() => {
  const raw = (siteNav.footer?.brand || 'Bie77.dev').trim();
  const dotIdx = raw.indexOf('.');
  if (dotIdx > 0 && dotIdx < raw.length - 1) {
    return { main: raw.slice(0, dotIdx), sub: raw.slice(dotIdx + 1) };
  }
  return { main: raw, sub: '' };
});

const flatLinks = computed(() =>
  siteNav.visibleNavItems.flatMap((item) =>
    Array.isArray(item.children) && item.children.length > 0 ? item.children : [item]
  )
);

const scrollToTop = () => {
  window.scrollTo({ top: 0, behavior: 'smooth' });
};
</script>

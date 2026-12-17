<template>
  <footer class="site-footer">
    <div class="container">
      <div class="footer-top">
        <div>
          <a :href="PORTFOLIO_ORIGIN" class="brand-logo">
            <span class="logo-text">{{ siteNav.footer.brand || 'Bie77.dev' }}</span>
          </a>
          <p v-if="siteNav.footer.tagline" class="footer-tagline">{{ siteNav.footer.tagline }}</p>
        </div>
        <nav aria-label="Navigasi Footer">
          <ul class="footer-links">
            <li v-for="item in flatLinks" :key="item.id">
              <a :href="item.href">{{ item.label }}</a>
            </li>
          </ul>
        </nav>
      </div>
      <div class="footer-divider"></div>
      <div class="footer-bottom">
        <p>{{ siteNav.footer.copyright }}</p>
        <span>{{ siteNav.footer.location }}</span>
      </div>
    </div>
  </footer>
</template>

<script setup>
import { computed } from 'vue';
import { PORTFOLIO_ORIGIN, useSiteNavStore } from '../stores/siteNav';

const siteNav = useSiteNavStore();
const flatLinks = computed(() =>
  siteNav.visibleNavItems.flatMap((item) =>
    Array.isArray(item.children) && item.children.length > 0 ? item.children : [item]
  )
);
</script>

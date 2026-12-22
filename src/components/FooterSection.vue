<template>
  <footer class="site-footer">
    <div class="container footer-container">
      <div class="footer-top">
        <div class="footer-brand">
          <a href="/" class="brand-logo" aria-label="Bie77.dev Playground" @click.prevent="go('beranda')">
            <span class="logo-text">
              Bie77<span class="accent-dot">.</span><span class="logo-sub">dev</span>
            </span>
          </a>
          <p class="footer-tagline">Ruang sosial sederhana untuk berbagi status, foto, dan cerita.</p>
        </div>

        <nav class="footer-nav" aria-label="Navigasi Footer">
          <ul class="footer-links">
            <li><a href="/" @click.prevent="go('beranda')">Beranda</a></li>
            <li><a href="#playground-friends" @click.prevent="go('teman')">Teman</a></li>
            <li><a href="#inbox" @click.prevent="go('inbox')">Inbox</a></li>
            <li><a :href="PORTFOLIO_ORIGIN" target="_blank" rel="noopener noreferrer">Idebox</a></li>
          </ul>
        </nav>
      </div>

      <div class="footer-divider"></div>

      <div class="footer-bottom">
        <p class="copyright-text">© 2026 Habibi (Bie77). All rights reserved.</p>
        <button
          type="button"
          class="back-to-top-btn"
          aria-label="Kembali ke atas"
          @click="scrollToTop"
        >
          <svg width="18" height="18" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2">
            <path d="M18 15l-6-6-6 6" />
          </svg>
          <span>Ke Atas</span>
        </button>
      </div>
    </div>
  </footer>
</template>

<script setup>
import { PORTFOLIO_ORIGIN } from '../stores/siteNav';
import { usePlaygroundUiStore } from '../stores/playgroundUi';

const playgroundUi = usePlaygroundUiStore();

const go = (type) => playgroundUi.request(type);

const scrollToTop = () => {
  window.scrollTo({ top: 0, behavior: 'smooth' });
};
</script>

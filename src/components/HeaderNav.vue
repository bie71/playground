<template>
  <header class="site-header" :class="{ scrolled: isScrolled }">
    <div class="container header-container">
      <a href="/" class="brand-logo" :aria-label="`${siteNav.brand.name || 'Bie77'} Playground Homepage`" @click.prevent="go('beranda')">
        <span class="logo-text">
          {{ siteNav.brand.name }}<template v-if="siteNav.brand.sub"><span class="accent-dot">.</span><span class="logo-sub">{{ siteNav.brand.sub }}</span></template>
        </span>
        <span class="availability-badge" title="Idebox Playground • Social Space">
          <span class="pulse-dot"></span>
          <span class="status-label">Social Space</span>
        </span>
      </a>

      <nav class="desktop-nav" aria-label="Navigasi Playground">
        <ul class="nav-list">
          <li>
            <button
              type="button"
              class="nav-link"
              :class="{ active: playgroundUi.activeView === 'beranda' }"
              style="border: none; background: transparent; cursor: pointer"
              @click="go('beranda')"
            >
              Beranda
            </button>
          </li>
          <li>
            <button
              type="button"
              class="nav-link"
              :class="{ active: playgroundUi.activeView === 'profile' }"
              style="border: none; background: transparent; cursor: pointer"
              @click="go('profile')"
            >
              Profile
            </button>
          </li>
          <li>
            <button
              type="button"
              class="nav-link"
              :class="{ active: playgroundUi.activeView === 'inbox' }"
              style="border: none; background: transparent; cursor: pointer; position: relative"
              @click="go('inbox')"
            >
              Inbox
              <span
                v-if="notificationStore.inboxUnread > 0"
                class="ml-1 inline-flex h-4 min-w-[16px] items-center justify-center rounded-full bg-rose-500 px-1 text-[10px] font-bold text-white"
              >
                {{ notificationStore.inboxUnread > 99 ? '99+' : notificationStore.inboxUnread }}
              </span>
            </button>
          </li>
          <li>
            <button
              type="button"
              class="nav-link"
              :class="{ active: playgroundUi.activeView === 'teman' }"
              style="border: none; background: transparent; cursor: pointer"
              @click="go('teman')"
            >
              Teman
            </button>
          </li>
          <li>
            <button
              type="button"
              class="nav-link"
              :class="{ active: playgroundUi.activeView === 'notif' }"
              style="border: none; background: transparent; cursor: pointer; position: relative"
              @click="go('notif')"
            >
              Notif
              <span
                v-if="notificationStore.unreadCount > 0"
                class="ml-1 inline-flex h-4 min-w-[16px] items-center justify-center rounded-full bg-rose-500 px-1 text-[10px] font-bold text-white"
              >
                {{ notificationStore.unreadCount > 99 ? '99+' : notificationStore.unreadCount }}
              </span>
            </button>
          </li>
          <li>
            <a :href="PORTFOLIO_ORIGIN" target="_blank" rel="noopener noreferrer" class="nav-link">Idebox</a>
          </li>
        </ul>
      </nav>

      <div class="header-action">
        <button
          type="button"
          class="theme-toggle-btn"
          :aria-label="themeStore.theme === 'dark' ? 'Ganti ke mode terang' : 'Ganti ke mode gelap'"
          title="Ganti Tema"
          @click="themeStore.toggleTheme"
        >
          <svg class="sun-icon" width="18" height="18" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true">
            <circle cx="12" cy="12" r="4" />
            <path d="M12 2v2" /><path d="M12 20v2" />
            <path d="m4.93 4.93 1.41 1.41" /><path d="m17.66 17.66 1.41 1.41" />
            <path d="M2 12h2" /><path d="M20 12h2" />
            <path d="m6.34 17.66-1.41 1.41" /><path d="m19.07 4.93-1.41 1.41" />
          </svg>
          <svg class="moon-icon" width="18" height="18" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true">
            <path d="M12 3a6 6 0 0 0 9 9 9 9 0 1 1-9-9Z" />
          </svg>
        </button>

        <button
          type="button"
          class="menu-toggle-btn"
          :aria-expanded="isMobileMenuOpen ? 'true' : 'false'"
          aria-controls="pg-mobile-nav"
          aria-label="Buka menu navigasi"
          @click="isMobileMenuOpen = !isMobileMenuOpen"
        >
          <span class="hamburger-bar"></span>
          <span class="hamburger-bar"></span>
          <span class="hamburger-bar"></span>
        </button>
      </div>
    </div>

    <div
      id="pg-mobile-nav"
      class="mobile-nav-drawer"
      :class="{ open: isMobileMenuOpen }"
      :aria-hidden="isMobileMenuOpen ? 'false' : 'true'"
    >
      <ul class="mobile-nav-list">
        <li>
          <button
            type="button"
            class="mobile-nav-link"
            :class="{ active: playgroundUi.activeView === 'beranda' }"
            @click="go('beranda')"
          >
            Beranda
          </button>
        </li>
        <li>
          <button
            type="button"
            class="mobile-nav-link"
            :class="{ active: playgroundUi.activeView === 'profile' }"
            @click="go('profile')"
          >
            Profile
          </button>
        </li>
        <li>
          <button
            type="button"
            class="mobile-nav-link"
            :class="{ active: playgroundUi.activeView === 'inbox' }"
            @click="go('inbox')"
          >
            <span>Inbox</span>
            <span
              v-if="notificationStore.inboxUnread > 0"
              class="inline-flex h-4 min-w-[16px] items-center justify-center rounded-full bg-rose-500 px-1 text-[10px] font-bold text-white"
            >
              {{ notificationStore.inboxUnread > 99 ? '99+' : notificationStore.inboxUnread }}
            </span>
          </button>
        </li>
        <li>
          <button
            type="button"
            class="mobile-nav-link"
            :class="{ active: playgroundUi.activeView === 'teman' }"
            @click="go('teman')"
          >
            Teman
          </button>
        </li>
        <li>
          <button
            type="button"
            class="mobile-nav-link"
            :class="{ active: playgroundUi.activeView === 'notif' }"
            @click="go('notif')"
          >
            <span>Notif</span>
            <span
              v-if="notificationStore.unreadCount > 0"
              class="inline-flex h-4 min-w-[16px] items-center justify-center rounded-full bg-rose-500 px-1 text-[10px] font-bold text-white"
            >
              {{ notificationStore.unreadCount > 99 ? '99+' : notificationStore.unreadCount }}
            </span>
          </button>
        </li>
        <li>
          <a :href="PORTFOLIO_ORIGIN" target="_blank" rel="noopener noreferrer" class="mobile-nav-link">Idebox</a>
        </li>
      </ul>
    </div>
  </header>
</template>

<script setup>
import { onMounted, onUnmounted, ref } from 'vue';
import { PORTFOLIO_ORIGIN, useSiteNavStore } from '../stores/siteNav';
import { useThemeStore } from '../stores/theme';
import { useNotificationStore } from '../stores/notifications';
import { usePlaygroundUiStore } from '../stores/playgroundUi';

const siteNav = useSiteNavStore();
const themeStore = useThemeStore();
const notificationStore = useNotificationStore();
const playgroundUi = usePlaygroundUiStore();

const isScrolled = ref(false);
const isMobileMenuOpen = ref(false);

const go = (type, payload = null) => {
  playgroundUi.request(type, payload);
  isMobileMenuOpen.value = false;
};

const handleScroll = () => {
  isScrolled.value = window.scrollY > 20;
};

const handleKeyDown = (event) => {
  if (event.key === 'Escape') isMobileMenuOpen.value = false;
};

onMounted(() => {
  handleScroll();
  window.addEventListener('scroll', handleScroll, { passive: true });
  document.addEventListener('keydown', handleKeyDown);
});

onUnmounted(() => {
  window.removeEventListener('scroll', handleScroll);
  document.removeEventListener('keydown', handleKeyDown);
});
</script>

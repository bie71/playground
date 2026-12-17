<template>
  <header class="site-header" :class="{ scrolled: isScrolled }">
    <div class="container header-container">
      <a :href="PORTFOLIO_ORIGIN" class="brand-logo" :aria-label="`${siteNav.brand.name || 'Home'} Homepage`">
        <span class="logo-text">
          {{ siteNav.brand.name }}<template v-if="siteNav.brand.sub"><span class="accent-dot">.</span><span class="logo-sub">{{ siteNav.brand.sub }}</span></template>
        </span>
        <span v-if="siteNav.brand.status" class="availability-badge">
          <span class="pulse-dot"></span>
          <span class="status-label">{{ siteNav.brand.status }}</span>
        </span>
      </a>

      <nav v-if="siteNav.visibleNavItems.length > 0" ref="desktopNavRef" class="desktop-nav" aria-label="Navigasi Utama">
        <ul class="nav-list">
          <li
            v-for="item in siteNav.visibleNavItems"
            :key="item.id"
            :class="{
              'nav-dropdown': item.children && item.children.length > 0,
              'is-open': isDropdownOpen(item.id),
            }"
            @mouseenter="item.children?.length ? openHover(item.id) : null"
            @mouseleave="item.children?.length ? scheduleCloseHover(item.id) : null"
          >
            <template v-if="item.children && item.children.length > 0">
              <button
                type="button"
                class="nav-link nav-dropdown-trigger"
                :class="{ active: isGroupActive(item) || isDropdownOpen(item.id) }"
                :aria-expanded="isDropdownOpen(item.id) ? 'true' : 'false'"
                aria-haspopup="true"
                @click="togglePin(item.id)"
              >
                <span>{{ item.label }}</span>
                <svg class="nav-chevron" :class="{ rotated: isDropdownOpen(item.id) }" width="14" height="14" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" aria-hidden="true">
                  <polyline points="6 9 12 15 18 9" />
                </svg>
              </button>
              <div class="nav-dropdown-panel">
                <ul class="nav-dropdown-menu">
                  <li v-for="child in item.children" :key="child.id">
                    <a
                      :href="child.href"
                      :target="isExternal(child.href) ? '_blank' : undefined"
                      :rel="isExternal(child.href) ? 'noopener noreferrer' : undefined"
                      class="nav-dropdown-link"
                      :class="{ active: isPlaygroundLink(child.href) }"
                      @click="closeDropdownNow"
                    >
                      {{ child.label }}
                    </a>
                  </li>
                </ul>
              </div>
            </template>
            <a
              v-else
              :href="item.href"
              :target="isExternal(item.href) ? '_blank' : undefined"
              :rel="isExternal(item.href) ? 'noopener noreferrer' : undefined"
              class="nav-link"
              :class="{ active: isPlaygroundLink(item.href) }"
            >
              {{ item.label }}
            </a>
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

        <a
          v-if="siteNav.brand.headerCtaText"
          :href="`${PORTFOLIO_ORIGIN}/#${(siteNav.brand.headerCtaTarget || 'contact').replace(/^#/, '')}`"
          class="btn btn-outline btn-sm"
        >
          {{ siteNav.brand.headerCtaText }}
        </a>

        <button
          type="button"
          class="menu-toggle-btn"
          :aria-expanded="isMobileMenuOpen ? 'true' : 'false'"
          aria-label="Buka menu navigasi"
          @click="isMobileMenuOpen = !isMobileMenuOpen"
        >
          <span class="hamburger-bar"></span>
          <span class="hamburger-bar"></span>
          <span class="hamburger-bar"></span>
        </button>
      </div>
    </div>

    <div class="mobile-nav-drawer" :class="{ open: isMobileMenuOpen }">
      <ul class="mobile-nav-list">
        <li v-for="item in siteNav.visibleNavItems" :key="`mob-${item.id}`">
          <template v-if="item.children && item.children.length > 0">
            <button
              type="button"
              class="mobile-nav-link"
              :class="{ active: isGroupActive(item) }"
              @click="openMobileGroupId = openMobileGroupId === item.id ? null : item.id"
            >
              <span>{{ item.label }}</span>
              <svg class="nav-chevron" :class="{ rotated: openMobileGroupId === item.id }" width="16" height="16" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2">
                <polyline points="6 9 12 15 18 9" />
              </svg>
            </button>
            <ul v-show="openMobileGroupId === item.id" class="mobile-nav-sublist">
              <li v-for="child in item.children" :key="`mob-sub-${child.id}`">
                <a
                  :href="child.href"
                  class="mobile-nav-sublink"
                  :class="{ active: isPlaygroundLink(child.href) }"
                  @click="isMobileMenuOpen = false"
                >
                  {{ child.label }}
                </a>
              </li>
            </ul>
          </template>
          <a
            v-else
            :href="item.href"
            class="mobile-nav-link"
            :class="{ active: isPlaygroundLink(item.href) }"
            @click="isMobileMenuOpen = false"
          >
            {{ item.label }}
          </a>
        </li>
      </ul>
    </div>
  </header>
</template>

<script setup>
import { onMounted, onUnmounted, ref } from 'vue';
import { PORTFOLIO_ORIGIN, useSiteNavStore } from '../stores/siteNav';
import { useThemeStore } from '../stores/theme';

const siteNav = useSiteNavStore();
const themeStore = useThemeStore();

const desktopNavRef = ref(null);
const isScrolled = ref(false);
const isMobileMenuOpen = ref(false);
const hoveredDropdownId = ref(null);
const pinnedDropdownId = ref(null);
const openMobileGroupId = ref('idebox');
let closeDropdownTimer = null;

const isDropdownOpen = (id) => hoveredDropdownId.value === id || pinnedDropdownId.value === id;

const clearCloseDropdownTimer = () => {
  if (closeDropdownTimer) {
    clearTimeout(closeDropdownTimer);
    closeDropdownTimer = null;
  }
};

const openHover = (id) => {
  clearCloseDropdownTimer();
  hoveredDropdownId.value = id;
};

const closeDropdownNow = () => {
  clearCloseDropdownTimer();
  hoveredDropdownId.value = null;
  pinnedDropdownId.value = null;
};

const scheduleCloseHover = (id) => {
  clearCloseDropdownTimer();
  closeDropdownTimer = setTimeout(() => {
    if (hoveredDropdownId.value === id) {
      hoveredDropdownId.value = null;
    }
  }, 300);
};

const isExternal = (href = '') =>
  /^https?:\/\//i.test(href) && !href.startsWith(PORTFOLIO_ORIGIN) && !href.startsWith('https://playground.idebox.my.id');
const isPlaygroundLink = (href = '') =>
  href === '/' || href === '/playground' || href === '/playground/' || href.startsWith('https://playground.idebox.my.id');
const isGroupActive = (item) =>
  Array.isArray(item?.children) && item.children.some((c) => isPlaygroundLink(c.href));

const togglePin = (id) => {
  clearCloseDropdownTimer();
  pinnedDropdownId.value = pinnedDropdownId.value === id ? null : id;
};

const handleScroll = () => {
  isScrolled.value = window.scrollY > 20;
};

const handleOutsideClick = (event) => {
  if (
    (pinnedDropdownId.value || hoveredDropdownId.value) &&
    desktopNavRef.value &&
    !desktopNavRef.value.contains(event.target)
  ) {
    closeDropdownNow();
  }
};

const handleKeyDown = (event) => {
  if (event.key === 'Escape') closeDropdownNow();
};

onMounted(() => {
  handleScroll();
  window.addEventListener('scroll', handleScroll, { passive: true });
  document.addEventListener('click', handleOutsideClick);
  document.addEventListener('keydown', handleKeyDown);
});

onUnmounted(() => {
  clearCloseDropdownTimer();
  window.removeEventListener('scroll', handleScroll);
  document.removeEventListener('click', handleOutsideClick);
  document.removeEventListener('keydown', handleKeyDown);
});
</script>

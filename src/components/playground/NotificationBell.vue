<template>
  <div ref="rootRef" class="relative">
    <button
      type="button"
      class="btn btn-outline btn-sm relative px-2.5"
      :aria-expanded="open ? 'true' : 'false'"
      aria-haspopup="true"
      :aria-label="notificationStore.unreadCount > 0 ? `Notifikasi, ${notificationStore.unreadCount} belum dibaca` : 'Notifikasi'"
      title="Notifikasi"
      @click="toggleOpen"
    >
      <svg width="16" height="16" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true">
        <path d="M18 8a6 6 0 0 0-12 0c0 7-3 9-3 9h18s-3-2-3-9" />
        <path d="M13.73 21a2 2 0 0 1-3.46 0" />
      </svg>
      <span
        v-if="notificationStore.unreadCount > 0"
        class="absolute -right-1.5 -top-1.5 inline-flex h-4 min-w-[16px] items-center justify-center rounded-full bg-rose-500 px-1 text-[10px] font-bold text-white"
      >
        {{ notificationStore.unreadCount > 99 ? '99+' : notificationStore.unreadCount }}
      </span>
    </button>

    <div
      v-if="open"
      ref="panelRef"
      class="pg-card pg-notification-panel absolute right-0 top-[calc(100%+0.5rem)] z-50 w-[min(88vw,22rem)] overflow-hidden shadow-xl"
      :style="{ background: 'var(--bg-surface)', ...panelStyle }"
    >
      <div
        class="flex items-center justify-between gap-2 px-3.5 py-3"
        style="border-bottom: 1px solid var(--border-subtle)"
      >
        <div>
          <p class="text-sm font-extrabold">Notifikasi</p>
          <p class="text-[11px]" style="color: var(--text-dim)">
            {{ notificationStore.unreadCount > 0 ? `${notificationStore.unreadCount} belum dibaca` : 'Semua sudah dibaca' }}
          </p>
        </div>
        <div class="flex items-center gap-1.5">
          <button
            type="button"
            class="rounded-lg px-2 py-1 text-xs font-semibold"
            style="background: var(--bg-input); border: 1px solid var(--border-subtle); color: var(--text-muted)"
            :title="notificationStore.soundEnabled ? 'Matikan suara notifikasi' : 'Aktifkan suara notifikasi'"
            :aria-label="notificationStore.soundEnabled ? 'Matikan suara notifikasi' : 'Aktifkan suara notifikasi'"
            @click="notificationStore.toggleSound"
          >
            {{ notificationStore.soundEnabled ? '🔊' : '🔇' }}
          </button>
          <button
            v-if="notificationStore.unreadCount > 0"
            type="button"
            class="rounded-lg px-2 py-1 text-[11px] font-semibold"
            style="color: var(--accent-cyan)"
            @click="notificationStore.markAllRead"
          >
            Tandai dibaca
          </button>
        </div>
      </div>

      <div class="max-h-[360px] overflow-y-auto">
        <p
          v-if="notificationStore.items.length === 0"
          class="px-4 py-8 text-center text-xs"
          style="color: var(--text-muted)"
        >
          Belum ada notifikasi. Update baru akan muncul di sini.
        </p>
        <button
          v-for="item in notificationStore.items"
          :key="item.id"
          type="button"
          class="flex w-full items-start gap-2.5 px-3.5 py-3 text-left transition hover:bg-[var(--bg-input)]"
          :style="[
            !item.read ? 'background: rgba(56, 189, 248, 0.08);' : '',
            'border-bottom: 1px solid var(--border-subtle)',
          ]"
          @click="selectItem(item)"
        >
          <img
            v-if="item.actor?.avatar_url"
            :src="item.actor.avatar_url"
            :alt="item.actor.name || ''"
            class="h-9 w-9 shrink-0 rounded-full object-cover"
            referrerpolicy="no-referrer"
          />
          <span
            v-else
            class="flex h-9 w-9 shrink-0 items-center justify-center rounded-full text-base"
            style="background: var(--bg-input); border: 1px solid var(--border-subtle)"
          >
            {{ iconFor(item.type) }}
          </span>
          <span class="min-w-0 flex-1">
            <span class="block text-xs font-bold leading-snug">{{ item.title }}</span>
            <span v-if="item.body" class="mt-0.5 block truncate text-[11px]" style="color: var(--text-muted)">
              {{ item.body }}
            </span>
            <span class="mt-1 block text-[10px]" style="color: var(--text-dim)">
              {{ relativeTime(item.time) }}
            </span>
          </span>
          <span
            v-if="!item.read"
            class="mt-1.5 h-2 w-2 shrink-0 rounded-full bg-sky-400"
            aria-label="Belum dibaca"
          ></span>
        </button>
      </div>
    </div>
  </div>
</template>

<script setup>
import { nextTick, onMounted, onUnmounted, ref } from 'vue';
import { useNotificationStore } from '../../stores/notifications';

const emit = defineEmits(['select']);
const notificationStore = useNotificationStore();
const rootRef = ref(null);
const panelRef = ref(null);
const panelStyle = ref({});
const open = ref(false);

const isMobileViewport = () =>
  typeof window !== 'undefined' && window.matchMedia('(max-width: 640px)').matches;

const updatePanelPosition = () => {
  if (!open.value || !panelRef.value || !isMobileViewport()) {
    panelStyle.value = {};
    return;
  }
  const rect = rootRef.value?.getBoundingClientRect();
  if (!rect) return;
  const panelHeight = panelRef.value.offsetHeight || 360;
  const maxTop = Math.max(8, window.innerHeight - panelHeight - 8);
  const top = Math.min(rect.bottom + 8, maxTop);
  panelStyle.value = { top: `${Math.max(8, top)}px` };
};

const syncPanelPosition = () => {
  if (!open.value) return;
  nextTick(() => requestAnimationFrame(updatePanelPosition));
};

const iconFor = (type) => {
  if (type === 'friend_request') return '👥';
  if (type === 'friend_accept') return '🤝';
  if (type === 'inbox_message') return '✉️';
  if (type === 'comment') return '💬';
  if (type === 'reaction') return '👍';
  return '📝';
};

const relativeTime = (iso) => {
  const d = new Date(iso);
  if (Number.isNaN(d.getTime())) return '';
  const diffSec = Math.floor((Date.now() - d.getTime()) / 1000);
  if (diffSec < 60) return 'Baru saja';
  if (diffSec < 3600) return `${Math.floor(diffSec / 60)} menit lalu`;
  if (diffSec < 86400) return `${Math.floor(diffSec / 3600)} jam lalu`;
  return new Intl.DateTimeFormat('id-ID', { dateStyle: 'medium', timeStyle: 'short' }).format(d);
};

const toggleOpen = () => {
  open.value = !open.value;
  if (open.value) {
    notificationStore.markAllRead();
    syncPanelPosition();
  } else {
    panelStyle.value = {};
  }
};

const close = () => {
  open.value = false;
  panelStyle.value = {};
};

const selectItem = (item) => {
  notificationStore.markRead(item.id);
  emit('select', item);
  close();
};

const handleOutsideClick = (event) => {
  if (open.value && rootRef.value && !rootRef.value.contains(event.target)) close();
};

const handleKeydown = (event) => {
  if (event.key === 'Escape') close();
};

onMounted(() => {
  document.addEventListener('pointerdown', handleOutsideClick);
  document.addEventListener('keydown', handleKeydown);
  window.addEventListener('resize', syncPanelPosition);
  window.addEventListener('scroll', syncPanelPosition, { passive: true });
});

onUnmounted(() => {
  document.removeEventListener('pointerdown', handleOutsideClick);
  document.removeEventListener('keydown', handleKeydown);
  window.removeEventListener('resize', syncPanelPosition);
  window.removeEventListener('scroll', syncPanelPosition);
});
</script>

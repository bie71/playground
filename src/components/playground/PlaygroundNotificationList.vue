<template>
  <section class="pg-card mx-auto w-full max-w-2xl overflow-hidden">
    <div
      class="flex items-center justify-between gap-2 px-4 py-3"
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

    <div class="max-h-[70vh] overflow-y-auto">
      <p
        v-if="notificationStore.items.length === 0"
        class="px-4 py-10 text-center text-xs"
        style="color: var(--text-muted)"
      >
        Belum ada notifikasi. Update baru akan muncul di sini.
      </p>
      <button
        v-for="item in notificationStore.items"
        :key="item.id"
        type="button"
        class="flex w-full items-start gap-2.5 px-4 py-3 text-left transition hover:bg-[var(--bg-input)]"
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
          <span v-if="item.body" class="mt-0.5 block text-[11px]" style="color: var(--text-muted)">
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
  </section>
</template>

<script setup>
import { useNotificationStore } from '../../stores/notifications';

const emit = defineEmits(['select']);
const notificationStore = useNotificationStore();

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

const selectItem = (item) => {
  notificationStore.markRead(item.id);
  emit('select', item);
};
</script>

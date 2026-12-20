<template>
  <div class="flex h-full min-h-0 flex-col">
    <div class="flex-1 overflow-y-auto overscroll-contain">
      <p v-if="inbox.conversationsError" class="px-3 py-4 text-xs text-rose-400">
        {{ inbox.conversationsError }}
      </p>
      <p
        v-if="!inbox.conversationsLoading && inbox.conversations.length === 0"
        class="px-4 py-8 text-center text-xs"
        style="color: var(--text-muted)"
      >
        Belum ada percakapan. Pilih teman mutual di kartu Pertemanan atau detail pengguna untuk mulai chat.
      </p>
      <button
        v-for="conv in inbox.conversations"
        :key="conv.id"
        type="button"
        class="flex w-full items-center gap-2.5 px-3 py-2.5 text-left transition hover:bg-[var(--bg-input)]"
        :style="[
          inbox.activeConversationId === conv.id ? 'background: rgba(56, 189, 248, 0.12);' : '',
          'border-bottom: 1px solid var(--border-subtle)',
        ]"
        @click="inbox.openConversation(conv)"
      >
        <img
          v-if="conv.peer?.avatar_url"
          :src="conv.peer.avatar_url"
          :alt="conv.peer.name"
          class="h-10 w-10 shrink-0 rounded-full object-cover"
          referrerpolicy="no-referrer"
        />
        <span
          v-else
          class="flex h-10 w-10 shrink-0 items-center justify-center rounded-full text-sm font-bold"
          style="background: rgba(56, 189, 248, 0.16); color: var(--accent-cyan)"
        >
          {{ (conv.peer?.name || '?').charAt(0).toUpperCase() }}
        </span>
        <span class="min-w-0 flex-1">
          <span class="flex items-center justify-between gap-2">
            <span class="truncate text-xs font-bold">{{ conv.peer?.name || 'Pengguna' }}</span>
            <span class="shrink-0 text-[10px]" style="color: var(--text-dim)">
              {{ formatRelativeTime(conv.last_message_at) }}
            </span>
          </span>
          <span class="flex items-center justify-between gap-2">
            <span class="truncate text-[11px]" style="color: var(--text-muted)">
              {{ conv.last_message?.preview || 'Belum ada pesan' }}
            </span>
            <span
              v-if="conv.unread_count > 0"
              class="inline-flex h-4 min-w-[16px] shrink-0 items-center justify-center rounded-full bg-rose-500 px-1 text-[10px] font-bold text-white"
            >
              {{ conv.unread_count > 99 ? '99+' : conv.unread_count }}
            </span>
          </span>
        </span>
      </button>
      <div v-if="inbox.conversationsLoading" class="px-4 py-4 text-center text-xs" style="color: var(--text-muted)">
        Memuat percakapan...
      </div>
      <button
        v-else-if="inbox.conversationsHasMore"
        type="button"
        class="w-full px-3 py-2.5 text-xs font-semibold disabled:opacity-60"
        style="color: var(--accent-cyan)"
        :disabled="inbox.conversationsLoadingMore"
        @click="inbox.loadConversations({ append: true })"
      >
        {{ inbox.conversationsLoadingMore ? 'Memuat...' : 'Muat Percakapan Lainnya' }}
      </button>
    </div>
  </div>
</template>

<script setup>
import { formatRelativeTime } from '../../utils/playground';

defineProps({
  inbox: { type: Object, required: true },
});
</script>

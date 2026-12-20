<template>
  <div class="flex h-full min-h-0 flex-1 flex-col">
    <template v-if="inbox.activeConversationId">
      <div
        class="flex shrink-0 items-center justify-between gap-2 px-4 py-3"
        style="border-bottom: 1px solid var(--border-subtle); padding-top: max(0.75rem, env(safe-area-inset-top))"
      >
        <div class="flex min-w-0 items-center gap-2.5">
          <img
            v-if="inbox.activePeer?.avatar_url"
            :src="inbox.activePeer.avatar_url"
            :alt="inbox.activePeer.name"
            class="h-8 w-8 shrink-0 rounded-full object-cover"
            referrerpolicy="no-referrer"
          />
          <span
            v-else
            class="flex h-8 w-8 shrink-0 items-center justify-center rounded-full text-xs font-bold"
            style="background: rgba(56, 189, 248, 0.16); color: var(--accent-cyan)"
          >
            {{ (inbox.activePeer?.name || '?').charAt(0).toUpperCase() }}
          </span>
          <div class="min-w-0">
            <p class="truncate text-sm font-bold">{{ inbox.activePeer?.name || 'Percakapan' }}</p>
            <p class="text-[10px]" style="color: var(--text-dim)">Chat pribadi • teman mutual</p>
          </div>
        </div>
        <button
          type="button"
          class="btn btn-outline btn-sm px-2 text-xs sm:hidden"
          @click="inbox.activeConversationId = null"
        >
          ← Daftar
        </button>
      </div>

      <div ref="scrollRef" class="min-h-0 flex-1 space-y-2 overflow-y-auto overscroll-contain px-4 py-3">
        <div v-if="inbox.messagesHasMore" class="flex justify-center">
          <button
            type="button"
            class="rounded-lg px-3 py-1.5 text-[11px] font-semibold disabled:opacity-60"
            style="background: var(--bg-input); border: 1px solid var(--border-subtle); color: var(--accent-cyan)"
            :disabled="inbox.messagesLoadingOlder"
            @click="inbox.loadOlderMessages()"
          >
            {{ inbox.messagesLoadingOlder ? 'Memuat...' : 'Muat Pesan Lama' }}
          </button>
        </div>
        <p v-if="inbox.messagesLoading" class="py-6 text-center text-xs" style="color: var(--text-muted)">
          Memuat pesan...
        </p>
        <p
          v-else-if="inbox.messages.length === 0"
          class="py-6 text-center text-xs"
          style="color: var(--text-muted)"
        >
          Belum ada pesan. Mulai percakapan di bawah.
        </p>
        <div
          v-for="msg in inbox.messages"
          :key="msg.id"
          class="flex"
          :class="msg.is_mine ? 'justify-end' : 'justify-start'"
        >
          <div
            class="max-w-[85%] space-y-1.5 rounded-2xl px-3 py-2 text-sm"
            :style="
              msg.is_mine
                ? 'background: rgba(56, 189, 248, 0.18); border: 1px solid rgba(56, 189, 248, 0.35);'
                : 'background: var(--bg-input); border: 1px solid var(--border-subtle);'
            "
          >
            <template v-if="msg.is_deleted">
              <p class="text-xs italic" style="color: var(--text-muted)">Pesan ini telah dihapus.</p>
            </template>
            <template v-else-if="editingId === msg.id">
              <textarea
                v-model="editText"
                rows="2"
                class="pg-input max-h-32 w-full resize-y py-1.5 text-base sm:text-sm"
                :disabled="inbox.busyMessageId === msg.id"
                @keydown.enter.exact.prevent="saveEdit(msg)"
              ></textarea>
              <p v-if="inbox.sendError" class="text-xs text-rose-400">{{ inbox.sendError }}</p>
              <div class="flex justify-end gap-1.5">
                <button
                  type="button"
                  class="btn btn-outline btn-sm px-2 py-0.5 text-[11px]"
                  :disabled="inbox.busyMessageId === msg.id"
                  @click="cancelEdit"
                >
                  Batal
                </button>
                <button
                  type="button"
                  class="btn btn-primary btn-sm px-2 py-0.5 text-[11px]"
                  :disabled="inbox.busyMessageId === msg.id || !editText.trim()"
                  @click="saveEdit(msg)"
                >
                  {{ inbox.busyMessageId === msg.id ? '...' : 'Simpan' }}
                </button>
              </div>
            </template>
            <template v-else-if="msg.message_type === 'text'">
              <p class="whitespace-pre-wrap break-words">{{ msg.content_text }}</p>
            </template>
            <template v-else-if="msg.message_type === 'image'">
              <button
                v-if="inbox.mediaUrls[msg.id]"
                type="button"
                class="block cursor-zoom-in"
                aria-label="Buka gambar layar penuh"
                @click="openLightbox(msg)"
              >
                <img
                  :src="inbox.mediaUrls[msg.id]"
                  alt="Foto chat"
                  class="max-h-72 max-w-full rounded-xl object-cover"
                />
              </button>
              <span v-else class="text-xs" style="color: var(--text-muted)">Memuat gambar...</span>
            </template>
            <template v-else-if="msg.message_type === 'view_once'">
              <button
                v-if="!msg.is_mine && !msg.viewed"
                type="button"
                class="btn btn-outline btn-sm text-xs"
                @click="inbox.openViewOnce(msg)"
              >
                👁️ Buka Foto Sekali Lihat
              </button>
              <span v-else class="text-xs" style="color: var(--text-muted)">
                {{
                  msg.is_mine
                    ? `📷 Foto sekali lihat • ${msg.viewed ? 'Sudah dilihat' : 'Belum dibuka'}`
                    : '📷 Foto sekali lihat sudah dibuka'
                }}
              </span>
            </template>

            <div
              v-if="!msg.is_deleted && editingId !== msg.id"
              class="flex items-center justify-end gap-2 text-[10px]"
              style="color: var(--text-dim)"
            >
              <span v-if="msg.edited_at">diedit</span>
              <button
                v-if="msg.is_mine && msg.message_type === 'text'"
                type="button"
                class="font-semibold"
                style="color: var(--accent-cyan)"
                :disabled="Boolean(inbox.busyMessageId)"
                @click="startEdit(msg)"
              >
                Edit
              </button>
              <button
                v-if="msg.is_mine"
                type="button"
                class="font-semibold"
                style="color: #fb7185"
                :disabled="Boolean(inbox.busyMessageId)"
                @click="removeMessage(msg)"
              >
                Hapus
              </button>
              <span>{{ formatRelativeTime(msg.created_at) }}</span>
            </div>
            <p v-else-if="msg.is_deleted" class="text-right text-[10px]" style="color: var(--text-dim)">
              {{ formatRelativeTime(msg.created_at) }}
            </p>
          </div>
        </div>
      </div>

      <form
        class="shrink-0 space-y-2 px-4 py-3"
        style="border-top: 1px solid var(--border-subtle); padding-bottom: max(0.75rem, env(safe-area-inset-bottom))"
        @submit.prevent="submit"
      >
        <p v-if="fileError || inbox.sendError" class="text-xs text-rose-400">
          {{ fileError || inbox.sendError }}
        </p>
        <div
          v-if="selectedFileName"
          class="flex items-center justify-between gap-2 rounded-lg px-2.5 py-1.5 text-[11px]"
          style="background: var(--bg-input); border: 1px solid var(--border-subtle)"
        >
          <span class="truncate">{{ selectedFileName }}</span>
          <button type="button" class="text-rose-400" @click="clearFile">✕</button>
        </div>
        <div class="flex items-end gap-2">
          <label
            class="btn btn-outline btn-sm cursor-pointer px-2.5"
            :title="isViewOnce ? 'Ganti foto view-once' : 'Kirim foto'"
          >
            📎
            <input
              ref="fileInputRef"
              type="file"
              accept="image/jpeg,image/png,image/webp,image/gif"
              class="hidden"
              @change="onFileChange"
            />
          </label>
          <textarea
            v-if="!isViewOnce"
            v-model="text"
            rows="1"
            class="pg-input max-h-24 flex-1 resize-y py-2 text-base sm:text-sm"
            placeholder="Tulis pesan..."
            :disabled="inbox.sending"
            @keydown.enter.exact.prevent="submit"
          ></textarea>
          <div v-else class="flex-1 text-xs" style="color: var(--text-muted)">
            Mode foto sekali lihat aktif. Foto akan terhapus setelah dibuka sekali.
          </div>
          <button
            type="submit"
            class="btn btn-primary btn-sm"
            :disabled="inbox.sending || (!isViewOnce && !text.trim() && !selectedFileName) || (isViewOnce && !selectedFileName)"
          >
            {{ inbox.sending ? '...' : 'Kirim' }}
          </button>
        </div>
        <label
          v-if="selectedFileName"
          class="flex items-center gap-2 text-[11px]"
          style="color: var(--text-muted)"
        >
          <input v-model="isViewOnce" type="checkbox" class="h-3.5 w-3.5" />
          Kirim sebagai foto sekali lihat (view-once)
        </label>
      </form>
    </template>
    <div
      v-else
      class="flex flex-1 items-center justify-center p-6 text-center text-xs"
      style="color: var(--text-muted)"
    >
      Pilih percakapan atau mulai chat dari daftar teman mutual.
    </div>

    <Teleport to="body">
      <PlaygroundLightbox v-if="lightboxUrl" :url="lightboxUrl" @close="lightboxUrl = ''" />
    </Teleport>
  </div>
</template>

<script setup>
import { nextTick, ref, watch } from 'vue';
import { formatRelativeTime, validateImageFile } from '../../utils/playground';
import PlaygroundLightbox from './PlaygroundLightbox.vue';

const props = defineProps({
  inbox: { type: Object, required: true },
});

const text = ref('');
const file = ref(null);
const selectedFileName = ref('');
const isViewOnce = ref(false);
const fileError = ref('');
const fileInputRef = ref(null);
const scrollRef = ref(null);
const editingId = ref(null);
const editText = ref('');
const lightboxUrl = ref('');

const clearFile = () => {
  file.value = null;
  selectedFileName.value = '';
  isViewOnce.value = false;
  if (fileInputRef.value) fileInputRef.value.value = '';
};

const onFileChange = (event) => {
  const picked = event.target.files?.[0] || null;
  fileError.value = '';
  if (!picked) {
    clearFile();
    return;
  }
  const err = validateImageFile(picked, 'gambar chat');
  if (err) {
    fileError.value = err;
    clearFile();
    return;
  }
  file.value = picked;
  selectedFileName.value = picked.name;
};

const scrollToBottom = async () => {
  await nextTick();
  if (scrollRef.value) scrollRef.value.scrollTop = scrollRef.value.scrollHeight;
};

const startEdit = (msg) => {
  editingId.value = msg.id;
  editText.value = msg.content_text || '';
};

const cancelEdit = () => {
  editingId.value = null;
  editText.value = '';
};

const saveEdit = async (msg) => {
  const next = editText.value.trim();
  if (!next || next === (msg.content_text || '').trim()) {
    cancelEdit();
    return;
  }
  const ok = await props.inbox.editMessage(msg, editText.value);
  if (ok) cancelEdit();
};

const removeMessage = async (msg) => {
  if (!window.confirm('Hapus pesan ini?')) return;
  if (editingId.value === msg.id) cancelEdit();
  await props.inbox.deleteMessage(msg);
};

const openLightbox = (msg) => {
  const url = props.inbox.mediaUrls[msg.id];
  if (url) lightboxUrl.value = url;
};

const submit = async () => {
  if (props.inbox.sending) return;
  fileError.value = '';
  let messageType = 'text';
  if (file.value) {
    messageType = isViewOnce.value ? 'view_once' : 'image';
  } else if (!text.value.trim()) {
    return;
  }
  const ok = await props.inbox.sendMessage({
    messageType,
    text: text.value,
    file: file.value,
  });
  if (!ok) return;
  text.value = '';
  clearFile();
  await scrollToBottom();
};

watch(
  () => props.inbox.activeConversationId,
  () => {
    text.value = '';
    clearFile();
    cancelEdit();
    lightboxUrl.value = '';
    scrollToBottom();
  },
);

watch(
  () => props.inbox.messages.length,
  () => scrollToBottom(),
);
</script>

<template>
  <div
    class="fixed inset-x-0 bottom-0 top-[var(--header-height)] z-[100] flex items-start justify-center overflow-y-auto bg-black/75 px-4 py-4 sm:inset-0 sm:items-center"
    @click.self="$emit('close')"
  >
    <div class="pg-card my-auto w-full max-w-lg max-h-[calc(100dvh-var(--header-height)-2rem)] space-y-4 overflow-y-auto p-6">
      <div class="flex items-center justify-between gap-3">
        <h2 class="text-lg font-extrabold">Detail Pengguna</h2>
        <button type="button" class="btn btn-outline btn-sm" @click="$emit('close')">✕</button>
      </div>
      <p v-if="loading && !userData" class="text-sm" style="color: var(--text-muted)">Memuat profil pengguna...</p>
      <p v-else-if="error" class="text-sm text-rose-400">{{ error }}</p>
      <template v-else-if="userData">
        <div class="flex items-center gap-3.5">
          <img v-if="userData.avatar_url" :src="userData.avatar_url" :alt="userData.name" class="h-16 w-16 shrink-0 rounded-full object-cover" style="border: 2px solid var(--border-hover)" referrerpolicy="no-referrer" />
          <div v-else class="flex h-16 w-16 shrink-0 items-center justify-center rounded-full text-xl font-bold" style="background: rgba(56, 189, 248, 0.16); color: var(--accent-cyan); border: 2px solid var(--border-hover)">
            {{ (userData.name || '?').charAt(0).toUpperCase() }}
          </div>
          <div class="min-w-0 flex-1">
            <p class="truncate text-base font-bold">{{ userData.name }}</p>
            <p v-if="userData.email" class="break-all text-xs" style="color: var(--text-muted)">{{ userData.email }}</p>
            <p class="mt-1 text-[11px]" style="color: var(--text-dim)">Bergabung {{ formatUserDate(userData.created_at) }}</p>
          </div>
        </div>
        <div class="flex flex-wrap items-center gap-2 text-xs" style="color: var(--text-muted)">
          <span class="rounded-full px-2.5 py-1" style="background: var(--bg-input); border: 1px solid var(--border-subtle)">{{ userData.friends_count }} teman</span>
          <span class="rounded-full px-2.5 py-1" style="background: var(--bg-input); border: 1px solid var(--border-subtle)">{{ userData.posts_count }} postingan</span>
        </div>
        <div>
          <button v-if="userData.relation === 'none' && auth.user" type="button" class="btn btn-primary btn-sm" :disabled="friendBusyId === userData.id" @click="handleAction">Tambah Teman</button>
          <button v-else-if="userData.relation === 'request_sent'" type="button" class="btn btn-outline btn-sm" disabled>Menunggu Konfirmasi</button>
          <button v-else-if="userData.relation === 'request_received'" type="button" class="btn btn-primary btn-sm" :disabled="friendBusyId === userData.id" @click="handleAction">Terima Permintaan</button>
          <div v-else-if="userData.relation === 'friend'" class="flex flex-wrap items-center gap-2">
            <button type="button" class="btn btn-primary btn-sm" @click="$emit('open-chat', userData.id)">💬 Chat</button>
            <button type="button" class="btn btn-outline btn-sm text-rose-400" :disabled="friendBusyId === userData.id" @click="handleAction">Hapus Teman</button>
          </div>
          <p v-else-if="userData.relation === 'none' && !auth.user" class="text-xs" style="color: var(--text-muted)">Login untuk menambah teman</p>
        </div>
        <div class="space-y-2 pt-3" style="border-top: 1px solid var(--border-subtle)">
          <p class="text-xs font-semibold uppercase tracking-wider" style="color: var(--accent-cyan)">Postingan Terbaru</p>
          <p v-if="posts.length === 0" class="text-xs" style="color: var(--text-muted)">Belum ada postingan yang dapat dilihat.</p>
          <div v-for="p in posts" :key="`um-${p.id}`" class="flex items-center gap-2.5 rounded-xl p-2" style="background: var(--bg-input); border: 1px solid var(--border-subtle)">
            <img v-if="p.media_url && resolveImageSrc(p)" :src="resolveImageSrc(p)" alt="Gambar postingan" class="h-11 w-11 shrink-0 rounded-lg object-cover" />
            <p class="min-w-0 flex-1 truncate text-xs">{{ p.content_text || (p.post_type === 'image' ? '📷 Foto' : '-') }}</p>
            <span class="shrink-0 text-[10px]" style="color: var(--text-dim)">{{ formatRelativeTime(p.created_at) }}</span>
          </div>
        </div>
      </template>
    </div>
  </div>
</template>

<script setup>
import { ref, watch } from 'vue';
import { useAuthStore } from '../../stores/auth';
import { useToastStore } from '../../stores/toast';
import { API_BASE } from '../../stores/siteNav';
import { authHeaders, formatRelativeTime, formatUserDate } from '../../utils/playground';

const props = defineProps({
  userId: { type: Number, required: true },
  resolveImageSrc: { type: Function, required: true },
  ensurePrivateMedia: { type: Function, required: true },
});
const emit = defineEmits(['close', 'relationship-changed', 'open-chat']);

const auth = useAuthStore();
const toast = useToastStore();
const userData = ref(null);
const loading = ref(false);
const error = ref('');
const posts = ref([]);
const friendBusyId = ref(null);

const loadUser = async (userId, silent = false) => {
  if (!silent) loading.value = true;
  error.value = '';
  try {
    const res = await fetch(`${API_BASE}/v1/playground/users/${userId}`, {
      headers: authHeaders(auth.token),
    });
    const data = await res.json().catch(() => ({}));
    if (!res.ok) throw new Error(data.error || `HTTP ${res.status}`);
    userData.value = data;
    const pRes = await fetch(`${API_BASE}/v1/playground/posts?user_id=${userId}&limit=6`, {
      headers: authHeaders(auth.token),
    });
    if (pRes.ok) {
      const pData = await pRes.json();
      posts.value = pData.items || [];
      props.ensurePrivateMedia(posts.value);
    } else {
      posts.value = [];
    }
  } catch (err) {
    error.value = err.message || 'Gagal memuat detail pengguna.';
  } finally {
    loading.value = false;
  }
};

watch(
  () => props.userId,
  (userId) => {
    userData.value = null;
    posts.value = [];
    loadUser(userId);
  },
  { immediate: true }
);

const handleAction = async () => {
  const u = userData.value;
  if (!u || !auth.user || friendBusyId.value) return;
  friendBusyId.value = u.id;
  try {
    let res;
    if (u.relation === 'none') {
      res = await fetch(`${API_BASE}/v1/playground/friends/request`, {
        method: 'POST',
        headers: { 'Content-Type': 'application/json', ...authHeaders(auth.token) },
        body: JSON.stringify({ user_id: u.id }),
      });
    } else if (u.relation === 'request_received') {
      res = await fetch(`${API_BASE}/v1/playground/friends/${u.id}/accept`, {
        method: 'POST',
        headers: authHeaders(auth.token),
      });
    } else if (u.relation === 'friend') {
      res = await fetch(`${API_BASE}/v1/playground/friends/${u.id}`, {
        method: 'DELETE',
        headers: authHeaders(auth.token),
      });
    } else {
      return;
    }
    if (!res.ok && res.status !== 204) {
      const data = await res.json().catch(() => ({}));
      throw new Error(data.error || `HTTP ${res.status}`);
    }
    toast.showToast('Relasi pertemanan diperbarui.');
    emit('relationship-changed', u.id);
    await loadUser(u.id, true);
  } catch (err) {
    toast.showToast(err.message || 'Gagal memperbarui pertemanan.');
  } finally {
    friendBusyId.value = null;
  }
};
</script>

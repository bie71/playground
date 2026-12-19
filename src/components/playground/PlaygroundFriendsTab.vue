<template>
  <div class="max-h-72 space-y-2.5 overflow-y-auto pr-1">
    <p v-if="friends.friendsData.friends.length === 0 && friends.friendsData.outgoingRequests.length === 0" class="text-xs" style="color: var(--text-muted)">
      Belum ada teman mutual. Cari pengguna di tab "Cari" untuk terhubung.
    </p>
    <div
      v-for="fr in friends.visibleFriends"
      :key="`fr-${fr.id}`"
      class="flex items-center justify-between gap-2 rounded-xl p-2"
      style="background: var(--bg-input); border: 1px solid var(--border-subtle)"
    >
      <div class="flex min-w-0 cursor-pointer items-center gap-2" @click="$emit('open-user', fr.id)">
        <img
          v-if="fr.avatar_url"
          :src="fr.avatar_url"
          :alt="fr.name"
          class="h-8 w-8 shrink-0 rounded-full object-cover"
          referrerpolicy="no-referrer"
        />
        <div
          v-else
          class="flex h-8 w-8 shrink-0 items-center justify-center rounded-full text-xs font-bold"
          style="background: rgba(56, 189, 248, 0.16); color: var(--accent-cyan)"
        >
          {{ (fr.name || '?').charAt(0).toUpperCase() }}
        </div>
        <span class="truncate text-xs font-semibold" :title="fr.name">{{ fr.name }}</span>
      </div>
      <div class="flex shrink-0 items-center gap-1.5">
        <button
          type="button"
          class="rounded-lg px-2 py-1 text-[11px] font-semibold"
          style="background: rgba(56, 189, 248, 0.14); border: 1px solid rgba(56, 189, 248, 0.35); color: var(--accent-cyan)"
          @click="$emit('open-chat', fr.id)"
        >
          Chat
        </button>
        <button
          type="button"
          class="text-[11px] text-rose-400 hover:underline"
          :disabled="friends.friendBusyId === fr.id"
          @click="friends.removeFriend(fr, 'Hapus pertemanan ini?')"
        >
          Putus
        </button>
      </div>
    </div>

    <button
      v-if="friends.friendsData.friends.length > 3"
      type="button"
      class="w-full rounded-lg py-1.5 text-[11px] font-semibold"
      style="background: var(--bg-input); border: 1px solid var(--border-subtle); color: var(--accent-cyan)"
      @click="friends.friendsShowAll = !friends.friendsShowAll"
    >
      {{ friends.friendsShowAll ? 'Ringkas' : `Lihat semua ${friends.friendsData.friends.length} teman` }}
    </button>

    <button
      v-if="friends.friendsHasMore"
      type="button"
      class="w-full rounded-lg py-1.5 text-[11px] font-semibold disabled:opacity-60"
      style="background: var(--bg-input); border: 1px solid var(--border-subtle); color: var(--accent-cyan)"
      :disabled="friends.friendsLoadingMore"
      @click="friends.loadFriends(true, true)"
    >
      {{ friends.friendsLoadingMore ? 'Memuat...' : 'Muat Lebih Banyak Pertemanan' }}
    </button>

    <div v-if="friends.friendsData.outgoingRequests.length > 0" class="pt-2" style="border-top: 1px solid var(--border-subtle)">
      <p class="mb-1.5 text-[11px] font-semibold" style="color: var(--text-dim)">
        Permintaan Terkirim ({{ friends.friendsData.outgoingRequests.length }})
      </p>
      <div
        v-for="out in friends.visibleOutgoing"
        :key="`out-${out.id}`"
        class="mb-1.5 flex items-center justify-between gap-2 rounded-xl p-2"
        style="background: var(--bg-input); border: 1px solid var(--border-subtle)"
      >
        <div class="flex min-w-0 flex-1 cursor-pointer items-center gap-2" @click="$emit('open-user', out.id)">
          <img
            v-if="out.avatar_url"
            :src="out.avatar_url"
            :alt="out.name"
            class="h-8 w-8 shrink-0 rounded-full object-cover"
            referrerpolicy="no-referrer"
          />
          <div
            v-else
            class="flex h-8 w-8 shrink-0 items-center justify-center rounded-full text-xs font-bold"
            style="background: rgba(56, 189, 248, 0.16); color: var(--accent-cyan)"
          >
            {{ (out.name || '?').charAt(0).toUpperCase() }}
          </div>
          <span class="min-w-0 flex-1 truncate text-xs font-semibold" :title="out.name">{{ out.name }}</span>
        </div>
        <button
          type="button"
          class="shrink-0 text-[11px] text-amber-400 hover:underline"
          :disabled="friends.friendBusyId === out.id"
          @click="friends.removeFriend(out, 'Batalkan permintaan pertemanan?')"
        >
          Batal
        </button>
      </div>
      <button
        v-if="friends.friendsData.outgoingRequests.length > 3"
        type="button"
        class="w-full rounded-lg py-1.5 text-[11px] font-semibold"
        style="background: var(--bg-input); border: 1px solid var(--border-subtle); color: var(--accent-cyan)"
        @click="friends.outgoingShowAll = !friends.outgoingShowAll"
      >
        {{ friends.outgoingShowAll ? 'Ringkas' : `Lihat semua ${friends.friendsData.outgoingRequests.length} permintaan` }}
      </button>
    </div>
  </div>
</template>

<script setup>
defineProps({
  friends: { type: Object, required: true },
});
defineEmits(['open-user', 'open-chat']);
</script>

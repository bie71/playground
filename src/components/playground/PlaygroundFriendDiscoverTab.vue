<template>
  <div class="space-y-2.5">
    <form class="flex gap-1.5" @submit.prevent="friends.searchDiscoverUsers">
      <input
        v-model="friends.discoverQuery"
        type="text"
        maxlength="60"
        class="pg-input flex-1 py-1.5 text-xs"
        placeholder="Cari nama pengguna..."
      />
      <button type="submit" class="btn btn-outline btn-sm px-2.5 text-xs" :disabled="friends.discoverLoading">
        Cari
      </button>
    </form>
    <div class="max-h-64 space-y-2 overflow-y-auto pr-1">
      <p v-if="friends.discoverLoading" class="text-xs" style="color: var(--text-muted)">Mencari pengguna...</p>
      <p v-else-if="friends.discoverUsersList.length === 0" class="text-xs" style="color: var(--text-muted)">
        Tidak ada pengguna lain ditemukan.
      </p>
      <div
        v-for="u in friends.discoverUsersList"
        :key="`disc-${u.id}`"
        class="flex items-center justify-between gap-2 rounded-xl p-2"
        style="background: var(--bg-input); border: 1px solid var(--border-subtle)"
      >
        <div class="flex min-w-0 cursor-pointer items-center gap-2" @click="$emit('open-user', u.id)">
          <img
            v-if="u.avatar_url"
            :src="u.avatar_url"
            :alt="u.name"
            class="h-8 w-8 shrink-0 rounded-full object-cover"
            referrerpolicy="no-referrer"
          />
          <div
            v-else
            class="flex h-8 w-8 shrink-0 items-center justify-center rounded-full text-xs font-bold"
            style="background: rgba(56, 189, 248, 0.16); color: var(--accent-cyan)"
          >
            {{ (u.name || '?').charAt(0).toUpperCase() }}
          </div>
          <span class="truncate text-xs font-semibold" :title="u.name">{{ u.name }}</span>
        </div>
        <button
          v-if="u.relationship === 'none'"
          type="button"
          class="btn btn-primary btn-sm shrink-0 px-2 py-1 text-[11px]"
          :disabled="friends.friendBusyId === u.id"
          @click="friends.sendFriendRequest(u)"
        >
          + Teman
        </button>
        <button
          v-else-if="u.relationship === 'incoming_pending'"
          type="button"
          class="btn btn-primary btn-sm shrink-0 px-2 py-1 text-[11px]"
          :disabled="friends.friendBusyId === u.id"
          @click="friends.acceptFriendRequest(u)"
        >
          Terima
        </button>
        <button
          v-else-if="u.relationship === 'outgoing_pending'"
          type="button"
          class="btn btn-outline btn-sm shrink-0 px-2 py-1 text-[11px] text-amber-400"
          :disabled="friends.friendBusyId === u.id"
          @click="friends.removeFriend(u)"
        >
          Batal
        </button>
        <span v-else class="shrink-0 text-[11px] font-semibold" style="color: #6ee7b7">✓ Teman</span>
      </div>

      <button
        v-if="friends.discoverHasMore"
        type="button"
        class="w-full rounded-lg py-1.5 text-[11px] font-semibold disabled:opacity-60"
        style="background: var(--bg-input); border: 1px solid var(--border-subtle); color: var(--accent-cyan)"
        :disabled="friends.discoverLoadingMore"
        @click="friends.loadMoreDiscoverUsers"
      >
        {{ friends.discoverLoadingMore ? 'Memuat...' : 'Muat Lebih Banyak Pengguna' }}
      </button>
    </div>
  </div>
</template>

<script setup>
defineProps({
  friends: { type: Object, required: true },
});
defineEmits(['open-user']);
</script>

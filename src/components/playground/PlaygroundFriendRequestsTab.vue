<template>
  <div class="max-h-72 space-y-2.5 overflow-y-auto pr-1">
    <p v-if="friends.friendsData.incomingRequests.length === 0" class="text-xs" style="color: var(--text-muted)">
      Tidak ada permintaan pertemanan masuk.
    </p>
    <div
      v-for="req in friends.friendsData.incomingRequests"
      :key="`in-${req.id}`"
      class="rounded-xl p-2.5"
      style="background: var(--bg-input); border: 1px solid var(--border-subtle)"
    >
      <div class="flex cursor-pointer items-center gap-2" @click="$emit('open-user', req.id)">
        <img
          v-if="req.avatar_url"
          :src="req.avatar_url"
          :alt="req.name"
          class="h-8 w-8 shrink-0 rounded-full object-cover"
          referrerpolicy="no-referrer"
        />
        <div
          v-else
          class="flex h-8 w-8 shrink-0 items-center justify-center rounded-full text-xs font-bold"
          style="background: rgba(56, 189, 248, 0.16); color: var(--accent-cyan)"
        >
          {{ (req.name || '?').charAt(0).toUpperCase() }}
        </div>
        <span class="min-w-0 flex-1 truncate text-xs font-semibold">{{ req.name }}</span>
      </div>
      <div class="mt-2 flex gap-1.5">
        <button
          type="button"
          class="btn btn-primary btn-sm flex-1 justify-center py-1 text-xs"
          :disabled="friends.friendBusyId === req.id"
          @click="friends.acceptFriendRequest(req)"
        >
          Terima
        </button>
        <button
          type="button"
          class="btn btn-outline btn-sm flex-1 justify-center py-1 text-xs text-rose-400"
          :disabled="friends.friendBusyId === req.id"
          @click="friends.removeFriend(req)"
        >
          Tolak
        </button>
      </div>
    </div>

    <button
      v-if="friends.friendsHasMore"
      type="button"
      class="w-full rounded-lg py-1.5 text-[11px] font-semibold disabled:opacity-60"
      style="background: var(--bg-input); border: 1px solid var(--border-subtle); color: var(--accent-cyan)"
      :disabled="friends.friendsLoadingMore"
      @click="friends.loadFriends(true, true)"
    >
      {{ friends.friendsLoadingMore ? 'Memuat...' : 'Muat Lebih Banyak Permintaan' }}
    </button>
  </div>
</template>

<script setup>
defineProps({
  friends: { type: Object, required: true },
});
defineEmits(['open-user']);
</script>

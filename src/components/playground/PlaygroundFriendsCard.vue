<template>
  <section id="playground-friends" class="pg-card p-5">
    <div class="mb-3 flex items-center justify-between gap-2">
      <p class="text-xs font-semibold uppercase tracking-wider" style="color: var(--accent-cyan)">
        Pertemanan Mutual
      </p>
      <button
        type="button"
        class="inline-flex h-8 w-8 items-center justify-center rounded-lg text-lg leading-none transition hover:bg-[var(--bg-input)]"
        style="color: var(--text-muted)"
        :disabled="friends.friendsLoading"
        @click="friends.loadFriends(true)"
        aria-label="Muat ulang daftar teman"
      >
        <span :class="friends.friendsLoading ? 'inline-block animate-spin' : ''">
          {{ friends.friendsLoading ? '…' : '↻' }}
        </span>
      </button>
    </div>

    <div class="mb-3 grid grid-cols-3 gap-1.5">
      <button
        type="button"
        class="btn btn-sm justify-center px-2 text-xs"
        :class="friends.friendsTab === 'friends' ? 'btn-primary' : 'btn-outline'"
        @click="friends.friendsTab = 'friends'"
      >
        Teman ({{ friends.friendsData.friends.length }})
      </button>
      <button
        type="button"
        class="btn btn-sm justify-center px-2 text-xs"
        :class="friends.friendsTab === 'requests' ? 'btn-primary' : 'btn-outline'"
        @click="friends.friendsTab = 'requests'"
      >
        Masuk
        <span
          v-if="friends.friendsData.incomingRequests.length > 0"
          class="ml-1 inline-flex h-4 min-w-[16px] items-center justify-center rounded-full bg-rose-500 px-1 text-[10px] font-bold text-white"
        >
          {{ friends.friendsData.incomingRequests.length }}
        </span>
      </button>
      <button
        type="button"
        class="btn btn-sm justify-center px-2 text-xs"
        :class="friends.friendsTab === 'discover' ? 'btn-primary' : 'btn-outline'"
        @click="friends.openDiscoverTab"
      >
        Cari
      </button>
    </div>

    <PlaygroundFriendsTab
      v-if="friends.friendsTab === 'friends'"
      :friends="friends"
      @open-user="$emit('open-user', $event)"
      @open-chat="$emit('open-chat', $event)"
    />
    <PlaygroundFriendRequestsTab
      v-else-if="friends.friendsTab === 'requests'"
      :friends="friends"
      @open-user="$emit('open-user', $event)"
      @open-chat="$emit('open-chat', $event)"
    />
    <PlaygroundFriendDiscoverTab
      v-else
      :friends="friends"
      @open-user="$emit('open-user', $event)"
      @open-chat="$emit('open-chat', $event)"
    />
  </section>
</template>

<script setup>
import PlaygroundFriendsTab from './PlaygroundFriendsTab.vue';
import PlaygroundFriendRequestsTab from './PlaygroundFriendRequestsTab.vue';
import PlaygroundFriendDiscoverTab from './PlaygroundFriendDiscoverTab.vue';

defineProps({
  friends: { type: Object, required: true },
});
defineEmits(['open-user', 'open-chat']);
</script>

<template>
  <main class="container relative z-10 pb-16 pt-28">
    <div class="grid grid-cols-1 items-start gap-6 lg:grid-cols-[310px_minmax(0,1fr)] lg:grid-rows-[auto_1fr]">
      <!-- Header Section -->
      <section class="order-1 flex flex-col gap-3 sm:flex-row sm:items-end sm:justify-between lg:col-start-2 lg:row-start-1">
        <div>
          <span class="section-tag">Social Space • Public Read-Only</span>
          <h1 class="mt-2 text-3xl font-extrabold tracking-tight sm:text-4xl">
            Idebox <span class="gradient-text">Playground</span>
          </h1>
          <p class="mt-1 text-sm" style="color: var(--text-muted)">
            Berbagi status bergaya sosial media, foto tersimpan di Google Drive / MinIO, reaction &amp; komentar.
          </p>
        </div>
        <div class="flex flex-wrap items-center gap-2 self-start">
          <button
            type="button"
            class="btn btn-outline btn-sm"
            :title="feed.autoRefreshEnabled ? 'Auto-refresh tiap 20 detik aktif (klik untuk jeda)' : 'Auto-refresh dijeda (klik untuk aktifkan)'"
            @click="feed.toggleAutoRefresh"
          >
            <span
              class="h-2 w-2 rounded-full"
              :class="feed.autoRefreshEnabled ? 'bg-emerald-400 animate-pulse' : 'bg-slate-500'"
            ></span>
            <span>{{ feed.autoRefreshEnabled ? 'Auto 20d' : 'Auto Jeda' }}</span>
          </button>
          <button
            v-if="auth.user"
            type="button"
            class="btn btn-outline btn-sm relative"
            :aria-label="notificationStore.inboxUnread > 0 ? `Inbox, ${notificationStore.inboxUnread} pesan belum dibaca` : 'Inbox'"
            @click="inbox.openInbox()"
          >
            ✉️ Inbox
            <span
              v-if="notificationStore.inboxUnread > 0"
              class="absolute -right-1.5 -top-1.5 inline-flex h-4 min-w-[16px] items-center justify-center rounded-full bg-rose-500 px-1 text-[10px] font-bold text-white"
            >
              {{ notificationStore.inboxUnread > 99 ? '99+' : notificationStore.inboxUnread }}
            </span>
          </button>
          <NotificationBell v-if="auth.user" @select="handleNotificationSelect" />
          <button
            type="button"
            class="btn btn-outline btn-sm"
            :disabled="feed.loadingFeed"
            @click="feed.loadPosts(true)"
          >
            {{ feed.loadingFeed ? 'Memuat...' : '↻ Segarkan Feed' }}
          </button>
        </div>
      </section>

      <!-- User Profile & Info -->
      <aside id="playground-auth" class="order-2 space-y-4 lg:sticky lg:top-24 lg:col-start-1 lg:row-span-2 lg:row-start-1">
        <PlaygroundAuthCard
          :feed-filter="feed.feedFilter"
          @select-filter="handleSelectFilter"
          @open-settings="profile.openSettingsModal"
          @logout="handleLogout"
          @authenticated="handleAuthenticated"
        />

        <PlaygroundFriendsCard
          v-if="auth.user"
          :friends="friends"
          @open-user="openUserModal"
          @open-chat="handleOpenChat"
        />

        <section class="pg-card hidden p-5 lg:block">
          <p class="text-xs font-semibold uppercase tracking-wider" style="color: var(--accent-cyan)">
            Tentang Playground
          </p>
          <ul class="mt-3 space-y-2 text-xs leading-relaxed" style="color: var(--text-muted)">
            <li>📝 Status teks, gaya font &amp; kartu berwarna</li>
            <li>🔒 Privasi Publik, Teman Mutual &amp; Hanya Saya</li>
            <li>🖼️ Gambar private dilindungi hak akses khusus</li>
            <li>💬 Reaction &amp; komentar interaktif</li>
          </ul>
        </section>
      </aside>

      <!-- Main Column -->
      <div class="order-3 min-w-0 space-y-6 lg:col-start-2 lg:row-start-2">
        <PlaygroundComposer v-if="auth.user" :state="composerState" />

        <section class="space-y-5">
          <div v-if="feed.pendingNewPosts.length > 0" class="sticky top-20 z-20 flex justify-center">
            <button
              type="button"
              class="btn btn-primary btn-sm rounded-full shadow-lg"
              @click="feed.applyPendingNewPosts"
            >
              ✨ {{ feed.pendingNewPosts.length }} postingan baru — Tampilkan
            </button>
          </div>

          <div v-if="feed.loadingFeed && feed.posts.length === 0" class="pg-card p-8 text-center text-sm" style="color: var(--text-muted)">
            Memuat postingan Playground...
          </div>

          <div v-else-if="feed.posts.length === 0" class="pg-card p-8 text-center text-sm" style="color: var(--text-muted)">
            {{
              feed.feedFilter === 'mine'
                ? 'Anda belum memiliki postingan di Playground.'
                : feed.feedFilter === 'friends'
                  ? 'Belum ada postingan dari Anda maupun teman mutual Anda.'
                  : 'Belum ada postingan. Jadilah yang pertama berbagi di Playground!'
            }}
          </div>

          <PlaygroundPostCard
            v-for="post in feed.posts"
            :key="post.id"
            :post="post"
            :auth="auth"
            :comments="comments"
            :reactions="REACTIONS"
            :visibility-options="VISIBILITY_OPTIONS"
            :updating-visibility-id="feed.updatingVisibilityId"
            :resolve-image-src="feed.resolvePostImageSrc"
            @change-visibility="feed.changePostVisibility"
            @delete="feed.deletePost"
            @react="feed.reactToPost"
            @open-user="openUserModal"
            @open-lightbox="lightboxUrl = $event"
          />

          <!-- Infinite Scroll Sentinel -->
          <div ref="loadMoreSentinelRef" class="pt-2 text-center">
            <div v-if="feed.loadingMore" class="pg-card py-3 text-xs" style="color: var(--text-muted)">
              Memuat postingan berikutnya...
            </div>
            <button
              v-else-if="feed.nextCursor"
              type="button"
              class="btn btn-outline btn-sm"
              @click="feed.loadPosts(false)"
            >
              Muat Postingan Lainnya
            </button>
            <p v-else-if="feed.posts.length > 0" class="text-xs" style="color: var(--text-dim)">
              Semua postingan sudah ditampilkan ({{ feed.posts.length }} post)
            </p>
          </div>
        </section>
      </div>
    </div>

    <Teleport to="body">
      <PlaygroundLightbox v-if="lightboxUrl" :url="lightboxUrl" @close="lightboxUrl = ''" />
      <PlaygroundSettingsModal
        v-if="profile.showSettingsModal && auth.user"
        :profile="profile"
      />
      <PlaygroundUserModal
        v-if="showUserModal && userModalId"
        :user-id="userModalId"
        :resolve-image-src="feed.resolvePostImageSrc"
        :ensure-private-media="feed.ensurePrivateMediaForPosts"
        @close="closeUserModal"
        @relationship-changed="handleUserRelationshipChanged"
        @open-chat="handleOpenChatFromModal"
      />
      <PlaygroundInboxPanel v-if="auth.user && inbox.open" :inbox="inbox" />
    </Teleport>
  </main>
</template>

<script setup>
import { nextTick, onMounted, onUnmounted, reactive, ref, watch } from 'vue';
import { useAuthStore } from '../../stores/auth';
import { useToastStore } from '../../stores/toast';
import { useNotificationStore } from '../../stores/notifications';
import { REACTIONS, VISIBILITY_OPTIONS } from '../../constants/playground';
import { usePlaygroundNotifications } from '../../composables/usePlaygroundNotifications';
import { usePlaygroundComments } from '../../composables/usePlaygroundComments';
import { usePlaygroundFeed } from '../../composables/usePlaygroundFeed';
import { usePlaygroundComposer } from '../../composables/usePlaygroundComposer';
import { usePlaygroundFriends } from '../../composables/usePlaygroundFriends';
import { usePlaygroundInbox } from '../../composables/usePlaygroundInbox';
import { usePlaygroundProfile } from '../../composables/usePlaygroundProfile';
import NotificationBell from './NotificationBell.vue';
import PlaygroundInboxPanel from './PlaygroundInboxPanel.vue';
import PlaygroundAuthCard from './PlaygroundAuthCard.vue';
import PlaygroundFriendsCard from './PlaygroundFriendsCard.vue';
import PlaygroundComposer from './PlaygroundComposer.vue';
import PlaygroundPostCard from './PlaygroundPostCard.vue';
import PlaygroundLightbox from './PlaygroundLightbox.vue';
import PlaygroundSettingsModal from './PlaygroundSettingsModal.vue';
import PlaygroundUserModal from './PlaygroundUserModal.vue';

const auth = useAuthStore();
const toast = useToastStore();
const notificationStore = useNotificationStore();

const notifications = usePlaygroundNotifications();
const commentsState = usePlaygroundComments();
const feedState = usePlaygroundFeed({
  openComments: commentsState.openComments,
  editingCommentId: commentsState.editingCommentId,
  fetchComments: commentsState.fetchComments,
  onOwnPostChanged: notifications.updateOwnPostSnapshot,
  isComposerBusy: () => Boolean(composerState?.posting),
});

const composerState = reactive(
  usePlaygroundComposer({ onCreated: feedState.prependPost }),
);

const friendsState = usePlaygroundFriends({
  onFriendsSynced: notifications.syncFriends,
  reloadFeed: () => feedState.loadPosts(true),
});

const inboxState = usePlaygroundInbox();

const feed = reactive(feedState);
const comments = reactive(commentsState);
const friends = reactive(friendsState);
const inbox = reactive(inboxState);

const lightboxUrl = ref('');
const showUserModal = ref(false);
const userModalId = ref(null);
const loadMoreSentinelRef = ref(null);
let feedObserver = null;

const friendSnapshot = () => ({
  friends: friendsState.friendsData.friends,
  incomingRequests: friendsState.friendsData.incomingRequests,
  outgoingRequests: friendsState.friendsData.outgoingRequests,
});

const handleSelectFilter = (mode) => feedState.setFeedFilter(mode);

const handleAuthenticated = async () => {
  await Promise.all([feedState.loadPosts(true), friendsState.loadFriends(true)]);
  notifications.seed(feedState.posts.value, friendSnapshot());
  notifications.start();
};

const handleLogout = async () => {
  await auth.logout();
  notifications.clearUi();
  inboxState.reset();
  feedState.clearPrivateMediaCache();
  feedState.feedFilter.value = 'all';
  friendsState.reset();
  commentsState.reset();
  await feedState.loadPosts(true);
  toast.showToast('Anda telah keluar.');
  await nextTick();
};

async function handleAccountClosed() {
  notifications.clearUi();
  inboxState.reset();
  feedState.clearPrivateMediaCache();
  feedState.feedFilter.value = 'all';
  friendsState.reset();
  commentsState.reset();
  await feedState.loadPosts(true);
}

const profileState = usePlaygroundProfile({
  onProfileUpdated: (updatedUser) => {
    feedState.syncAuthor(updatedUser);
    commentsState.syncAuthor(updatedUser);
  },
  onAccountClosed: handleAccountClosed,
});
const profile = reactive(profileState);

const handleNotificationSelect = async (item) => {
  if (item.type === 'inbox_message') {
    if (item.actor?.id) await inbox.openInboxWithUser(item.actor.id);
    return;
  }
  if (item.type === 'friend_request' || item.type === 'friend_accept') {
    friendsState.friendsTab.value = item.type === 'friend_request' ? 'requests' : 'friends';
    document.getElementById('playground-friends')?.scrollIntoView({
      behavior: 'smooth',
      block: 'start',
    });
    return;
  }
  if (!item.postId) return;
  let post = feedState.posts.value.find((p) => p.id === item.postId);
  if (!post) {
    await feedState.loadPosts(true);
    post = feedState.posts.value.find((p) => p.id === item.postId);
  }
  if (!post) {
    toast.showToast('Postingan sudah tidak tersedia.');
    return;
  }
  await nextTick();
  if ((item.type === 'comment' || item.type === 'reaction') && !commentsState.openComments[post.id]) {
    commentsState.openComments[post.id] = true;
    if (!commentsState.commentsMap[post.id]) await commentsState.fetchComments(post);
  }
  document.getElementById(`post-${post.id}`)?.scrollIntoView({
    behavior: 'smooth',
    block: 'center',
  });
};

const openUserModal = (userId) => {
  if (!userId) return;
  userModalId.value = userId;
  showUserModal.value = true;
};

const closeUserModal = () => {
  showUserModal.value = false;
  userModalId.value = null;
};

const handleOpenChat = async (userId) => {
  await inbox.openInboxWithUser(userId);
};

const handleOpenChatFromModal = async (userId) => {
  closeUserModal();
  await inbox.openInboxWithUser(userId);
};

const handleUserRelationshipChanged = async () => {
  await friendsState.loadFriends(true);
  await friendsState.refreshDiscoverIfOpen();
  await feedState.loadPosts(true);
};

const handleVisibilityChange = () => {
  if (document.visibilityState === 'visible') {
    if (feedState.autoRefreshEnabled.value) feedState.refreshFeedBackground();
    if (auth.user) notifications.poll();
  }
};

const setupInfiniteScroll = () => {
  if (feedObserver) {
    feedObserver.disconnect();
    feedObserver = null;
  }
  if (typeof IntersectionObserver === 'undefined' || !loadMoreSentinelRef.value) return;
  feedObserver = new IntersectionObserver(
    (entries) => {
      const entry = entries[0];
      if (
        entry?.isIntersecting &&
        feedState.nextCursor.value &&
        !feedState.loadingMore.value &&
        !feedState.loadingFeed.value
      ) {
        feedState.loadPosts(false);
      }
    },
    { rootMargin: '240px' },
  );
  feedObserver.observe(loadMoreSentinelRef.value);
};

watch(loadMoreSentinelRef, () => setupInfiniteScroll());

onMounted(async () => {
  await auth.fetchConfigAndSession();
  await feedState.loadPosts(true);
  if (auth.user) {
    await friendsState.loadFriends(true);
  }
  await nextTick();
  setupInfiniteScroll();
  feedState.startAutoRefresh();
  document.addEventListener('visibilitychange', handleVisibilityChange);
  document.addEventListener('pointerdown', notificationStore.unlockAudio, { passive: true });
  document.addEventListener('keydown', notificationStore.unlockAudio);
  if (auth.user) {
    notifications.seed(feedState.posts.value, friendSnapshot());
    notifications.start();
  }
});

onUnmounted(() => {
  feedState.stopAutoRefresh();
  notifications.clearUi();
  inboxState.reset();
  profileState.clearSelectedAvatar();
  feedState.clearPrivateMediaCache();
  document.removeEventListener('visibilitychange', handleVisibilityChange);
  document.removeEventListener('pointerdown', notificationStore.unlockAudio);
  document.removeEventListener('keydown', notificationStore.unlockAudio);
  if (feedObserver) {
    feedObserver.disconnect();
    feedObserver = null;
  }
});
</script>

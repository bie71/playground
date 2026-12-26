<template>
  <main class="container relative z-10 pb-16 pt-28">
    <!-- ================= BERANDA ================= -->
    <div
      v-if="view === 'beranda'"
      class="grid grid-cols-1 items-start gap-6 lg:grid-cols-[310px_minmax(0,1fr)] lg:grid-rows-[auto_1fr]"
    >
      <!-- Header Section -->
      <section class="order-1 flex flex-col gap-3 sm:flex-row sm:items-end sm:justify-between lg:col-start-2 lg:row-start-1">
        <div>
          <span class="section-tag">Social Space • Public Read-Only</span>
          <h1 class="mt-2 text-3xl font-extrabold tracking-tight sm:text-4xl">
            Idebox <span class="gradient-text">Playground</span>
          </h1>
          <p class="mt-1 text-sm" style="color: var(--text-muted)">
            Berbagi status bergaya sosial media, foto tersimpan di Google Drive / MinIO, reaction & komentar.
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
            type="button"
            class="btn btn-outline btn-sm"
            :disabled="feed.loadingFeed"
            @click="feed.loadPosts(true)"
          >
            {{ feed.loadingFeed ? 'Memuat...' : '↻ Segarkan Feed' }}
          </button>
        </div>
      </section>

      <!-- User Info Sidebar -->
      <aside id="playground-auth" class="order-2 space-y-4 lg:sticky lg:top-24 lg:col-start-1 lg:row-span-2 lg:row-start-1">
        <PlaygroundAuthCard
          :feed-filter="feed.feedFilter"
          @select-filter="handleSelectFilter"
          @open-settings="profile.openSettingsModal"
          @logout="handleLogout"
          @authenticated="handleAuthenticated"
        />

        <PlaygroundStreakCard v-if="auth.user" :streak="streak" @open-wordle="openWordle" />

        <section class="pg-card hidden p-5 lg:block">
          <p class="text-xs font-semibold uppercase tracking-wider" style="color: var(--accent-cyan)">
            Tentang Playground
          </p>
          <ul class="mt-3 space-y-2 text-xs leading-relaxed" style="color: var(--text-muted)">
            <li>📝 Status teks, gaya font & kartu berwarna</li>
            <li>🔒 Privasi Publik, Teman Mutual & Hanya Saya</li>
            <li>🖼️ Gambar private dilindungi hak akses khusus</li>
            <li>💬 Reaction & komentar interaktif</li>
          </ul>
        </section>
      </aside>

      <!-- Main Column -->
      <div class="order-3 min-w-0 space-y-6 lg:col-start-2 lg:row-start-2">
        <PlaygroundComposer v-if="auth.user" :state="composerState" />

        <PlaygroundPostList
          :posts="feed.posts"
          :loading="feed.loadingFeed"
          :loading-more="feed.loadingMore"
          :has-more="Boolean(feed.nextCursor)"
          :pending-count="feed.pendingNewPosts.length"
          :empty-message="berandaEmptyMessage"
          :auth="auth"
          :comments="comments"
          :reactions="REACTIONS"
          :visibility-options="VISIBILITY_OPTIONS"
          :updating-visibility-id="feed.updatingVisibilityId"
          :resolve-image-src="feed.resolvePostImageSrc"
          @apply-pending="feed.applyPendingNewPosts"
          @load-more="feed.loadPosts(false)"
          @change-visibility="feed.changePostVisibility"
          @delete="feed.deletePost"
          @react="feed.reactToPost"
          @open-user="openUserModal"
          @open-lightbox="lightboxUrl = $event"
        />
      </div>
    </div>

    <!-- ================= PROFILE ================= -->
    <div v-else-if="view === 'profile'">
      <section class="flex flex-col gap-3 sm:flex-row sm:items-end sm:justify-between">
        <div>
          <span class="section-tag">Profile • Akun Saya</span>
          <h1 class="mt-2 text-3xl font-extrabold tracking-tight sm:text-4xl">
            Profil <span class="gradient-text">Saya</span>
          </h1>
          <p class="mt-1 text-sm" style="color: var(--text-muted)">
            Informasi akun Anda dan semua postingan Anda.
          </p>
        </div>
      </section>

      <div
        v-if="auth.user"
        class="mt-6 grid grid-cols-1 items-start gap-6 lg:grid-cols-[310px_minmax(0,1fr)]"
      >
        <aside class="space-y-4 lg:sticky lg:top-24">
          <section class="pg-card p-5">
            <div class="flex items-center gap-3.5">
              <img
                v-if="auth.user.avatar_url"
                :src="auth.user.avatar_url"
                :alt="auth.user.name"
                class="h-14 w-14 shrink-0 rounded-full object-cover"
                style="border: 2px solid var(--border-hover)"
                referrerpolicy="no-referrer"
              />
              <div
                v-else
                class="flex h-14 w-14 shrink-0 items-center justify-center rounded-full text-lg font-bold"
                style="background: rgba(56, 189, 248, 0.16); color: var(--accent-cyan); border: 2px solid var(--border-hover)"
              >
                {{ (auth.user.name || 'U').charAt(0).toUpperCase() }}
              </div>
              <div class="min-w-0 flex-1">
                <span
                  class="inline-flex items-center gap-1.5 rounded-full px-2 py-0.5 text-[11px] font-semibold"
                  style="background: rgba(16, 185, 129, 0.12); color: #6ee7b7; border: 1px solid rgba(16, 185, 129, 0.25)"
                >
                  <span class="h-1.5 w-1.5 rounded-full bg-emerald-400"></span>
                  Terhubung Google
                </span>
                <p class="mt-1 truncate text-base font-bold leading-tight" :title="auth.user.name">
                  {{ auth.user.name }}
                </p>
                <p class="truncate text-xs" style="color: var(--text-muted)" :title="auth.user.email">
                  {{ auth.user.email }}
                </p>
              </div>
            </div>

            <div class="mt-4 space-y-2 pt-2" style="border-top: 1px solid var(--border-subtle)">
              <div class="grid grid-cols-2 gap-2">
                <button
                  type="button"
                  class="btn btn-outline btn-sm justify-center px-2"
                  @click="profile.openSettingsModal"
                >
                  ⚙️ Pengaturan
                </button>
                <button
                  type="button"
                  class="btn btn-outline btn-sm justify-center px-2 text-rose-400"
                  @click="handleLogout"
                >
                  Keluar Akun
                </button>
              </div>
            </div>
          </section>
        </aside>

        <div class="min-w-0 space-y-6">
          <PlaygroundComposer :state="composerState" />

          <PlaygroundPostList
            :posts="feed.posts"
            :loading="feed.loadingFeed"
            :loading-more="feed.loadingMore"
            :has-more="Boolean(feed.nextCursor)"
            :pending-count="feed.pendingNewPosts.length"
            :empty-message="'Anda belum memiliki postingan di Playground.'"
            :auth="auth"
            :comments="comments"
            :reactions="REACTIONS"
            :visibility-options="VISIBILITY_OPTIONS"
            :updating-visibility-id="feed.updatingVisibilityId"
            :resolve-image-src="feed.resolvePostImageSrc"
            @apply-pending="feed.applyPendingNewPosts"
            @load-more="feed.loadPosts(false)"
            @change-visibility="feed.changePostVisibility"
            @delete="feed.deletePost"
            @react="feed.reactToPost"
            @open-user="openUserModal"
            @open-lightbox="lightboxUrl = $event"
          />
        </div>
      </div>

      <div v-else class="mx-auto mt-6 max-w-md">
        <p class="mb-3 text-center text-sm" style="color: var(--text-muted)">
          Masuk untuk melihat informasi akun dan postingan Anda.
        </p>
        <PlaygroundAuthCard feed-filter="all" @authenticated="handleAuthenticated" />
      </div>
    </div>

    <!-- ================= INBOX ================= -->
    <div v-else-if="view === 'inbox'">
      <section class="flex flex-col gap-3 sm:flex-row sm:items-end sm:justify-between">
        <div>
          <span class="section-tag">Inbox • Pesan Pribadi</span>
          <h1 class="mt-2 text-3xl font-extrabold tracking-tight sm:text-4xl">
            <span class="gradient-text">Inbox</span>
          </h1>
          <p class="mt-1 text-sm" style="color: var(--text-muted)">
            Chat pribadi khusus teman mutual, lengkap dengan foto sekali lihat.
          </p>
        </div>
      </section>

      <div v-if="auth.user" class="mt-6">
        <section class="pg-card mx-auto flex max-w-xl flex-col items-center gap-3 p-8 text-center">
          <p class="text-sm" style="color: var(--text-muted)">
            {{ inbox.open ? 'Inbox sedang terbuka di jendela chat.' : 'Klik tombol di bawah untuk membuka inbox Anda.' }}
          </p>
          <button
            v-if="!inbox.open"
            type="button"
            class="btn btn-primary btn-sm"
            @click="inbox.openInbox"
          >
            Buka Inbox
          </button>
        </section>
      </div>

      <div v-else class="mx-auto mt-6 max-w-md">
        <p class="mb-3 text-center text-sm" style="color: var(--text-muted)">
          Masuk untuk melihat pesan masuk Anda.
        </p>
        <PlaygroundAuthCard feed-filter="all" @authenticated="handleAuthenticated" />
      </div>
    </div>

    <!-- ================= TEMAN ================= -->
    <div v-else-if="view === 'teman'">
      <section class="flex flex-col gap-3 sm:flex-row sm:items-end sm:justify-between">
        <div>
          <span class="section-tag">Teman • Pertemanan Mutual</span>
          <h1 class="mt-2 text-3xl font-extrabold tracking-tight sm:text-4xl">
            <span class="gradient-text">Teman</span>
          </h1>
          <p class="mt-1 text-sm" style="color: var(--text-muted)">
            Kelola daftar teman, permintaan pertemanan, dan temukan pengguna baru.
          </p>
        </div>
      </section>

      <div v-if="auth.user" id="playground-friends" class="mx-auto mt-6 w-full max-w-xl">
        <PlaygroundFriendsCard
          :friends="friends"
          @open-user="openUserModal"
          @open-chat="handleOpenChat"
        />
      </div>

      <div v-else class="mx-auto mt-6 max-w-md">
        <p class="mb-3 text-center text-sm" style="color: var(--text-muted)">
          Masuk untuk mengelola pertemanan Anda.
        </p>
        <PlaygroundAuthCard feed-filter="all" @authenticated="handleAuthenticated" />
      </div>
    </div>

    <!-- ================= NOTIF ================= -->
    <div v-else-if="view === 'notif'">
      <section class="flex flex-col gap-3 sm:flex-row sm:items-end sm:justify-between">
        <div>
          <span class="section-tag">Notifikasi</span>
          <h1 class="mt-2 text-3xl font-extrabold tracking-tight sm:text-4xl">
            Notif<span class="gradient-text">ikasi</span>
          </h1>
          <p class="mt-1 text-sm" style="color: var(--text-muted)">
            Daftar aktivitas terbaru: komentar, reaction, permintaan teman, dan pesan masuk.
          </p>
        </div>
      </section>

      <div v-if="auth.user" class="mt-6">
        <PlaygroundNotificationList @select="handleNotificationSelect" />
      </div>

      <div v-else class="mx-auto mt-6 max-w-md">
        <p class="mb-3 text-center text-sm" style="color: var(--text-muted)">
          Masuk untuk melihat notifikasi Anda.
        </p>
        <PlaygroundAuthCard feed-filter="all" @authenticated="handleAuthenticated" />
      </div>
    </div>
  </main>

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
    <PlaygroundWordleModal v-if="showWordle" :wordle="wordle" @close="closeWordle" />
  </Teleport>
</template>

<script setup>
import { computed, nextTick, onMounted, onUnmounted, reactive, ref, watch } from 'vue';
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
import { usePlaygroundUiStore } from '../../stores/playgroundUi';
import { usePlaygroundProfile } from '../../composables/usePlaygroundProfile';
import PlaygroundInboxPanel from './PlaygroundInboxPanel.vue';
import PlaygroundAuthCard from './PlaygroundAuthCard.vue';
import PlaygroundFriendsCard from './PlaygroundFriendsCard.vue';
import PlaygroundComposer from './PlaygroundComposer.vue';
import PlaygroundPostList from './PlaygroundPostList.vue';
import PlaygroundLightbox from './PlaygroundLightbox.vue';
import PlaygroundSettingsModal from './PlaygroundSettingsModal.vue';
import PlaygroundUserModal from './PlaygroundUserModal.vue';
import PlaygroundNotificationList from './PlaygroundNotificationList.vue';
import PlaygroundStreakCard from './PlaygroundStreakCard.vue';
import PlaygroundWordleModal from './PlaygroundWordleModal.vue';
import { usePlaygroundStreak } from '../../composables/usePlaygroundStreak';
import { usePlaygroundWordle } from '../../composables/usePlaygroundWordle';

const auth = useAuthStore();
const toast = useToastStore();
const notificationStore = useNotificationStore();
const playgroundUi = usePlaygroundUiStore();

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

const streakState = usePlaygroundStreak();
const wordleState = usePlaygroundWordle();

const feed = reactive(feedState);
const comments = reactive(commentsState);
const friends = reactive(friendsState);
const inbox = reactive(inboxState);
const streak = reactive(streakState.state);
const wordle = reactive(wordleState);
const showWordle = ref(false);

const lightboxUrl = ref('');
const showUserModal = ref(false);
const userModalId = ref(null);

const view = computed(() => playgroundUi.activeView);

const friendSnapshot = () => ({
  friends: friendsState.friendsData.friends,
  incomingRequests: friendsState.friendsData.incomingRequests,
  outgoingRequests: friendsState.friendsData.outgoingRequests,
});

const berandaEmptyMessage = computed(() => {
  if (feed.feedFilter === 'mine') return 'Anda belum memiliki postingan di Playground.';
  if (feed.feedFilter === 'friends') return 'Belum ada postingan dari Anda maupun teman mutual Anda.';
  return 'Belum ada postingan. Jadilah yang pertama berbagi di Playground!';
});

const handleSelectFilter = (mode) => feedState.setFeedFilter(mode);

const syncFeedWithView = async (targetView) => {
  const targetFilter = targetView === 'profile' ? 'mine' : 'all';
  if (feedState.feedFilter.value !== targetFilter) {
    feedState.feedFilter.value = targetFilter;
    await feedState.loadPosts(true);
  }
};

const handleAuthenticated = async () => {
  await Promise.all([feedState.loadPosts(true), friendsState.loadFriends(true)]);
  await syncFeedWithView(playgroundUi.activeView);
  notifications.seed(feedState.posts.value, friendSnapshot());
  notifications.start();
  streakState.load();
};

const handleLogout = async () => {
  await auth.logout();
  notifications.clearUi();
  streakState.reset();
  wordleState.reset();
  inboxState.reset();
  feedState.clearPrivateMediaCache();
  feedState.feedFilter.value = 'all';
  friendsState.reset();
  commentsState.reset();
  playgroundUi.setView('beranda');
  await feedState.loadPosts(true);
  toast.showToast('Anda telah keluar.');
  await nextTick();
};

async function handleAccountClosed() {
  notifications.clearUi();
  streakState.reset();
  wordleState.reset();
  inboxState.reset();
  feedState.clearPrivateMediaCache();
  feedState.feedFilter.value = 'all';
  friendsState.reset();
  commentsState.reset();
  playgroundUi.setView('beranda');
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
    playgroundUi.setView('teman');
    window.scrollTo({ top: 0, behavior: 'smooth' });
    return;
  }
  if (!item.postId) return;
  playgroundUi.setView('beranda');
  if (feedState.feedFilter.value !== 'all') {
    feedState.feedFilter.value = 'all';
    await feedState.loadPosts(true);
  }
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

watch(
  () => playgroundUi.requestState,
  async (req) => {
    if (!req) return;
    const { type } = req;
    const scrollTop = () => window.scrollTo({ top: 0, behavior: 'smooth' });

    if (type === 'beranda') {
      playgroundUi.setView('beranda');
      await syncFeedWithView('beranda');
      scrollTop();
    } else if (type === 'profile') {
      playgroundUi.setView('profile');
      if (auth.user) await syncFeedWithView('profile');
      scrollTop();
    } else if (type === 'inbox') {
      playgroundUi.setView('inbox');
      if (auth.user) await inboxState.openInbox();
      scrollTop();
    } else if (type === 'teman') {
      playgroundUi.setView('teman');
      if (auth.user) friendsState.loadFriends(true);
      scrollTop();
    } else if (type === 'notif') {
      playgroundUi.setView('notif');
      scrollTop();
    }
    playgroundUi.clearRequest();
  },
);

watch(
  () => inboxState.open.value,
  (open) => {
    if (!open && playgroundUi.activeView === 'inbox') playgroundUi.setView('beranda');
  },
);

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

const openWordle = () => {
  showWordle.value = true;
  wordleState.load();
};

const closeWordle = () => {
  showWordle.value = false;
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

onMounted(async () => {
  await auth.fetchConfigAndSession();
  await feedState.loadPosts(true);
  if (auth.user) {
    await friendsState.loadFriends(true);
  }
  await nextTick();
  feedState.startAutoRefresh();
  document.addEventListener('visibilitychange', handleVisibilityChange);
  document.addEventListener('pointerdown', notificationStore.unlockAudio, { passive: true });
  document.addEventListener('keydown', notificationStore.unlockAudio);
  if (auth.user) {
    notifications.seed(feedState.posts.value, friendSnapshot());
    notifications.start();
    streakState.load();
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
});
</script>

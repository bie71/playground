import { computed, reactive, ref } from 'vue';
import { useAuthStore } from '../stores/auth';
import { useToastStore } from '../stores/toast';
import { API_BASE } from '../stores/siteNav';
import { AUTO_REFRESH_MS, FEED_PAGE_LIMIT } from '../constants/playground';
import {
  authHeaders,
  formatVisibilityLabel,
  isPrivateMediaUrl,
} from '../utils/playground';
import { fireConfetti } from '../utils/confetti';

export const usePlaygroundFeed = ({
  openComments = {},
  editingCommentId = ref(null),
  fetchComments = async () => {},
  onOwnPostChanged = () => {},
  isComposerBusy = () => false,
} = {}) => {
  const auth = useAuthStore();
  const toast = useToastStore();

  const posts = ref([]);
  const pendingNewPosts = ref([]);
  const nextCursor = ref(null);
  const loadingFeed = ref(false);
  const loadingMore = ref(false);
  const autoRefreshEnabled = ref(true);
  const feedFilter = ref('all');
  const updatingVisibilityId = ref(null);

  const privateMediaUrls = reactive({});
  const privateMediaLoading = reactive({});

  let autoRefreshTimer = null;
  let bgRefreshing = false;

  const resolvePostImageSrc = (post) => {
    if (!post?.media_url) return '';
    if (isPrivateMediaUrl(post.media_url)) {
      return privateMediaUrls[post.media_file_id] || '';
    }
    return post.media_url;
  };

  const clearPrivateMediaCache = () => {
    Object.keys(privateMediaUrls).forEach((fid) => {
      URL.revokeObjectURL(privateMediaUrls[fid]);
      delete privateMediaUrls[fid];
    });
    Object.keys(privateMediaLoading).forEach((fid) => {
      delete privateMediaLoading[fid];
    });
  };

  const ensurePrivateMediaForPosts = async (postList) => {
    if (!auth.token || !Array.isArray(postList)) return;
    for (const post of postList) {
      if (!post?.media_url || !post.media_file_id || !isPrivateMediaUrl(post.media_url)) continue;
      const fid = post.media_file_id;
      if (privateMediaUrls[fid] || privateMediaLoading[fid]) continue;
      privateMediaLoading[fid] = true;
      fetch(post.media_url, { headers: authHeaders(auth.token) })
        .then(async (res) => {
          if (!res.ok) throw new Error(`HTTP ${res.status}`);
          const blob = await res.blob();
          privateMediaUrls[fid] = URL.createObjectURL(blob);
        })
        .catch(() => {})
        .finally(() => {
          privateMediaLoading[fid] = false;
        });
    }
  };

  const loadPosts = async (reset = true) => {
    if (!reset && (loadingMore.value || loadingFeed.value || !nextCursor.value)) return;
    if (reset) {
      loadingFeed.value = true;
      pendingNewPosts.value = [];
    } else {
      loadingMore.value = true;
    }
    try {
      const params = new URLSearchParams({ limit: String(FEED_PAGE_LIMIT), filter: feedFilter.value });
      if (!reset && nextCursor.value) {
        params.set('cursor', String(nextCursor.value));
      }
      const res = await fetch(`${API_BASE}/v1/playground/posts?${params.toString()}`, {
        headers: authHeaders(auth.token),
      });
      if (!res.ok) throw new Error(`HTTP ${res.status}`);
      const data = await res.json();
      if (reset) {
        posts.value = data.items || [];
      } else {
        const existingIds = new Set(posts.value.map((p) => p.id));
        const freshBatch = (data.items || []).filter((p) => !existingIds.has(p.id));
        posts.value = [...posts.value, ...freshBatch];
      }
      nextCursor.value = data.next_cursor || null;
      ensurePrivateMediaForPosts(posts.value);
    } catch {
      toast.showToast('Gagal memuat feed Playground.');
    } finally {
      loadingFeed.value = false;
      loadingMore.value = false;
    }
  };

  const prependPost = (post) => {
    if (!post) return;
    posts.value = [post, ...posts.value];
    ensurePrivateMediaForPosts([post]);
  };

  const setFeedFilter = async (mode) => {
    if (feedFilter.value === mode) return;
    feedFilter.value = mode;
    await loadPosts(true);
  };

  const isUserBusyInFeed = () => {
    if (editingCommentId.value !== null || isComposerBusy()) return true;
    const activeTag = document.activeElement?.tagName;
    return activeTag === 'INPUT' || activeTag === 'TEXTAREA';
  };

  const applyPendingNewPosts = () => {
    if (pendingNewPosts.value.length === 0) return;
    const existingIds = new Set(posts.value.map((p) => p.id));
    const toInsert = pendingNewPosts.value.filter((p) => !existingIds.has(p.id));
    if (toInsert.length > 0) {
      posts.value = [...toInsert, ...posts.value];
    }
    pendingNewPosts.value = [];
    window.scrollTo({ top: 0, behavior: 'smooth' });
  };

  const refreshFeedBackground = async () => {
    if (
      !autoRefreshEnabled.value ||
      bgRefreshing ||
      loadingFeed.value ||
      document.visibilityState !== 'visible'
    ) {
      return;
    }
    bgRefreshing = true;
    try {
      const params = new URLSearchParams({ limit: String(FEED_PAGE_LIMIT), filter: feedFilter.value });
      const res = await fetch(`${API_BASE}/v1/playground/posts?${params.toString()}`, {
        headers: authHeaders(auth.token),
      });
      if (!res.ok) return;
      const data = await res.json();
      const latest = data.items || [];

      if (posts.value.length === 0) {
        posts.value = latest;
        nextCursor.value = data.next_cursor || null;
        ensurePrivateMediaForPosts(posts.value);
        return;
      }

      const latestById = new Map(latest.map((p) => [p.id, p]));
      const minLatestId = latest.length > 0 ? Math.min(...latest.map((p) => p.id)) : 0;

      const updatedList = [];
      for (const existing of posts.value) {
        const fresh = latestById.get(existing.id);
        if (fresh) {
          const commentsChanged = existing.comments_count !== fresh.comments_count;
          existing.reactions_count = fresh.reactions_count;
          existing.reactions_breakdown = fresh.reactions_breakdown;
          existing.viewer_reaction = fresh.viewer_reaction;
          existing.comments_count = fresh.comments_count;
          existing.visibility = fresh.visibility;
          existing.media_url = fresh.media_url;
          if (commentsChanged && openComments[existing.id] && editingCommentId.value === null) {
            fetchComments(existing);
          }
          updatedList.push(existing);
        } else if (existing.id < minLatestId || latest.length === 0) {
          updatedList.push(existing);
        }
      }
      posts.value = updatedList;

      const existingIds = new Set(posts.value.map((p) => p.id));
      const maxKnownId = posts.value.reduce((m, p) => Math.max(m, p.id), 0);
      const newer = latest.filter((p) => p.id > maxKnownId && !existingIds.has(p.id));

      if (newer.length > 0) {
        const nearTop = (window.scrollY || 0) < 140;
        if (nearTop && !isUserBusyInFeed()) {
          posts.value = [...newer, ...posts.value];
          pendingNewPosts.value = [];
        } else {
          const pendingIds = new Set(pendingNewPosts.value.map((p) => p.id));
          const mergedPending = [
            ...newer.filter((p) => !pendingIds.has(p.id)),
            ...pendingNewPosts.value,
          ].sort((a, b) => b.id - a.id);
          pendingNewPosts.value = mergedPending;
        }
      }
      ensurePrivateMediaForPosts(posts.value);
    } catch {
      // Silent background refresh failure
    } finally {
      bgRefreshing = false;
    }
  };

  const stopAutoRefresh = () => {
    if (autoRefreshTimer) {
      clearInterval(autoRefreshTimer);
      autoRefreshTimer = null;
    }
  };

  const startAutoRefresh = () => {
    stopAutoRefresh();
    if (!autoRefreshEnabled.value) return;
    autoRefreshTimer = setInterval(refreshFeedBackground, AUTO_REFRESH_MS);
  };

  const toggleAutoRefresh = () => {
    autoRefreshEnabled.value = !autoRefreshEnabled.value;
    if (autoRefreshEnabled.value) {
      startAutoRefresh();
      refreshFeedBackground();
      toast.showToast('Auto-refresh feed aktif (setiap 20 detik).');
    } else {
      stopAutoRefresh();
      toast.showToast('Auto-refresh feed dijeda.');
    }
  };

  const changePostVisibility = async (post, newVisibility) => {
    if (!auth.user || post.visibility === newVisibility || updatingVisibilityId.value === post.id) return;
    updatingVisibilityId.value = post.id;
    try {
      const res = await fetch(`${API_BASE}/v1/playground/posts/${post.id}`, {
        method: 'PATCH',
        headers: {
          'Content-Type': 'application/json',
          ...authHeaders(auth.token),
        },
        body: JSON.stringify({ visibility: newVisibility }),
      });
      const data = await res.json().catch(() => ({}));
      if (!res.ok) throw new Error(data.error || `HTTP ${res.status}`);
      post.visibility = data.visibility || newVisibility;
      if ('media_url' in data) {
        post.media_url = data.media_url;
      }
      ensurePrivateMediaForPosts([post]);
      toast.showToast(`Privasi diubah menjadi ${formatVisibilityLabel(post.visibility)}.`);
    } catch (err) {
      toast.showToast(err.message || 'Gagal mengubah privasi postingan.');
    } finally {
      updatingVisibilityId.value = null;
    }
  };

  const deletePost = async (post) => {
    if (!window.confirm('Hapus postingan ini?')) return;
    try {
      const res = await fetch(`${API_BASE}/v1/playground/posts/${post.id}`, {
        method: 'DELETE',
        headers: authHeaders(auth.token),
      });
      if (!res.ok && res.status !== 204) {
        const data = await res.json().catch(() => ({}));
        throw new Error(data.error || `HTTP ${res.status}`);
      }
      posts.value = posts.value.filter((p) => p.id !== post.id);
      toast.showToast('Postingan dihapus.');
    } catch (err) {
      toast.showToast(err.message || 'Gagal menghapus postingan.');
    }
  };

  const reactToPost = async (post, reactionType) => {
    if (!auth.user) {
      toast.showToast('Masuk ke akun terlebih dahulu untuk memberi reaction.');
      document.getElementById('playground-auth')?.scrollIntoView({ behavior: 'smooth' });
      return;
    }
    try {
      const res = await fetch(`${API_BASE}/v1/playground/posts/${post.id}/react`, {
        method: 'POST',
        headers: {
          'Content-Type': 'application/json',
          ...authHeaders(auth.token),
        },
        body: JSON.stringify({ reaction_type: reactionType }),
      });
      const data = await res.json().catch(() => ({}));
      if (!res.ok) throw new Error(data.error || `HTTP ${res.status}`);
      post.viewer_reaction = data.viewer_reaction || null;
      post.reactions_count = data.reactions_count ?? post.reactions_count;
      post.reactions_breakdown = data.reactions_breakdown || post.reactions_breakdown;
      onOwnPostChanged(post);
      // Confetti only when the viewer ADDS a new reaction (not when toggling off).
      if (data.viewer_reaction) fireConfetti({ count: 24, spread: 0.8, y: 0.55 });
    } catch (err) {
      toast.showToast(err.message || 'Gagal menyimpan reaction.');
    }
  };

  const syncAuthor = (updatedUser) => {
    if (!updatedUser) return;
    for (const post of [...posts.value, ...pendingNewPosts.value]) {
      if (post.author?.id === updatedUser.id) {
        post.author.name = updatedUser.name;
        post.author.avatar_url = updatedUser.avatar_url;
        if (updatedUser.email) post.author.email = updatedUser.email;
      }
    }
  };

  return {
    posts,
    pendingNewPosts,
    nextCursor,
    loadingFeed,
    loadingMore,
    autoRefreshEnabled,
    feedFilter,
    updatingVisibilityId,
    resolvePostImageSrc,
    clearPrivateMediaCache,
    ensurePrivateMediaForPosts,
    loadPosts,
    prependPost,
    setFeedFilter,
    applyPendingNewPosts,
    refreshFeedBackground,
    startAutoRefresh,
    stopAutoRefresh,
    toggleAutoRefresh,
    changePostVisibility,
    deletePost,
    reactToPost,
    syncAuthor,
  };
};

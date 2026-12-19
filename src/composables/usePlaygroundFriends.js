import { computed, reactive, ref, watch } from 'vue';
import { useAuthStore } from '../stores/auth';
import { useToastStore } from '../stores/toast';
import { API_BASE } from '../stores/siteNav';
import { DISCOVER_PAGE_LIMIT, FRIENDS_PAGE_LIMIT } from '../constants/playground';
import { authHeaders } from '../utils/playground';

export const usePlaygroundFriends = ({
  onFriendsSynced = () => {},
  reloadFeed = async () => {},
} = {}) => {
  const auth = useAuthStore();
  const toast = useToastStore();

  const friendsTab = ref('friends');
  const friendsLoading = ref(false);
  const friendsLoadingMore = ref(false);
  const friendsNextCursor = ref(null);
  const friendsHasMore = ref(false);
  const friendBusyId = ref(null);
  const friendsData = reactive({
    friends: [],
    incomingRequests: [],
    outgoingRequests: [],
  });
  const discoverQuery = ref('');
  const discoverLoading = ref(false);
  const discoverLoadingMore = ref(false);
  const discoverNextCursor = ref(null);
  const discoverHasMore = ref(false);
  const discoverUsersList = ref([]);
  const friendsShowAll = ref(false);
  const outgoingShowAll = ref(false);
  let discoverRequestSeq = 0;

  const visibleFriends = computed(() =>
    friendsShowAll.value ? friendsData.friends : friendsData.friends.slice(0, 3),
  );
  const visibleOutgoing = computed(() =>
    outgoingShowAll.value ? friendsData.outgoingRequests : friendsData.outgoingRequests.slice(0, 3),
  );

  watch(friendsTab, () => {
    friendsShowAll.value = false;
    outgoingShowAll.value = false;
  });

  const loadFriends = async (silent = false, append = false) => {
    if (!auth.user || !auth.token) {
      friendsShowAll.value = false;
      outgoingShowAll.value = false;
      friendsNextCursor.value = null;
      friendsHasMore.value = false;
      friendsData.friends = [];
      friendsData.incomingRequests = [];
      friendsData.outgoingRequests = [];
      return;
    }
    if (append && (!friendsNextCursor.value || friendsLoadingMore.value || friendsLoading.value)) return;
    if (!append) {
      friendsShowAll.value = false;
      outgoingShowAll.value = false;
      friendsLoading.value = true;
    } else {
      friendsLoadingMore.value = true;
    }
    try {
      const params = new URLSearchParams({ limit: String(FRIENDS_PAGE_LIMIT) });
      if (append && friendsNextCursor.value) {
        params.set('cursor', String(friendsNextCursor.value));
      }
      const res = await fetch(`${API_BASE}/v1/playground/friends?${params.toString()}`, {
        headers: authHeaders(auth.token),
      });
      if (!res.ok) throw new Error(`HTTP ${res.status}`);
      const data = await res.json();
      if (append) {
        const mergeById = (existing, incoming) => {
          const seen = new Set(existing.map((item) => item.id));
          return [...existing, ...(incoming || []).filter((item) => !seen.has(item.id))];
        };
        friendsData.friends = mergeById(friendsData.friends, data.friends);
        friendsData.incomingRequests = mergeById(friendsData.incomingRequests, data.incoming_requests);
        friendsData.outgoingRequests = mergeById(friendsData.outgoingRequests, data.outgoing_requests);
      } else {
        friendsData.friends = data.friends || [];
        friendsData.incomingRequests = data.incoming_requests || [];
        friendsData.outgoingRequests = data.outgoing_requests || [];
      }
      friendsNextCursor.value = data.next_cursor || null;
      friendsHasMore.value = Boolean(data.has_more && data.next_cursor);
      onFriendsSynced({
        friends: friendsData.friends,
        incomingRequests: friendsData.incomingRequests,
        outgoingRequests: friendsData.outgoingRequests,
      });
    } catch {
      if (!silent) toast.showToast('Gagal memuat daftar teman.');
    } finally {
      friendsLoading.value = false;
      friendsLoadingMore.value = false;
    }
  };

  const fetchDiscoverUsers = async (append = false) => {
    if (!auth.user || !auth.token) return;
    if (append && (!discoverNextCursor.value || discoverLoadingMore.value || discoverLoading.value)) return;
    const seq = ++discoverRequestSeq;
    if (append) {
      discoverLoadingMore.value = true;
    } else {
      discoverLoading.value = true;
    }
    try {
      const params = new URLSearchParams({ limit: String(DISCOVER_PAGE_LIMIT) });
      if (discoverQuery.value.trim()) {
        params.set('q', discoverQuery.value.trim());
      }
      if (append && discoverNextCursor.value) {
        params.set('cursor', String(discoverNextCursor.value));
      }
      const res = await fetch(`${API_BASE}/v1/playground/friends/discover?${params.toString()}`, {
        headers: authHeaders(auth.token),
      });
      if (!res.ok) throw new Error(`HTTP ${res.status}`);
      const data = await res.json();
      if (seq !== discoverRequestSeq) return;
      if (append) {
        const seen = new Set(discoverUsersList.value.map((u) => u.id));
        const fresh = (data.items || []).filter((u) => !seen.has(u.id));
        discoverUsersList.value = [...discoverUsersList.value, ...fresh];
      } else {
        discoverUsersList.value = data.items || [];
      }
      discoverNextCursor.value = data.next_cursor || null;
      discoverHasMore.value = Boolean(data.has_more && data.next_cursor);
    } catch {
      if (seq !== discoverRequestSeq) return;
      toast.showToast('Gagal mencari pengguna.');
    } finally {
      if (seq === discoverRequestSeq) {
        discoverLoading.value = false;
        discoverLoadingMore.value = false;
      }
    }
  };

  const searchDiscoverUsers = () => fetchDiscoverUsers(false);
  const loadMoreDiscoverUsers = () => fetchDiscoverUsers(true);

  const openDiscoverTab = () => {
    friendsTab.value = 'discover';
    if (discoverUsersList.value.length === 0) {
      searchDiscoverUsers();
    }
  };

  const sendFriendRequest = async (targetUser) => {
    if (!auth.user || friendBusyId.value) return;
    friendBusyId.value = targetUser.id;
    try {
      const res = await fetch(`${API_BASE}/v1/playground/friends/request`, {
        method: 'POST',
        headers: {
          'Content-Type': 'application/json',
          ...authHeaders(auth.token),
        },
        body: JSON.stringify({ user_id: targetUser.id }),
      });
      const data = await res.json().catch(() => ({}));
      if (!res.ok) throw new Error(data.error || `HTTP ${res.status}`);
      toast.showToast(
        data.status === 'accepted'
          ? `Sekarang berteman mutual dengan ${targetUser.name}!`
          : `Permintaan teman dikirim ke ${targetUser.name}.`
      );
      await loadFriends(true);
      await searchDiscoverUsers();
      if (data.status === 'accepted') await reloadFeed();
    } catch (err) {
      toast.showToast(err.message || 'Gagal mengirim permintaan teman.');
    } finally {
      friendBusyId.value = null;
    }
  };

  const acceptFriendRequest = async (targetUser) => {
    if (!auth.user || friendBusyId.value) return;
    friendBusyId.value = targetUser.id;
    try {
      const res = await fetch(`${API_BASE}/v1/playground/friends/${targetUser.id}/accept`, {
        method: 'POST',
        headers: authHeaders(auth.token),
      });
      const data = await res.json().catch(() => ({}));
      if (!res.ok) throw new Error(data.error || `HTTP ${res.status}`);
      toast.showToast(`Sekarang berteman mutual dengan ${targetUser.name}!`);
      await loadFriends(true);
      if (friendsTab.value === 'discover') await searchDiscoverUsers();
      await reloadFeed();
    } catch (err) {
      toast.showToast(err.message || 'Gagal menerima permintaan teman.');
    } finally {
      friendBusyId.value = null;
    }
  };

  const removeFriend = async (targetUser, confirmMsg = '') => {
    if (!auth.user || friendBusyId.value) return;
    if (confirmMsg && !window.confirm(confirmMsg)) return;
    friendBusyId.value = targetUser.id;
    try {
      const res = await fetch(`${API_BASE}/v1/playground/friends/${targetUser.id}`, {
        method: 'DELETE',
        headers: authHeaders(auth.token),
      });
      if (!res.ok && res.status !== 204) {
        const data = await res.json().catch(() => ({}));
        throw new Error(data.error || `HTTP ${res.status}`);
      }
      toast.showToast('Relasi pertemanan diperbarui.');
      await loadFriends(true);
      if (friendsTab.value === 'discover') await searchDiscoverUsers();
      await reloadFeed();
    } catch (err) {
      toast.showToast(err.message || 'Gagal memperbarui pertemanan.');
    } finally {
      friendBusyId.value = null;
    }
  };

  const refreshDiscoverIfOpen = async () => {
    if (friendsTab.value === 'discover') await searchDiscoverUsers();
  };

  const reset = () => {
    friendsTab.value = 'friends';
    friendsLoading.value = false;
    friendsLoadingMore.value = false;
    friendsNextCursor.value = null;
    friendsHasMore.value = false;
    friendBusyId.value = null;
    friendsData.friends = [];
    friendsData.incomingRequests = [];
    friendsData.outgoingRequests = [];
    discoverQuery.value = '';
    discoverLoading.value = false;
    discoverLoadingMore.value = false;
    discoverNextCursor.value = null;
    discoverHasMore.value = false;
    discoverUsersList.value = [];
    friendsShowAll.value = false;
    outgoingShowAll.value = false;
    discoverRequestSeq += 1;
  };

  return {
    friendsTab,
    friendsLoading,
    friendsLoadingMore,
    friendsNextCursor,
    friendsHasMore,
    friendBusyId,
    friendsData,
    discoverQuery,
    discoverLoading,
    discoverLoadingMore,
    discoverNextCursor,
    discoverHasMore,
    discoverUsersList,
    friendsShowAll,
    outgoingShowAll,
    visibleFriends,
    visibleOutgoing,
    loadFriends,
    searchDiscoverUsers,
    loadMoreDiscoverUsers,
    openDiscoverTab,
    sendFriendRequest,
    acceptFriendRequest,
    removeFriend,
    refreshDiscoverIfOpen,
    reset,
  };
};

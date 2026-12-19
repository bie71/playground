import { useAuthStore } from '../stores/auth';
import { useToastStore } from '../stores/toast';
import { useNotificationStore } from '../stores/notifications';
import { API_BASE } from '../stores/siteNav';
import { NOTIFICATION_POLL_MS, REACTIONS } from '../constants/playground';
import { authHeaders, postSnippet } from '../utils/playground';

export const usePlaygroundNotifications = () => {
  const auth = useAuthStore();
  const toast = useToastStore();
  const notificationStore = useNotificationStore();

  let timer = null;
  let polling = false;
  const state = {
    seeded: false,
    userId: null,
    maxPostId: 0,
    ownPosts: new Map(),
    incomingRequestIds: new Set(),
    outgoingRequestIds: new Set(),
    friendIds: new Set(),
    inboxSeeded: false,
    lastInboxMessageId: 0,
  };

  const resetState = () => {
    state.seeded = false;
    state.userId = null;
    state.maxPostId = 0;
    state.ownPosts = new Map();
    state.incomingRequestIds = new Set();
    state.outgoingRequestIds = new Set();
    state.friendIds = new Set();
    state.inboxSeeded = false;
    state.lastInboxMessageId = 0;
  };

  const ownPostSnapshot = (post) => ({
    commentsCount: post.comments_count || 0,
    reactionsCount: post.reactions_count || 0,
    breakdown: { ...(post.reactions_breakdown || {}) },
    knownCommentFloor: 0,
  });

  const updateOwnPostSnapshot = (post) => {
    if (!state.seeded || !auth.user || post?.author?.id !== auth.user.id) return;
    const prev = state.ownPosts.get(post.id);
    state.ownPosts.set(post.id, {
      commentsCount: post.comments_count || 0,
      reactionsCount: post.reactions_count || 0,
      breakdown: { ...(post.reactions_breakdown || {}) },
      knownCommentFloor: prev?.knownCommentFloor || 0,
    });
  };

  const syncFriends = (friends = {}) => {
    if (!state.seeded) return;
    state.incomingRequestIds = new Set(
      (friends.incomingRequests || []).map((u) => u.id),
    );
    state.outgoingRequestIds = new Set(
      (friends.outgoingRequests || []).map((u) => u.id),
    );
    state.friendIds = new Set((friends.friends || []).map((u) => u.id));
  };

  const seed = (postList = [], friends = {}) => {
    if (!auth.user) {
      resetState();
      return;
    }
    state.seeded = true;
    state.userId = auth.user.id;
    state.maxPostId = postList.reduce((m, p) => Math.max(m, p.id || 0), 0);
    state.ownPosts = new Map();
    for (const post of postList) {
      if (post.author?.id === auth.user.id) {
        state.ownPosts.set(post.id, ownPostSnapshot(post));
      }
    }
    syncFriends(friends);
  };

  const detectNewComments = async (post, prev) => {
    const delta = (post.comments_count || 0) - (prev.commentsCount || 0);
    if (delta <= 0) return { notifications: [], floor: prev.knownCommentFloor || 0 };
    let list = [];
    try {
      const res = await fetch(
        `${API_BASE}/v1/playground/posts/${post.id}/comments?limit=200`,
        { headers: authHeaders(auth.token) },
      );
      if (!res.ok) return { notifications: [], floor: prev.knownCommentFloor || 0 };
      const data = await res.json();
      list = data.items || [];
    } catch {
      return { notifications: [], floor: prev.knownCommentFloor || 0 };
    }
    const floor = prev.knownCommentFloor || 0;
    const maxId = list.reduce((m, c) => Math.max(m, c.id || 0), floor);
    let fresh =
      floor > 0
        ? list.filter((c) => (c.id || 0) > floor && c.author?.id !== auth.user?.id)
        : list.slice(-delta).filter((c) => c.author?.id !== auth.user?.id);
    // ponytail: only latest 200 comments scanned; add cursor scan if comment volume grows.
    fresh = fresh.slice(-5);
    const notifications = fresh.map((c) => ({
      key: `comment:${c.id}`,
      type: 'comment',
      title: `${c.author?.name || 'Pengguna'} mengomentari postingan Anda`,
      body: (c.content_text || '').slice(0, 90),
      postId: post.id,
      actor: c.author || null,
    }));
    return { notifications, floor: maxId };
  };

  const detectReactionNotifications = (post, prev) => {
    const out = [];
    for (const r of REACTIONS) {
      const before = prev.breakdown?.[r.id] || 0;
      const after = post.reactions_breakdown?.[r.id] || 0;
      if (after > before) {
        out.push({
          key: `reaction:${post.id}:${r.id}:${after}:${post.reactions_count || 0}:${Date.now()}`,
          type: 'reaction',
          title: `Seseorang memberi ${r.emoji} ${r.label} pada postingan Anda`,
          body: postSnippet(post),
          postId: post.id,
        });
      }
    }
    return out;
  };

  const poll = async () => {
    if (
      !auth.user ||
      !auth.token ||
      polling ||
      document.visibilityState !== 'visible'
    ) {
      return;
    }
    polling = true;
    try {
      const headers = authHeaders(auth.token);
      const [postsRes, friendsRes, inboxRes] = await Promise.all([
        fetch(`${API_BASE}/v1/playground/posts?limit=10&filter=all`, { headers }),
        fetch(`${API_BASE}/v1/playground/friends?limit=100`, { headers }),
        fetch(`${API_BASE}/v1/playground/inbox/unread`, { headers }),
      ]);
      if (!auth.user || !auth.token || state.userId !== auth.user.id) return;
      if (!postsRes.ok && !friendsRes.ok) return;
      const latest = postsRes.ok ? (await postsRes.json()).items || [] : null;
      const friends = friendsRes.ok ? await friendsRes.json() : null;

      if (!state.seeded) {
        seed(
          latest || [],
          friends
            ? {
                friends: friends.friends || [],
                incomingRequests: friends.incoming_requests || [],
                outgoingRequests: friends.outgoing_requests || [],
              }
            : {},
        );
      }

      const notifications = [];
      if (latest) {
        const oldMax = state.maxPostId;
        const newPosts = latest
          .filter((p) => (p.id || 0) > oldMax && p.author?.id !== auth.user.id)
          .sort((a, b) => (b.id || 0) - (a.id || 0));
        for (const p of newPosts) {
          notifications.push({
            key: `post:${p.id}`,
            type: 'new_post',
            title: `${p.author?.name || 'Pengguna'} membuat postingan baru`,
            body: postSnippet(p),
            postId: p.id,
            actor: p.author || null,
          });
        }

        for (const post of latest) {
          if (post.author?.id !== auth.user.id) continue;
          const prev = state.ownPosts.get(post.id);
          let nextFloor = prev?.knownCommentFloor || 0;
          if (prev) {
            if ((post.comments_count || 0) > (prev.commentsCount || 0)) {
              const result = await detectNewComments(post, prev);
              nextFloor = result.floor;
              notifications.push(...result.notifications);
            }
            notifications.push(...detectReactionNotifications(post, prev));
          }
          state.ownPosts.set(post.id, {
            commentsCount: post.comments_count || 0,
            reactionsCount: post.reactions_count || 0,
            breakdown: { ...(post.reactions_breakdown || {}) },
            knownCommentFloor: nextFloor,
          });
        }
        state.maxPostId = latest.reduce((m, p) => Math.max(m, p.id || 0), oldMax);
      }

      if (friends) {
        const incoming = friends.incoming_requests || [];
        for (const u of incoming) {
          if (state.incomingRequestIds.has(u.id)) continue;
          notifications.push({
            key: `friend_request:${u.id}:${u.since || ''}`,
            type: 'friend_request',
            title: `${u.name} mengirim permintaan pertemanan`,
            body: 'Buka daftar pertemanan untuk menerima atau menolak.',
            actor: { id: u.id, name: u.name, avatar_url: u.avatar_url },
          });
        }
        const accepted = (friends.friends || []).filter(
          (u) => !state.friendIds.has(u.id) && state.outgoingRequestIds.has(u.id),
        );
        for (const u of accepted) {
          notifications.push({
            key: `friend_accept:${u.id}:${u.since || ''}`,
            type: 'friend_accept',
            title: `${u.name} menerima permintaan pertemanan Anda`,
            body: 'Sekarang kalian berteman mutual.',
            actor: { id: u.id, name: u.name, avatar_url: u.avatar_url },
          });
        }
        syncFriends({
          friends: friends.friends || [],
          incomingRequests: incoming,
          outgoingRequests: friends.outgoing_requests || [],
        });
      }

      if (inboxRes.ok) {
        const inboxData = await inboxRes.json().catch(() => ({}));
        notificationStore.setInboxUnread(Number(inboxData.unread_total || 0));
        const latest = inboxData.latest;
        if (latest) {
          if (!state.inboxSeeded) {
            state.inboxSeeded = true;
            state.lastInboxMessageId = latest.id || 0;
          } else if ((latest.id || 0) > state.lastInboxMessageId) {
            state.lastInboxMessageId = latest.id;
            if (!latest.is_read) {
              notifications.push({
                key: `inbox:${latest.id}`,
                type: 'inbox_message',
                title: `${latest.sender_name || 'Pengguna'} mengirim pesan`,
                body: latest.preview || 'Pesan baru di Inbox',
                conversationId: latest.conversation_id || null,
                actor: {
                  id: latest.sender_id,
                  name: latest.sender_name || 'Pengguna',
                  avatar_url: latest.sender_avatar_url || '',
                },
              });
            }
          }
        }
      }

      if (notifications.length > 0) {
        const added = notificationStore.addNotifications(notifications);
        if (added.length > 0) {
          const first = added[0];
          toast.showToast(first.body ? `${first.title}: ${first.body}` : first.title);
        }
      }
    } catch {
      // Silent notification poll failure
    } finally {
      polling = false;
    }
  };

  const start = () => {
    stop();
    if (!auth.user || !auth.token) return;
    timer = setInterval(poll, NOTIFICATION_POLL_MS);
    poll();
  };

  const stop = () => {
    if (timer) {
      clearInterval(timer);
      timer = null;
    }
  };

  const clearUi = () => {
    stop();
    resetState();
    notificationStore.clearNotifications();
  };

  return {
    updateOwnPostSnapshot,
    syncFriends,
    seed,
    start,
    stop,
    clearUi,
    poll,
  };
};

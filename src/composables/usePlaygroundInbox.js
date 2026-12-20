import { reactive, ref } from 'vue';
import { useAuthStore } from '../stores/auth';
import { useToastStore } from '../stores/toast';
import { useNotificationStore } from '../stores/notifications';
import { API_BASE } from '../stores/siteNav';
import { authHeaders } from '../utils/playground';

const INBOX_POLL_MS = 4000;
const MESSAGE_PAGE_LIMIT = 25;
const CONVERSATION_PAGE_LIMIT = 30;

const parseError = async (res, fallback) => {
  const data = await res.json().catch(() => ({}));
  return data.error || `${fallback} (HTTP ${res.status})`;
};

export const usePlaygroundInbox = () => {
  const auth = useAuthStore();
  const toast = useToastStore();
  const notificationStore = useNotificationStore();

  const open = ref(false);
  const conversations = ref([]);
  const conversationsLoading = ref(false);
  const conversationsLoadingMore = ref(false);
  const conversationsHasMore = ref(false);
  const conversationsCursor = ref(null);
  const conversationsError = ref('');
  const activeConversationId = ref(null);
  const activePeer = ref(null);
  const messages = ref([]);
  const messagesLoading = ref(false);
  const messagesLoadingOlder = ref(false);
  const messagesHasMore = ref(false);
  const messagesCursor = ref(null);
  const sendError = ref('');
  const sending = ref(false);
  const busyMessageId = ref(null);
  const mediaUrls = reactive({});

  const viewOnce = reactive({
    open: false,
    loading: false,
    error: '',
    url: '',
    messageId: null,
  });

  let timer = null;
  let pollBusy = false;
  let viewOnceSeq = 0;
  let messageSeq = 0;
  let conversationSeq = 0;
  const mediaInflight = new Map();

  const revokeAllMedia = () => {
    Object.keys(mediaUrls).forEach((key) => {
      URL.revokeObjectURL(mediaUrls[key]);
      delete mediaUrls[key];
    });
  };

  const dropMessageMedia = (id) => {
    if (mediaUrls[id]) {
      URL.revokeObjectURL(mediaUrls[id]);
      delete mediaUrls[id];
    }
  };

  const loadMessageMedia = async (msg) => {
    if (!msg || msg.is_deleted) {
      if (msg?.id) dropMessageMedia(msg.id);
      return;
    }
    if (!msg.media_url || msg.message_type !== 'image') return;
    if (mediaUrls[msg.id] || mediaInflight.has(msg.id)) return;
    mediaInflight.set(msg.id, true);
    try {
      const res = await fetch(msg.media_url, { headers: authHeaders(auth.token) });
      if (!res.ok) return;
      const blob = await res.blob();
      if (mediaUrls[msg.id]) return;
      mediaUrls[msg.id] = URL.createObjectURL(blob);
    } catch {
      // ponytail: image retry happens next time message list re-renders; add retry timer if needed.
    } finally {
      mediaInflight.delete(msg.id);
    }
  };

  const ensureMessageMedia = (items = []) => {
    items.forEach((msg) => {
      if (msg.message_type === 'image') loadMessageMedia(msg);
    });
  };

  const refreshInboxUnread = async () => {
    if (!auth.user || !auth.token) return;
    try {
      const res = await fetch(`${API_BASE}/v1/playground/inbox/unread`, {
        headers: authHeaders(auth.token),
      });
      if (!res.ok) return;
      const data = await res.json();
      notificationStore.setInboxUnread(Number(data.unread_total || 0));
    } catch {
      // ignore summary failure
    }
  };

  const loadConversations = async ({ append = false, silent = false } = {}) => {
    if (!auth.user || !auth.token) return;
    if (append && (!conversationsCursor.value || conversationsLoadingMore.value || conversationsLoading.value)) {
      return;
    }
    const seq = ++conversationSeq;
    if (append) {
      conversationsLoadingMore.value = true;
    } else if (!silent) {
      conversationsLoading.value = true;
    }
    if (!silent) conversationsError.value = '';
    try {
      const params = new URLSearchParams({ limit: String(CONVERSATION_PAGE_LIMIT) });
      if (append && conversationsCursor.value) params.set('cursor', conversationsCursor.value);
      const res = await fetch(`${API_BASE}/v1/playground/inbox/conversations?${params.toString()}`, {
        headers: authHeaders(auth.token),
      });
      if (!res.ok) throw new Error(await parseError(res, 'Gagal memuat percakapan'));
      const data = await res.json();
      if (seq !== conversationSeq) return;
      const incoming = Array.isArray(data.items) ? data.items : [];
      if (append) {
        const seen = new Set(conversations.value.map((c) => c.id));
        conversations.value = [...conversations.value, ...incoming.filter((c) => !seen.has(c.id))];
      } else {
        conversations.value = incoming;
      }
      conversationsCursor.value = data.next_cursor || null;
      conversationsHasMore.value = Boolean(data.has_more && data.next_cursor);
    } catch (err) {
      if (seq !== conversationSeq) return;
      if (!silent) conversationsError.value = err.message || 'Gagal memuat percakapan.';
    } finally {
      if (seq === conversationSeq) {
        conversationsLoading.value = false;
        conversationsLoadingMore.value = false;
      }
    }
  };

  const markConversationRead = async (conversationId) => {
    if (!conversationId || !auth.token) return;
    try {
      const res = await fetch(
        `${API_BASE}/v1/playground/inbox/conversations/${conversationId}/read`,
        { method: 'POST', headers: authHeaders(auth.token) },
      );
      if (!res.ok) return;
      const item = conversations.value.find((c) => c.id === conversationId);
      if (item) item.unread_count = 0;
      refreshInboxUnread();
    } catch {
      // ignore read failure
    }
  };

  const loadMessages = async (conversationId) => {
    if (!conversationId || !auth.token) return;
    const seq = ++messageSeq;
    messagesLoading.value = true;
    messages.value = [];
    messagesHasMore.value = false;
    messagesCursor.value = null;
    revokeAllMedia();
    try {
      const params = new URLSearchParams({ limit: String(MESSAGE_PAGE_LIMIT) });
      const res = await fetch(
        `${API_BASE}/v1/playground/inbox/conversations/${conversationId}/messages?${params.toString()}`,
        { headers: authHeaders(auth.token) },
      );
      if (!res.ok) throw new Error(await parseError(res, 'Gagal memuat pesan'));
      const data = await res.json();
      if (seq !== messageSeq) return;
      messages.value = Array.isArray(data.items) ? data.items : [];
      messagesCursor.value = data.next_cursor || null;
      messagesHasMore.value = Boolean(data.has_more && data.next_cursor);
      ensureMessageMedia(messages.value);
      markConversationRead(conversationId);
    } catch (err) {
      if (seq !== messageSeq) return;
      toast.showToast(err.message || 'Gagal memuat pesan.');
    } finally {
      if (seq === messageSeq) messagesLoading.value = false;
    }
  };

  const openConversation = async (conversation) => {
    if (!conversation?.id) return;
    if (activeConversationId.value === conversation.id && messages.value.length > 0) {
      return;
    }
    activeConversationId.value = conversation.id;
    activePeer.value = conversation.peer || null;
    await loadMessages(conversation.id);
  };

  const loadOlderMessages = async () => {
    const conversationId = activeConversationId.value;
    if (
      !conversationId ||
      !messagesCursor.value ||
      messagesLoadingOlder.value ||
      messagesLoading.value
    ) {
      return;
    }
    messagesLoadingOlder.value = true;
    try {
      const params = new URLSearchParams({
        limit: String(MESSAGE_PAGE_LIMIT),
        cursor: messagesCursor.value,
      });
      const res = await fetch(
        `${API_BASE}/v1/playground/inbox/conversations/${conversationId}/messages?${params.toString()}`,
        { headers: authHeaders(auth.token) },
      );
      if (!res.ok) throw new Error(await parseError(res, 'Gagal memuat pesan lama'));
      const data = await res.json();
      if (conversationId !== activeConversationId.value) return;
      const incoming = Array.isArray(data.items) ? data.items : [];
      const existingIds = new Set(messages.value.map((m) => m.id));
      const fresh = incoming.filter((m) => !existingIds.has(m.id));
      messages.value = [...fresh, ...messages.value];
      messagesCursor.value = data.next_cursor || null;
      messagesHasMore.value = Boolean(data.has_more && data.next_cursor);
      ensureMessageMedia(fresh);
    } catch (err) {
      toast.showToast(err.message || 'Gagal memuat pesan lama.');
    } finally {
      messagesLoadingOlder.value = false;
    }
  };

  const pollNewMessages = async () => {
    const conversationId = activeConversationId.value;
    if (
      !open.value ||
      !conversationId ||
      pollBusy ||
      document.visibilityState !== 'visible'
    ) {
      return;
    }
    pollBusy = true;
    try {
      const params = new URLSearchParams({ limit: String(MESSAGE_PAGE_LIMIT) });
      const res = await fetch(
        `${API_BASE}/v1/playground/inbox/conversations/${conversationId}/messages?${params.toString()}`,
        { headers: authHeaders(auth.token) },
      );
      if (!res.ok) return;
      const data = await res.json();
      if (conversationId !== activeConversationId.value) return;
      const incoming = Array.isArray(data.items) ? data.items : [];
      if (incoming.length === 0) return;
      const byId = new Map(messages.value.map((m) => [m.id, m]));
      let changed = false;
      incoming.forEach((m) => {
        const prev = byId.get(m.id);
        if (!prev || prev.content_text !== m.content_text || Boolean(prev.is_deleted) !== Boolean(m.is_deleted) || prev.edited_at !== m.edited_at || Boolean(prev.viewed) !== Boolean(m.viewed)) {
          changed = true;
        }
        if (m.is_deleted) dropMessageMedia(m.id);
        byId.set(m.id, m);
      });
      if (!changed) return;
      messages.value = [...byId.values()].sort((a, b) => a.id - b.id);
      ensureMessageMedia(incoming);
      markConversationRead(conversationId);
    } catch {
      // silent poll failure
    } finally {
      pollBusy = false;
    }
  };

  const startPolling = () => {
    stopPolling();
    timer = setInterval(pollNewMessages, INBOX_POLL_MS);
  };

  const stopPolling = () => {
    if (timer) {
      clearInterval(timer);
      timer = null;
    }
  };

  const openInbox = async () => {
    open.value = true;
    startPolling();
    await loadConversations({ silent: conversations.value.length > 0 });
  };

  const openInboxWithUser = async (userId) => {
    if (!userId || !auth.user || !auth.token) return;
    open.value = true;
    startPolling();
    try {
      const res = await fetch(`${API_BASE}/v1/playground/inbox/conversations`, {
        method: 'POST',
        headers: { 'Content-Type': 'application/json', ...authHeaders(auth.token) },
        body: JSON.stringify({ user_id: userId }),
      });
      if (!res.ok) throw new Error(await parseError(res, 'Gagal membuka chat'));
      const conversation = await res.json();
      const existing = conversations.value.find((c) => c.id === conversation.id);
      if (!existing) {
        conversations.value = [
          {
            ...conversation,
            unread_count: 0,
            last_message: null,
          },
          ...conversations.value,
        ];
      }
      await openConversation(existing || conversation);
    } catch (err) {
      toast.showToast(err.message || 'Gagal membuka percakapan.');
    }
  };

  const closeInbox = () => {
    open.value = false;
    stopPolling();
    closeViewOnce();
    activeConversationId.value = null;
    activePeer.value = null;
    messages.value = [];
    revokeAllMedia();
  };

  const sendMessage = async ({ messageType = 'text', text = '', file = null } = {}) => {
    const conversationId = activeConversationId.value;
    if (!conversationId || sending.value || !auth.token) return false;
    sendError.value = '';
    const formData = new FormData();
    formData.append('message_type', messageType);
    if (messageType === 'text') {
      formData.append('content_text', text);
    } else if (file) {
      formData.append('file', file, file.name);
    }
    sending.value = true;
    try {
      const res = await fetch(
        `${API_BASE}/v1/playground/inbox/conversations/${conversationId}/messages`,
        {
          method: 'POST',
          headers: authHeaders(auth.token),
          body: formData,
        },
      );
      if (!res.ok) throw new Error(await parseError(res, 'Gagal mengirim pesan'));
      const msg = await res.json();
      if (!messages.value.some((m) => m.id === msg.id)) {
        messages.value = [...messages.value, msg];
      }
      ensureMessageMedia([msg]);
      const item = conversations.value.find((c) => c.id === conversationId);
      if (item) {
        item.last_message = {
          id: msg.id,
          sender_id: msg.sender_id,
          message_type: msg.message_type,
          preview:
            msg.message_type === 'text'
              ? (msg.content_text || '').slice(0, 120)
              : msg.message_type === 'view_once'
                ? '📷 Foto sekali lihat'
                : '📷 Foto',
          viewed: false,
          created_at: msg.created_at,
        };
        item.last_message_at = msg.created_at;
        item.unread_count = 0;
      }
      return true;
    } catch (err) {
      sendError.value = err.message || 'Gagal mengirim pesan.';
      return false;
    } finally {
      sending.value = false;
    }
  };

  const editMessage = async (msg, contentText) => {
    if (!msg?.id || !auth.token || busyMessageId.value) return false;
    busyMessageId.value = msg.id;
    sendError.value = '';
    try {
      const res = await fetch(`${API_BASE}/v1/playground/inbox/messages/${msg.id}`, {
        method: 'PATCH',
        headers: { 'Content-Type': 'application/json', ...authHeaders(auth.token) },
        body: JSON.stringify({ content_text: contentText }),
      });
      if (!res.ok) throw new Error(await parseError(res, 'Gagal mengedit pesan'));
      const updated = await res.json();
      const idx = messages.value.findIndex((m) => m.id === updated.id);
      if (idx !== -1) messages.value.splice(idx, 1, updated);
      const item = conversations.value.find((c) => c.id === updated.conversation_id);
      if (item && item.last_message?.id === updated.id) {
        item.last_message = {
          ...item.last_message,
          content_text: updated.content_text,
          preview: (updated.content_text || '').replace(/\n/g, ' ').trim().slice(0, 120),
          message_type: updated.message_type,
        };
      }
      return true;
    } catch (err) {
      sendError.value = err.message || 'Gagal mengedit pesan.';
      return false;
    } finally {
      busyMessageId.value = null;
    }
  };

  const deleteMessage = async (msg) => {
    if (!msg?.id || !auth.token || busyMessageId.value) return false;
    busyMessageId.value = msg.id;
    sendError.value = '';
    try {
      const res = await fetch(`${API_BASE}/v1/playground/inbox/messages/${msg.id}`, {
        method: 'DELETE',
        headers: authHeaders(auth.token),
      });
      if (!res.ok) throw new Error(await parseError(res, 'Gagal menghapus pesan'));
      const idx = messages.value.findIndex((m) => m.id === msg.id);
      if (idx !== -1) {
        messages.value.splice(idx, 1, {
          ...messages.value[idx],
          content_text: '',
          media_url: null,
          is_deleted: true,
        });
      }
      dropMessageMedia(msg.id);
      const item = conversations.value.find((c) => c.id === msg.conversation_id);
      if (item && item.last_message?.id === msg.id) {
        await loadConversations({ silent: true });
      }
      return true;
    } catch (err) {
      sendError.value = err.message || 'Gagal menghapus pesan.';
      return false;
    } finally {
      busyMessageId.value = null;
    }
  };

  const closeViewOnce = () => {
    viewOnceSeq += 1;
    if (viewOnce.url) URL.revokeObjectURL(viewOnce.url);
    viewOnce.open = false;
    viewOnce.loading = false;
    viewOnce.error = '';
    viewOnce.url = '';
    viewOnce.messageId = null;
  };

  const openViewOnce = async (msg) => {
    if (!msg || msg.message_type !== 'view_once' || msg.viewed) return;
    if (viewOnce.loading) return;
    if (viewOnce.url) URL.revokeObjectURL(viewOnce.url);
    const seq = ++viewOnceSeq;
    viewOnce.open = true;
    viewOnce.loading = true;
    viewOnce.error = '';
    viewOnce.url = '';
    viewOnce.messageId = msg.id;
    try {
      const res = await fetch(
        `${API_BASE}/v1/playground/inbox/messages/${msg.id}/open`,
        { method: 'POST', headers: authHeaders(auth.token) },
      );
      if (!res.ok) {
        const data = await res.json().catch(() => ({}));
        throw new Error(data.error || `Gagal membuka pesan (HTTP ${res.status})`);
      }
      const blob = await res.blob();
      if (seq !== viewOnceSeq) return;
      viewOnce.url = URL.createObjectURL(blob);
      msg.viewed = true;
    } catch (err) {
      if (seq !== viewOnceSeq) return;
      viewOnce.error = err.message || 'Gagal membuka pesan sekali lihat.';
      if (String(err.message || '').includes('sudah pernah dibuka')) msg.viewed = true;
    } finally {
      if (seq === viewOnceSeq) viewOnce.loading = false;
    }
  };

  const reset = () => {
    stopPolling();
    messageSeq += 1;
    conversationSeq += 1;
    open.value = false;
    activeConversationId.value = null;
    activePeer.value = null;
    conversations.value = [];
    conversationsLoading.value = false;
    conversationsLoadingMore.value = false;
    conversationsHasMore.value = false;
    conversationsCursor.value = null;
    conversationsError.value = '';
    messages.value = [];
    messagesLoading.value = false;
    messagesLoadingOlder.value = false;
    messagesHasMore.value = false;
    messagesCursor.value = null;
    sendError.value = '';
    sending.value = false;
    busyMessageId.value = null;
    closeViewOnce();
    revokeAllMedia();
  };

  return {
    open,
    conversations,
    conversationsLoading,
    conversationsLoadingMore,
    conversationsHasMore,
    conversationsError,
    activeConversationId,
    activePeer,
    messages,
    messagesLoading,
    messagesLoadingOlder,
    messagesHasMore,
    sendError,
    sending,
    busyMessageId,
    mediaUrls,
    viewOnce,
    loadConversations,
    loadOlderMessages,
    openInbox,
    openInboxWithUser,
    closeInbox,
    openConversation,
    sendMessage,
    editMessage,
    deleteMessage,
    openViewOnce,
    closeViewOnce,
    reset,
  };
};

import { reactive, ref } from 'vue';
import { useAuthStore } from '../stores/auth';
import { useToastStore } from '../stores/toast';
import { API_BASE } from '../stores/siteNav';
import { COMMENTS_PAGE_LIMIT } from '../constants/playground';
import { authHeaders } from '../utils/playground';

export const usePlaygroundComments = () => {
  const auth = useAuthStore();
  const toast = useToastStore();

  const openComments = reactive({});
  const commentsMap = reactive({});
  const commentsLoading = reactive({});
  const commentsLoadingMore = reactive({});
  const commentsNextCursor = reactive({});
  const commentsHasMore = reactive({});
  const commentDrafts = reactive({});
  const commentSubmitting = reactive({});

  const editingCommentId = ref(null);
  const editingCommentText = ref('');
  const editingCommentSaving = ref(false);

  const fetchComments = async (post) => {
    commentsLoading[post.id] = true;
    try {
      const params = new URLSearchParams({ limit: String(COMMENTS_PAGE_LIMIT) });
      const res = await fetch(`${API_BASE}/v1/playground/posts/${post.id}/comments?${params.toString()}`, {
        headers: authHeaders(auth.token),
      });
      if (!res.ok) throw new Error(`HTTP ${res.status}`);
      const data = await res.json();
      commentsMap[post.id] = data.items || [];
      commentsNextCursor[post.id] = data.next_cursor || null;
      commentsHasMore[post.id] = Boolean(data.has_more && data.next_cursor);
      if (typeof post.comments_count !== 'number') {
        post.comments_count = commentsMap[post.id].length;
      }
    } catch {
      toast.showToast('Gagal memuat komentar.');
    } finally {
      commentsLoading[post.id] = false;
    }
  };

  const loadMoreComments = async (post) => {
    const cursor = commentsNextCursor[post.id];
    if (!cursor || commentsLoadingMore[post.id]) return;
    commentsLoadingMore[post.id] = true;
    try {
      const params = new URLSearchParams({ limit: String(COMMENTS_PAGE_LIMIT), cursor: String(cursor) });
      const res = await fetch(`${API_BASE}/v1/playground/posts/${post.id}/comments?${params.toString()}`, {
        headers: authHeaders(auth.token),
      });
      if (!res.ok) throw new Error(`HTTP ${res.status}`);
      const data = await res.json();
      const existingIds = new Set((commentsMap[post.id] || []).map((c) => c.id));
      const fresh = (data.items || []).filter((c) => !existingIds.has(c.id));
      commentsMap[post.id] = [...(commentsMap[post.id] || []), ...fresh];
      commentsNextCursor[post.id] = data.next_cursor || null;
      commentsHasMore[post.id] = Boolean(data.has_more && data.next_cursor);
    } catch {
      toast.showToast('Gagal memuat komentar berikutnya.');
    } finally {
      commentsLoadingMore[post.id] = false;
    }
  };

  const toggleComments = async (post) => {
    openComments[post.id] = !openComments[post.id];
    if (openComments[post.id] && !commentsMap[post.id]) {
      await fetchComments(post);
    }
  };

  const submitComment = async (post) => {
    const text = (commentDrafts[post.id] || '').trim();
    if (!text || commentSubmitting[post.id]) return;
    commentSubmitting[post.id] = true;
    try {
      const res = await fetch(`${API_BASE}/v1/playground/posts/${post.id}/comments`, {
        method: 'POST',
        headers: {
          'Content-Type': 'application/json',
          ...authHeaders(auth.token),
        },
        body: JSON.stringify({ content_text: text }),
      });
      const data = await res.json().catch(() => ({}));
      if (!res.ok) throw new Error(data.error || `HTTP ${res.status}`);
      if (!Array.isArray(commentsMap[post.id])) commentsMap[post.id] = [];
      commentsMap[post.id].push(data);
      post.comments_count = (post.comments_count || 0) + 1;
      commentDrafts[post.id] = '';
    } catch (err) {
      toast.showToast(err.message || 'Gagal mengirim komentar.');
    } finally {
      commentSubmitting[post.id] = false;
    }
  };

  const startEditComment = (cm) => {
    editingCommentId.value = cm.id;
    editingCommentText.value = cm.content_text || '';
  };

  const cancelEditComment = () => {
    editingCommentId.value = null;
    editingCommentText.value = '';
  };

  const saveEditedComment = async (post, cm) => {
    const text = editingCommentText.value.trim();
    if (!text || editingCommentSaving.value) return;
    editingCommentSaving.value = true;
    try {
      const res = await fetch(`${API_BASE}/v1/playground/comments/${cm.id}`, {
        method: 'PATCH',
        headers: {
          'Content-Type': 'application/json',
          ...authHeaders(auth.token),
        },
        body: JSON.stringify({ content_text: text }),
      });
      const data = await res.json().catch(() => ({}));
      if (!res.ok) throw new Error(data.error || `HTTP ${res.status}`);
      cm.content_text = data.content_text || text;
      cm.updated_at = data.updated_at || new Date().toISOString();
      cancelEditComment();
      toast.showToast('Komentar diperbarui.');
    } catch (err) {
      toast.showToast(err.message || 'Gagal memperbarui komentar.');
    } finally {
      editingCommentSaving.value = false;
    }
  };

  const deleteComment = async (post, cm) => {
    if (!window.confirm('Hapus komentar ini?')) return;
    try {
      const res = await fetch(`${API_BASE}/v1/playground/comments/${cm.id}`, {
        method: 'DELETE',
        headers: authHeaders(auth.token),
      });
      if (!res.ok && res.status !== 204) throw new Error(`HTTP ${res.status}`);
      if (editingCommentId.value === cm.id) cancelEditComment();
      commentsMap[post.id] = (commentsMap[post.id] || []).filter((c) => c.id !== cm.id);
      post.comments_count = Math.max(0, (post.comments_count || 0) - 1);
    } catch {
      toast.showToast('Gagal menghapus komentar.');
    }
  };

  const syncAuthor = (updatedUser) => {
    if (!updatedUser) return;
    Object.values(commentsMap).forEach((list) => {
      if (!Array.isArray(list)) return;
      for (const cm of list) {
        if (cm.author?.id === updatedUser.id) {
          cm.author.name = updatedUser.name;
          cm.author.avatar_url = updatedUser.avatar_url;
          if (updatedUser.email) cm.author.email = updatedUser.email;
        }
      }
    });
  };

  const reset = () => {
    Object.keys(commentsMap).forEach((key) => delete commentsMap[key]);
    Object.keys(commentsNextCursor).forEach((key) => delete commentsNextCursor[key]);
    Object.keys(commentsHasMore).forEach((key) => delete commentsHasMore[key]);
    Object.keys(commentsLoading).forEach((key) => delete commentsLoading[key]);
    Object.keys(commentsLoadingMore).forEach((key) => delete commentsLoadingMore[key]);
    Object.keys(commentDrafts).forEach((key) => delete commentDrafts[key]);
    Object.keys(commentSubmitting).forEach((key) => delete commentSubmitting[key]);
    Object.keys(openComments).forEach((key) => delete openComments[key]);
    cancelEditComment();
  };

  return {
    openComments,
    commentsMap,
    commentsLoading,
    commentsLoadingMore,
    commentsNextCursor,
    commentsHasMore,
    commentDrafts,
    commentSubmitting,
    editingCommentId,
    editingCommentText,
    editingCommentSaving,
    fetchComments,
    loadMoreComments,
    toggleComments,
    submitComment,
    startEditComment,
    cancelEditComment,
    saveEditedComment,
    deleteComment,
    syncAuthor,
    reset,
  };
};

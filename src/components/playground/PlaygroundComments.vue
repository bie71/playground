<template>
  <div class="mt-4 space-y-3 pt-4" style="border-top: 1px solid var(--border-subtle)">
    <div v-if="comments.commentsLoading[post.id]" class="text-xs" style="color: var(--text-muted)">
      Memuat komentar...
    </div>

    <div v-else-if="(comments.commentsMap[post.id] || []).length === 0" class="text-xs" style="color: var(--text-muted)">
      Belum ada komentar.
    </div>

    <div v-else class="space-y-2.5">
      <div
        v-for="cm in comments.commentsMap[post.id]"
        :key="cm.id"
        class="rounded-xl p-3"
        style="background: var(--bg-input); border: 1px solid var(--border-subtle)"
      >
        <div class="flex items-start justify-between gap-3">
          <div class="flex min-w-0 flex-1 items-start gap-2.5">
            <img
              v-if="cm.author?.avatar_url"
              :src="cm.author.avatar_url"
              :alt="cm.author.name"
              class="mt-0.5 h-7 w-7 shrink-0 cursor-pointer rounded-full object-cover"
              referrerpolicy="no-referrer"
              @click="cm.author?.id && $emit('open-user', cm.author.id)"
            />
            <div
              v-else
              class="mt-0.5 flex h-7 w-7 shrink-0 cursor-pointer items-center justify-center rounded-full text-xs font-bold"
              style="background: rgba(56, 189, 248, 0.16); color: var(--accent-cyan)"
              @click="cm.author?.id && $emit('open-user', cm.author.id)"
            >
              {{ (cm.author?.name || '?').charAt(0).toUpperCase() }}
            </div>
            <div class="min-w-0 flex-1">
              <p class="text-xs font-bold">
                <span class="cursor-pointer" @click="cm.author?.id && $emit('open-user', cm.author.id)">{{ cm.author?.name }}</span>
                <span class="ml-1 font-normal" style="color: var(--text-dim)">
                  {{ formatRelativeTime(cm.created_at) }}
                  <template v-if="cm.updated_at"> · (diedit)</template>
                </span>
              </p>
              <p
                v-if="cm.author?.email"
                class="break-all text-[11px]"
                style="color: var(--text-muted)"
              >
                {{ cm.author.email }}
              </p>

              <!-- Inline Comment Edit Form -->
              <form
                v-if="comments.editingCommentId === cm.id"
                class="mt-2 flex flex-col gap-2 sm:flex-row"
                @submit.prevent="comments.saveEditedComment(post, cm)"
              >
                <input
                  v-model="comments.editingCommentText"
                  type="text"
                  maxlength="500"
                  class="pg-input flex-1 py-1.5 text-sm"
                  placeholder="Perbarui komentar..."
                />
                <div class="flex gap-1.5">
                  <button
                    type="submit"
                    class="btn btn-primary btn-sm"
                    :disabled="comments.editingCommentSaving || !comments.editingCommentText.trim()"
                  >
                    {{ comments.editingCommentSaving ? '...' : 'Simpan' }}
                  </button>
                  <button
                    type="button"
                    class="btn btn-outline btn-sm"
                    :disabled="comments.editingCommentSaving"
                    @click="comments.cancelEditComment"
                  >
                    Batal
                  </button>
                </div>
              </form>

              <p v-else class="mt-0.5 whitespace-pre-wrap break-words text-sm">
                {{ cm.content_text }}
              </p>
            </div>
          </div>

          <div v-if="comments.editingCommentId !== cm.id && auth.user && (cm.can_edit || cm.can_delete)" class="flex shrink-0 items-center gap-2">
            <button
              v-if="cm.can_edit && auth.user.id === cm.author?.id"
              type="button"
              class="text-xs hover:underline"
              style="color: var(--accent-cyan)"
              @click="comments.startEditComment(cm)"
            >
              Edit
            </button>
            <button
              v-if="cm.can_delete"
              type="button"
              class="text-xs text-rose-400 hover:underline"
              @click="comments.deleteComment(post, cm)"
            >
              Hapus
            </button>
          </div>
        </div>
      </div>

      <button
        v-if="comments.commentsHasMore[post.id]"
        type="button"
        class="btn btn-outline btn-sm w-full justify-center text-xs"
        :disabled="comments.commentsLoadingMore[post.id]"
        @click="comments.loadMoreComments(post)"
      >
        {{ comments.commentsLoadingMore[post.id] ? 'Memuat komentar...' : 'Muat Komentar Lainnya' }}
      </button>
    </div>

    <!-- Comment Composer -->
    <form v-if="auth.user" class="flex gap-2" @submit.prevent="comments.submitComment(post)">
      <input
        v-model="comments.commentDrafts[post.id]"
        type="text"
        maxlength="500"
        class="pg-input flex-1 text-sm"
        placeholder="Tulis komentar..."
      />
      <button
        type="submit"
        class="btn btn-primary btn-sm"
        :disabled="comments.commentSubmitting[post.id] || !(comments.commentDrafts[post.id] || '').trim()"
      >
        Kirim
      </button>
    </form>
    <p v-else class="text-xs" style="color: var(--text-muted)">
      <a href="#playground-auth" class="underline" style="color: var(--accent-cyan)">Masuk ke akun</a>
      untuk ikut berkomentar.
    </p>
  </div>
</template>

<script setup>
import { formatRelativeTime } from '../../utils/playground';

defineProps({
  post: { type: Object, required: true },
  auth: { type: Object, required: true },
  comments: { type: Object, required: true },
});
defineEmits(['open-user']);
</script>

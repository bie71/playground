<template>
  <article :id="`post-${post.id}`" class="pg-card overflow-hidden p-5">
    <!-- Author Row -->
    <div class="mb-3 flex items-start justify-between gap-3">
      <div class="flex items-center gap-3">
        <img
          v-if="post.author?.avatar_url"
          :src="post.author.avatar_url"
          :alt="post.author.name"
          class="h-10 w-10 cursor-pointer rounded-full object-cover"
          style="border: 1px solid var(--border-subtle)"
          referrerpolicy="no-referrer"
          @click="post.author?.id && $emit('open-user', post.author.id)"
        />
        <div
          v-else
          class="flex h-10 w-10 cursor-pointer items-center justify-center rounded-full font-bold"
          style="background: rgba(56, 189, 248, 0.16); color: var(--accent-cyan)"
          @click="post.author?.id && $emit('open-user', post.author.id)"
        >
          {{ (post.author?.name || '?').charAt(0).toUpperCase() }}
        </div>
        <div>
          <p class="cursor-pointer font-bold leading-tight" @click="post.author?.id && $emit('open-user', post.author.id)">{{ post.author?.name }}</p>
          <p
            v-if="post.author?.email"
            class="break-all text-[11px]"
            style="color: var(--text-muted)"
          >
            {{ post.author.email }}
          </p>
          <p class="flex flex-wrap items-center gap-1.5 text-xs" style="color: var(--text-dim)">
            <span>{{ formatRelativeTime(post.created_at) }}</span>
            <span>·</span>
            <span
              class="inline-flex items-center gap-1 rounded-full px-2 py-0.5 text-[11px] font-medium"
              style="background: var(--bg-input); border: 1px solid var(--border-subtle); color: var(--text-muted)"
            >
              {{ formatVisibilityLabel(post.visibility) }}
            </span>
          </p>
        </div>
      </div>

      <div v-if="post.can_edit || post.can_delete" class="flex flex-wrap items-center gap-1.5">
        <select
          v-if="post.can_edit"
          :value="post.visibility || 'public'"
          class="pg-input py-1 pl-2 pr-6 text-xs"
          style="width: auto"
          :disabled="updatingVisibilityId === post.id"
          title="Ubah privasi postingan"
          @change="$emit('change-visibility', post, $event.target.value)"
        >
          <option v-for="vis in visibilityOptions" :key="vis.id" :value="vis.id">
            {{ vis.icon }} {{ vis.label }}
          </option>
        </select>
        <button
          v-if="post.can_delete"
          type="button"
          class="btn btn-outline btn-sm text-xs text-rose-400"
          @click="$emit('delete', post)"
        >
          Hapus
        </button>
      </div>
    </div>

    <!-- Post Body (Plain-text escaped by Vue, never v-html) -->
    <div
      v-if="post.post_type === 'styled_text'"
      class="pg-styled-box my-3"
      :class="[
        resolveStyleClass(post.style_preset),
        resolveFontClass(post.text_style),
        resolveAlignClass(post.text_align),
      ]"
    >
      {{ post.content_text }}
    </div>

    <template v-else>
      <p v-if="post.content_text" class="my-2 whitespace-pre-wrap break-words text-[0.96rem] leading-relaxed">
        {{ post.content_text }}
      </p>
      <div v-if="post.media_url" class="mt-3 overflow-hidden rounded-xl" style="border: 1px solid var(--border-subtle)">
        <img
          v-if="resolveImageSrc(post)"
          :src="resolveImageSrc(post)"
          alt="Foto Playground"
          class="max-h-[480px] w-full cursor-zoom-in object-cover"
          loading="lazy"
          @click="$emit('open-lightbox', resolveImageSrc(post))"
        />
        <div v-else class="flex h-44 items-center justify-center text-xs" style="color: var(--text-muted)">
          🔒 Memuat gambar private...
        </div>
      </div>
    </template>

    <!-- Counts Summary -->
    <div
      class="mt-4 flex flex-wrap items-center justify-between gap-2 pb-3 text-xs"
      style="border-bottom: 1px solid var(--border-subtle); color: var(--text-muted)"
    >
      <div class="flex flex-wrap items-center gap-2">
        <span v-if="post.reactions_count > 0">
          {{ summarizeBreakdown(post.reactions_breakdown) }} · {{ post.reactions_count }} reaction
        </span>
        <span v-else>Belum ada reaction</span>
      </div>
      <button type="button" class="hover:underline" @click="comments.toggleComments(post)">
        {{ post.comments_count }} Komentar
      </button>
    </div>

    <!-- Action Bar -->
    <div class="mt-3 flex flex-wrap items-center justify-between gap-2">
      <div class="flex flex-wrap items-center gap-1.5">
        <button
          v-for="r in reactions"
          :key="r.id"
          type="button"
          :title="r.label"
          class="rounded-full px-2.5 py-1 text-xs font-semibold transition"
          :style="
            post.viewer_reaction === r.id
              ? 'background: rgba(56, 189, 248, 0.2); border: 1px solid rgba(56, 189, 248, 0.55); color: var(--accent-cyan);'
              : 'background: var(--bg-input); border: 1px solid var(--border-subtle); color: var(--text-muted);'
          "
          @click="$emit('react', post, r.id)"
        >
          {{ r.emoji }}
          <span v-if="(post.reactions_breakdown?.[r.id] || 0) > 0" class="ml-0.5">
            {{ post.reactions_breakdown[r.id] }}
          </span>
        </button>
      </div>

      <button type="button" class="btn btn-outline btn-sm" @click="comments.toggleComments(post)">
        💬 Komentar
      </button>
    </div>

    <PlaygroundComments
      v-if="comments.openComments[post.id]"
      :post="post"
      :auth="auth"
      :comments="comments"
      @open-user="$emit('open-user', $event)"
    />
  </article>
</template>

<script setup>
import PlaygroundComments from './PlaygroundComments.vue';
import {
  formatRelativeTime,
  formatVisibilityLabel,
  resolveAlignClass,
  resolveFontClass,
  resolveStyleClass,
  summarizeBreakdown,
} from '../../utils/playground';

defineProps({
  post: { type: Object, required: true },
  auth: { type: Object, required: true },
  comments: { type: Object, required: true },
  reactions: { type: Array, required: true },
  visibilityOptions: { type: Array, required: true },
  updatingVisibilityId: { type: Number, default: null },
  resolveImageSrc: { type: Function, required: true },
});
defineEmits(['change-visibility', 'delete', 'react', 'open-user', 'open-lightbox']);
</script>

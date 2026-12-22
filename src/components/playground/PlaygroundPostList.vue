<template>
  <section class="space-y-5">
    <div v-if="pendingCount > 0" class="sticky top-20 z-20 flex justify-center">
      <button
        type="button"
        class="btn btn-primary btn-sm rounded-full shadow-lg"
        @click="$emit('apply-pending')"
      >
        ✨ {{ pendingCount }} postingan baru — Tampilkan
      </button>
    </div>

    <div v-if="loading && posts.length === 0" class="pg-card p-8 text-center text-sm" style="color: var(--text-muted)">
      Memuat postingan Playground...
    </div>

    <div v-else-if="posts.length === 0" class="pg-card p-8 text-center text-sm" style="color: var(--text-muted)">
      {{ emptyMessage }}
    </div>

    <PlaygroundPostCard
      v-for="post in posts"
      :key="post.id"
      :post="post"
      :auth="auth"
      :comments="comments"
      :reactions="reactions"
      :visibility-options="visibilityOptions"
      :updating-visibility-id="updatingVisibilityId"
      :resolve-image-src="resolveImageSrc"
      @change-visibility="(post, visibility) => $emit('change-visibility', post, visibility)"
      @delete="$emit('delete', $event)"
      @react="(post, reactionId) => $emit('react', post, reactionId)"
      @open-user="$emit('open-user', $event)"
      @open-lightbox="$emit('open-lightbox', $event)"
    />

    <!-- Infinite Scroll Sentinel -->
    <div ref="sentinelRef" class="pt-2 text-center">
      <div v-if="loadingMore" class="pg-card py-3 text-xs" style="color: var(--text-muted)">
        Memuat postingan berikutnya...
      </div>
      <button
        v-else-if="hasMore"
        type="button"
        class="btn btn-outline btn-sm"
        @click="$emit('load-more')"
      >
        Muat Postingan Lainnya
      </button>
      <p v-else-if="posts.length > 0" class="text-xs" style="color: var(--text-dim)">
        Semua postingan sudah ditampilkan ({{ posts.length }} post)
      </p>
    </div>
  </section>
</template>

<script setup>
import { onMounted, onUnmounted, ref } from 'vue';
import PlaygroundPostCard from './PlaygroundPostCard.vue';

const props = defineProps({
  posts: { type: Array, required: true },
  loading: { type: Boolean, default: false },
  loadingMore: { type: Boolean, default: false },
  hasMore: { type: Boolean, default: false },
  pendingCount: { type: Number, default: 0 },
  emptyMessage: { type: String, default: 'Belum ada postingan.' },
  auth: { type: Object, required: true },
  comments: { type: Object, required: true },
  reactions: { type: Array, required: true },
  visibilityOptions: { type: Array, required: true },
  updatingVisibilityId: { type: [String, Number, null], default: null },
  resolveImageSrc: { type: Function, required: true },
});

const emit = defineEmits([
  'apply-pending',
  'load-more',
  'change-visibility',
  'delete',
  'react',
  'open-user',
  'open-lightbox',
]);

const sentinelRef = ref(null);
let observer = null;

const setupObserver = () => {
  if (typeof IntersectionObserver === 'undefined' || !sentinelRef.value) return;
  observer = new IntersectionObserver(
    (entries) => {
      const entry = entries[0];
      if (entry?.isIntersecting && props.hasMore && !props.loadingMore && !props.loading) {
        emit('load-more');
      }
    },
    { rootMargin: '240px' },
  );
  observer.observe(sentinelRef.value);
};

onMounted(() => {
  setupObserver();
});

onUnmounted(() => {
  if (observer) {
    observer.disconnect();
    observer = null;
  }
});
</script>

<template>
  <main class="container relative z-10 pb-16 pt-28">
    <div class="grid grid-cols-1 items-start gap-6 lg:grid-cols-[310px_minmax(0,1fr)] lg:grid-rows-[auto_1fr]">
      <!-- Header Section: First on mobile, top of right column on desktop -->
      <section class="order-1 flex flex-col gap-3 sm:flex-row sm:items-end sm:justify-between lg:col-start-2 lg:row-start-1">
        <div>
          <span class="section-tag">Social Space • Public Read-Only</span>
          <h1 class="mt-2 text-3xl font-extrabold tracking-tight sm:text-4xl">
            Idebox <span class="gradient-text">Playground</span>
          </h1>
          <p class="mt-1 text-sm" style="color: var(--text-muted)">
            Berbagi status bergaya sosial media, foto tersimpan di Google Drive, reaction &amp; komentar.
          </p>
        </div>
        <div class="flex flex-wrap items-center gap-2 self-start">
          <button
            type="button"
            class="btn btn-outline btn-sm"
            :title="autoRefreshEnabled ? 'Auto-refresh tiap 20 detik aktif (klik untuk jeda)' : 'Auto-refresh dijeda (klik untuk aktifkan)'"
            @click="toggleAutoRefresh"
          >
            <span
              class="h-2 w-2 rounded-full"
              :class="autoRefreshEnabled ? 'bg-emerald-400 animate-pulse' : 'bg-slate-500'"
            ></span>
            <span>{{ autoRefreshEnabled ? 'Auto 20d' : 'Auto Jeda' }}</span>
          </button>
          <button
            type="button"
            class="btn btn-outline btn-sm"
            :disabled="loadingFeed"
            @click="loadPosts(true)"
          >
            {{ loadingFeed ? 'Memuat...' : '↻ Segarkan Feed' }}
          </button>
        </div>
      </section>

      <!-- User Profile & Info: Below title on mobile, sticky left sidebar on desktop -->
      <aside id="playground-auth" class="order-2 space-y-4 lg:sticky lg:top-24 lg:col-start-1 lg:row-span-2 lg:row-start-1">
        <section class="pg-card p-5">
          <div v-if="auth.checking" class="text-sm" style="color: var(--text-muted)">
            Memeriksa sesi Google Anda...
          </div>

          <!-- Logged-in User Profile Card -->
          <div v-else-if="auth.user" class="space-y-4">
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

            <div class="space-y-2 pt-2" style="border-top: 1px solid var(--border-subtle)">
              <div class="flex gap-2">
                <button
                  type="button"
                  class="btn btn-sm flex-1 justify-center"
                  :class="feedFilter === 'all' ? 'btn-primary' : 'btn-outline'"
                  @click="setFeedFilter('all')"
                >
                  Semua Post
                </button>
                <button
                  type="button"
                  class="btn btn-sm flex-1 justify-center"
                  :class="feedFilter === 'mine' ? 'btn-primary' : 'btn-outline'"
                  @click="setFeedFilter('mine')"
                >
                  Post Saya
                </button>
              </div>
              <button
                type="button"
                class="btn btn-outline btn-sm w-full justify-center text-rose-400"
                @click="handleLogout"
              >
                Keluar Akun
              </button>
            </div>
          </div>

          <!-- Guest / Google Sign-In Card -->
          <div v-else class="space-y-4">
            <div class="flex items-start gap-3">
              <div
                class="flex h-11 w-11 shrink-0 items-center justify-center rounded-xl"
                style="background: rgba(239, 68, 68, 0.12); border: 1px solid rgba(239, 68, 68, 0.25)"
                aria-hidden="true"
              >
                <svg width="22" height="22" viewBox="0 0 24 24">
                  <path fill="#EA4335" d="M24 5.457v13.909c0 .904-.732 1.636-1.636 1.636h-3.819V11.73L12 16.64l-6.545-4.91v9.273H1.636A1.636 1.636 0 0 1 0 19.366V5.457c0-2.023 2.309-3.178 3.927-1.964L5.455 4.64 12 9.548l6.545-4.91 1.528-1.145C21.69 2.28 24 3.434 24 5.457z" />
                </svg>
              </div>
              <div>
                <p class="font-bold leading-snug">Masuk dengan Akun Google</p>
                <p class="mt-1 text-xs leading-relaxed" style="color: var(--text-muted)">
                  Pengunjung publik dapat melihat feed (read-only). Masuk dengan Google untuk posting, reaction, dan komentar.
                </p>
              </div>
            </div>

            <p v-if="auth.authError" class="text-xs text-rose-400">
              {{ auth.authError }}
            </p>
            <p v-if="!auth.googleClientId && !auth.checking" class="text-xs text-amber-400">
              GOOGLE_OAUTH_CLIENT_ID belum dikonfigurasi di server API.
            </p>

            <div class="pt-1">
              <div ref="googleBtnRef" class="min-h-[40px]"></div>
              <span v-if="auth.signingIn" class="mt-1 block text-xs" style="color: var(--accent-cyan)">
                Memverifikasi akun Google...
              </span>
            </div>
          </div>
        </section>

        <!-- Compact Info Card -->
        <section class="pg-card hidden p-5 lg:block">
          <p class="text-xs font-semibold uppercase tracking-wider" style="color: var(--accent-cyan)">
            Tentang Playground
          </p>
          <ul class="mt-3 space-y-2 text-xs leading-relaxed" style="color: var(--text-muted)">
            <li>📝 Status teks &amp; kartu berwarna gaya sosial media</li>
            <li>🖼️ Upload gambar tersimpan otomatis di Google Drive</li>
            <li>💬 Reaction &amp; komentar interaktif</li>
          </ul>
        </section>
      </aside>

      <!-- Main Column: Composer & Feed -->
      <div class="order-3 min-w-0 space-y-6 lg:col-start-2 lg:row-start-2">

        <!-- Composer (Only for Authenticated Google Users) -->
        <section v-if="auth.user" class="pg-card p-5">
          <div class="mb-4 flex flex-wrap items-center gap-2">
            <button
              v-for="mode in COMPOSER_MODES"
              :key="mode.id"
              type="button"
              class="btn btn-sm"
              :class="composer.postType === mode.id ? 'btn-primary' : 'btn-outline'"
              @click="switchMode(mode.id)"
            >
              <span>{{ mode.icon }}</span>
              <span>{{ mode.label }}</span>
            </button>
          </div>

          <!-- Mode 1: Plain Text -->
          <div v-if="composer.postType === 'text'">
            <textarea
              v-model="composer.text"
              rows="3"
              maxlength="2000"
              class="pg-input resize-y"
              placeholder="Apa yang sedang Anda pikirkan hari ini?"
            ></textarea>
            <div class="mt-1 flex justify-end text-xs" style="color: var(--text-dim)">
              {{ composer.text.length }} / 2000
            </div>
          </div>

          <!-- Mode 2: Facebook-style Styled Text -->
          <div v-else-if="composer.postType === 'styled_text'">
            <div class="pg-styled-box mb-3" :class="`pg-style-${composer.stylePreset}`">
              <textarea
                v-model="composer.text"
                rows="3"
                maxlength="220"
                class="w-full resize-none bg-transparent text-center font-bold text-white placeholder-white/70 outline-none"
                placeholder="Tulis status singkat dengan latar berwarna..."
              ></textarea>
            </div>

            <div class="flex flex-wrap items-center justify-between gap-3">
              <div class="flex flex-wrap items-center gap-2">
                <span class="text-xs font-semibold" style="color: var(--text-muted)">Tema Kartu:</span>
                <button
                  v-for="preset in STYLE_PRESETS"
                  :key="preset.id"
                  type="button"
                  :title="preset.label"
                  class="h-7 w-7 rounded-full transition-transform"
                  :class="[
                    `pg-style-${preset.id}`,
                    composer.stylePreset === preset.id ? 'scale-110 ring-2 ring-white' : 'opacity-75 hover:opacity-100',
                  ]"
                  @click="composer.stylePreset = preset.id"
                ></button>
              </div>
              <span class="text-xs" style="color: var(--text-dim)">
                {{ composer.text.length }} / 220
              </span>
            </div>
          </div>

          <!-- Mode 3: Image Upload (Google Drive) -->
          <div v-else-if="composer.postType === 'image'" class="space-y-3">
            <div
              class="flex flex-col items-center justify-center rounded-xl border border-dashed p-5 text-center"
              style="border-color: var(--border-hover); background: var(--bg-input)"
            >
              <input
                ref="imageInputRef"
                type="file"
                accept="image/jpeg,image/png,image/webp,image/gif"
                class="hidden"
                @change="handleImageSelected"
              />
              <template v-if="composer.imagePreviewUrl">
                <img
                  :src="composer.imagePreviewUrl"
                  alt="Preview gambar"
                  class="mb-3 max-h-72 rounded-xl object-contain"
                />
                <div class="flex gap-2">
                  <button type="button" class="btn btn-outline btn-sm" @click="triggerImagePicker">
                    Ganti Gambar
                  </button>
                  <button type="button" class="btn btn-outline btn-sm text-rose-400" @click="clearSelectedImage">
                    Hapus
                  </button>
                </div>
              </template>
              <template v-else>
                <p class="text-sm font-semibold">Pilih Foto / Gambar (JPG, PNG, WebP, GIF • Maks 5 MB)</p>
                <p class="mt-1 text-xs" style="color: var(--text-muted)">
                  File akan otomatis disimpan ke Google Drive Idebox.
                </p>
                <button type="button" class="btn btn-outline btn-sm mt-3" @click="triggerImagePicker">
                  Pilih Gambar
                </button>
              </template>
            </div>

            <textarea
              v-model="composer.text"
              rows="2"
              maxlength="2000"
              class="pg-input resize-y"
              placeholder="Tulis caption foto (opsional)..."
            ></textarea>
          </div>

          <p v-if="composerError" class="mt-3 text-xs text-rose-400">{{ composerError }}</p>

          <div class="mt-4 flex items-center justify-end">
            <button
              type="button"
              class="btn btn-primary"
              :disabled="posting || !canSubmitPost"
              @click="submitPost"
            >
              {{ posting ? 'Mengirim...' : 'Posting Sekarang' }}
            </button>
          </div>
        </section>

        <!-- Social Feed -->
        <section class="space-y-5">
          <!-- New Posts Available Banner (when scrolled down or typing) -->
          <div v-if="pendingNewPosts.length > 0" class="sticky top-20 z-20 flex justify-center">
            <button
              type="button"
              class="btn btn-primary btn-sm rounded-full shadow-lg"
              @click="applyPendingNewPosts"
            >
              ✨ {{ pendingNewPosts.length }} postingan baru — Tampilkan
            </button>
          </div>

          <div v-if="loadingFeed && posts.length === 0" class="pg-card p-8 text-center text-sm" style="color: var(--text-muted)">
            Memuat postingan Playground...
          </div>

          <div v-else-if="posts.length === 0" class="pg-card p-8 text-center text-sm" style="color: var(--text-muted)">
            {{
              feedFilter === 'mine'
                ? 'Anda belum memiliki postingan di Playground.'
                : 'Belum ada postingan. Jadilah yang pertama berbagi di Playground!'
            }}
          </div>

          <article v-for="post in posts" :key="post.id" class="pg-card overflow-hidden p-5">
            <!-- Author Row -->
            <div class="mb-3 flex items-start justify-between gap-3">
              <div class="flex items-center gap-3">
                <img
                  v-if="post.author?.avatar_url"
                  :src="post.author.avatar_url"
                  :alt="post.author.name"
                  class="h-10 w-10 rounded-full object-cover"
                  style="border: 1px solid var(--border-subtle)"
                  referrerpolicy="no-referrer"
                />
                <div
                  v-else
                  class="flex h-10 w-10 items-center justify-center rounded-full font-bold"
                  style="background: rgba(56, 189, 248, 0.16); color: var(--accent-cyan)"
                >
                  {{ (post.author?.name || '?').charAt(0).toUpperCase() }}
                </div>
                <div>
                  <p class="font-bold leading-tight">{{ post.author?.name }}</p>
                  <p class="text-xs" style="color: var(--text-dim)">{{ formatRelativeTime(post.created_at) }}</p>
                </div>
              </div>

              <button
                v-if="post.can_delete"
                type="button"
                class="btn btn-outline btn-sm text-xs text-rose-400"
                @click="deletePost(post)"
              >
                Hapus
              </button>
            </div>

            <!-- Post Body (Plain-text escaped by Vue, never v-html) -->
            <div v-if="post.post_type === 'styled_text'" class="pg-styled-box my-3" :class="resolveStyleClass(post.style_preset)">
              {{ post.content_text }}
            </div>

            <template v-else>
              <p v-if="post.content_text" class="my-2 whitespace-pre-wrap break-words text-[0.96rem] leading-relaxed">
                {{ post.content_text }}
              </p>
              <div v-if="post.media_url" class="mt-3 overflow-hidden rounded-xl" style="border: 1px solid var(--border-subtle)">
                <img
                  :src="post.media_url"
                  alt="Foto Playground"
                  class="max-h-[480px] w-full cursor-zoom-in object-cover"
                  loading="lazy"
                  @click="lightboxUrl = post.media_url"
                />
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
              <button type="button" class="hover:underline" @click="toggleComments(post)">
                {{ post.comments_count }} Komentar
              </button>
            </div>

            <!-- Action Bar -->
            <div class="mt-3 flex flex-wrap items-center justify-between gap-2">
              <div class="flex flex-wrap items-center gap-1.5">
                <button
                  v-for="r in REACTIONS"
                  :key="r.id"
                  type="button"
                  :title="r.label"
                  class="rounded-full px-2.5 py-1 text-xs font-semibold transition"
                  :style="
                    post.viewer_reaction === r.id
                      ? 'background: rgba(56, 189, 248, 0.2); border: 1px solid rgba(56, 189, 248, 0.55); color: var(--accent-cyan);'
                      : 'background: var(--bg-input); border: 1px solid var(--border-subtle); color: var(--text-muted);'
                  "
                  @click="reactToPost(post, r.id)"
                >
                  {{ r.emoji }}
                  <span v-if="(post.reactions_breakdown?.[r.id] || 0) > 0" class="ml-0.5">
                    {{ post.reactions_breakdown[r.id] }}
                  </span>
                </button>
              </div>

              <button type="button" class="btn btn-outline btn-sm" @click="toggleComments(post)">
                💬 Komentar
              </button>
            </div>

            <!-- Comments Section -->
            <div
              v-if="openComments[post.id]"
              class="mt-4 space-y-3 pt-4"
              style="border-top: 1px solid var(--border-subtle)"
            >
              <div v-if="commentsLoading[post.id]" class="text-xs" style="color: var(--text-muted)">
                Memuat komentar...
              </div>

              <div v-else-if="(commentsMap[post.id] || []).length === 0" class="text-xs" style="color: var(--text-muted)">
                Belum ada komentar.
              </div>

              <div v-else class="space-y-2.5">
                <div
                  v-for="cm in commentsMap[post.id]"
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
                        class="mt-0.5 h-7 w-7 shrink-0 rounded-full object-cover"
                        referrerpolicy="no-referrer"
                      />
                      <div
                        v-else
                        class="mt-0.5 flex h-7 w-7 shrink-0 items-center justify-center rounded-full text-xs font-bold"
                        style="background: rgba(56, 189, 248, 0.16); color: var(--accent-cyan)"
                      >
                        {{ (cm.author?.name || '?').charAt(0).toUpperCase() }}
                      </div>
                      <div class="min-w-0 flex-1">
                        <p class="text-xs font-bold">
                          {{ cm.author?.name }}
                          <span class="ml-1 font-normal" style="color: var(--text-dim)">
                            {{ formatRelativeTime(cm.created_at) }}
                            <template v-if="cm.updated_at"> · (diedit)</template>
                          </span>
                        </p>

                        <!-- Inline Comment Edit Form -->
                        <form
                          v-if="editingCommentId === cm.id"
                          class="mt-2 flex flex-col gap-2 sm:flex-row"
                          @submit.prevent="saveEditedComment(post, cm)"
                        >
                          <input
                            v-model="editingCommentText"
                            type="text"
                            maxlength="500"
                            class="pg-input flex-1 py-1.5 text-sm"
                            placeholder="Perbarui komentar..."
                          />
                          <div class="flex gap-1.5">
                            <button
                              type="submit"
                              class="btn btn-primary btn-sm"
                              :disabled="editingCommentSaving || !editingCommentText.trim()"
                            >
                              {{ editingCommentSaving ? '...' : 'Simpan' }}
                            </button>
                            <button
                              type="button"
                              class="btn btn-outline btn-sm"
                              :disabled="editingCommentSaving"
                              @click="cancelEditComment"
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

                    <div v-if="editingCommentId !== cm.id && (cm.can_edit || cm.can_delete)" class="flex shrink-0 items-center gap-2">
                      <button
                        v-if="cm.can_edit"
                        type="button"
                        class="text-xs hover:underline"
                        style="color: var(--accent-cyan)"
                        @click="startEditComment(cm)"
                      >
                        Edit
                      </button>
                      <button
                        v-if="cm.can_delete"
                        type="button"
                        class="text-xs text-rose-400 hover:underline"
                        @click="deleteComment(post, cm)"
                      >
                        Hapus
                      </button>
                    </div>
                  </div>
                </div>
              </div>

              <!-- Comment Composer -->
              <form v-if="auth.user" class="flex gap-2" @submit.prevent="submitComment(post)">
                <input
                  v-model="commentDrafts[post.id]"
                  type="text"
                  maxlength="500"
                  class="pg-input flex-1 text-sm"
                  placeholder="Tulis komentar..."
                />
                <button
                  type="submit"
                  class="btn btn-primary btn-sm"
                  :disabled="commentSubmitting[post.id] || !(commentDrafts[post.id] || '').trim()"
                >
                  Kirim
                </button>
              </form>
              <p v-else class="text-xs" style="color: var(--text-muted)">
                <a href="#playground-auth" class="underline" style="color: var(--accent-cyan)">Masuk dengan akun Google</a>
                untuk ikut berkomentar.
              </p>
            </div>
          </article>

          <!-- Infinite Scroll Sentinel (max 10 posts per batch) -->
          <div ref="loadMoreSentinelRef" class="pt-2 text-center">
            <div v-if="loadingMore" class="pg-card py-3 text-xs" style="color: var(--text-muted)">
              Memuat postingan berikutnya...
            </div>
            <button
              v-else-if="nextCursor"
              type="button"
              class="btn btn-outline btn-sm"
              @click="loadPosts(false)"
            >
              Muat Postingan Lainnya
            </button>
            <p v-else-if="posts.length > 0" class="text-xs" style="color: var(--text-dim)">
              Semua postingan sudah ditampilkan ({{ posts.length }} post)
            </p>
          </div>
        </section>
      </div>
    </div>

    <!-- Image Lightbox Modal -->
    <div
      v-if="lightboxUrl"
      class="fixed inset-0 z-[100] flex items-center justify-center bg-black/85 p-4"
      @click.self="lightboxUrl = ''"
    >
      <button
        type="button"
        class="btn btn-outline btn-sm fixed right-5 top-5 text-white"
        @click="lightboxUrl = ''"
      >
        ✕ Tutup
      </button>
      <img :src="lightboxUrl" alt="Preview penuh" class="max-h-[90vh] max-w-full rounded-xl object-contain" />
    </div>
  </main>
</template>

<script setup>
import { computed, nextTick, onMounted, onUnmounted, reactive, ref, watch } from 'vue';
import { API_BASE } from '../stores/siteNav';
import { useAuthStore } from '../stores/auth';
import { useToastStore } from '../stores/toast';

const auth = useAuthStore();
const toast = useToastStore();

const COMPOSER_MODES = [
  { id: 'text', label: 'Teks', icon: '📝' },
  { id: 'styled_text', label: 'Styled Text', icon: '🎨' },
  { id: 'image', label: 'Foto / Gambar', icon: '🖼️' },
];

const STYLE_PRESETS = [
  { id: 'ocean', label: 'Ocean Blue' },
  { id: 'sunset', label: 'Sunset Pink' },
  { id: 'emerald', label: 'Emerald Teal' },
  { id: 'violet', label: 'Violet Glow' },
  { id: 'midnight', label: 'Midnight Cyan' },
  { id: 'coral', label: 'Coral Rose' },
];

const REACTIONS = [
  { id: 'like', emoji: '👍', label: 'Like' },
  { id: 'love', emoji: '❤️', label: 'Love' },
  { id: 'haha', emoji: '😂', label: 'Haha' },
  { id: 'wow', emoji: '😮', label: 'Wow' },
  { id: 'fire', emoji: '🔥', label: 'Fire' },
];

const googleBtnRef = ref(null);
const imageInputRef = ref(null);
const loadMoreSentinelRef = ref(null);
const lightboxUrl = ref('');
const feedFilter = ref('all');
let feedObserver = null;

const posts = ref([]);
const pendingNewPosts = ref([]);
const nextCursor = ref(null);
const loadingFeed = ref(false);
const loadingMore = ref(false);
const autoRefreshEnabled = ref(true);
const AUTO_REFRESH_MS = 20000;
let autoRefreshTimer = null;
let bgRefreshing = false;

const posting = ref(false);
const composerError = ref('');
const composer = reactive({
  postType: 'text',
  text: '',
  stylePreset: 'ocean',
  imageFile: null,
  imagePreviewUrl: '',
});

const openComments = reactive({});
const commentsMap = reactive({});
const commentsLoading = reactive({});
const commentDrafts = reactive({});
const commentSubmitting = reactive({});

const editingCommentId = ref(null);
const editingCommentText = ref('');
const editingCommentSaving = ref(false);

const ALLOWED_PRESET_SET = new Set(STYLE_PRESETS.map((p) => p.id));
const resolveStyleClass = (preset) =>
  ALLOWED_PRESET_SET.has(preset) ? `pg-style-${preset}` : 'pg-style-ocean';

const canSubmitPost = computed(() => {
  if (composer.postType === 'image') return Boolean(composer.imageFile);
  return composer.text.trim().length > 0;
});

const switchMode = (modeId) => {
  composer.postType = modeId;
  composerError.value = '';
};

const setFeedFilter = async (mode) => {
  if (feedFilter.value === mode) return;
  feedFilter.value = mode;
  await loadPosts(true);
};

const triggerImagePicker = () => {
  if (imageInputRef.value) {
    imageInputRef.value.value = '';
    imageInputRef.value.click();
  }
};

const clearSelectedImage = () => {
  if (composer.imagePreviewUrl) {
    URL.revokeObjectURL(composer.imagePreviewUrl);
  }
  composer.imageFile = null;
  composer.imagePreviewUrl = '';
};

const handleImageSelected = (event) => {
  const file = event.target.files?.[0];
  if (!file) return;
  const allowedTypes = ['image/jpeg', 'image/png', 'image/webp', 'image/gif'];
  if (!allowedTypes.includes(file.type)) {
    toast.showToast('Format gambar harus JPG, PNG, WebP, atau GIF.');
    return;
  }
  if (file.size > 5 * 1024 * 1024) {
    toast.showToast('Ukuran gambar maksimal 5 MB.');
    return;
  }
  clearSelectedImage();
  composer.imageFile = file;
  composer.imagePreviewUrl = URL.createObjectURL(file);
};

const authHeaders = () =>
  auth.token ? { Authorization: `Bearer ${auth.token}` } : {};

const loadPosts = async (reset = true) => {
  if (!reset && (loadingMore.value || loadingFeed.value || !nextCursor.value)) return;
  if (reset) {
    loadingFeed.value = true;
    pendingNewPosts.value = [];
  } else {
    loadingMore.value = true;
  }
  try {
    const params = new URLSearchParams({ limit: '10' });
    if (feedFilter.value === 'mine' && auth.user?.id) {
      params.set('user_id', String(auth.user.id));
    }
    if (!reset && nextCursor.value) {
      params.set('cursor', String(nextCursor.value));
    }
    const res = await fetch(`${API_BASE}/v1/playground/posts?${params.toString()}`, {
      headers: authHeaders(),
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
  } catch {
    toast.showToast('Gagal memuat feed Playground.');
  } finally {
    loadingFeed.value = false;
    loadingMore.value = false;
  }
};

const isUserBusyInFeed = () => {
  if (editingCommentId.value !== null || posting.value) return true;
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
    const params = new URLSearchParams({ limit: '10' });
    if (feedFilter.value === 'mine' && auth.user?.id) {
      params.set('user_id', String(auth.user.id));
    }
    const res = await fetch(`${API_BASE}/v1/playground/posts?${params.toString()}`, {
      headers: authHeaders(),
    });
    if (!res.ok) return;
    const data = await res.json();
    const latest = data.items || [];

    if (posts.value.length === 0) {
      posts.value = latest;
      nextCursor.value = data.next_cursor || null;
      return;
    }

    const latestById = new Map(latest.map((p) => [p.id, p]));
    const minLatestId = latest.length > 0 ? Math.min(...latest.map((p) => p.id)) : 0;

    // Update counts & remove posts deleted from the top window
    const updatedList = [];
    for (const existing of posts.value) {
      const fresh = latestById.get(existing.id);
      if (fresh) {
        const commentsChanged = existing.comments_count !== fresh.comments_count;
        existing.reactions_count = fresh.reactions_count;
        existing.reactions_breakdown = fresh.reactions_breakdown;
        existing.viewer_reaction = fresh.viewer_reaction;
        existing.comments_count = fresh.comments_count;
        if (commentsChanged && openComments[existing.id] && editingCommentId.value === null) {
          fetchComments(existing);
        }
        updatedList.push(existing);
      } else if (existing.id < minLatestId || latest.length === 0) {
        updatedList.push(existing);
      }
    }
    posts.value = updatedList;

    // Collect genuinely newer posts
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
  } catch {
    // Silent background refresh failure
  } finally {
    bgRefreshing = false;
  }
};

const startAutoRefresh = () => {
  stopAutoRefresh();
  if (!autoRefreshEnabled.value) return;
  autoRefreshTimer = setInterval(refreshFeedBackground, AUTO_REFRESH_MS);
};

const stopAutoRefresh = () => {
  if (autoRefreshTimer) {
    clearInterval(autoRefreshTimer);
    autoRefreshTimer = null;
  }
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

const handleVisibilityChange = () => {
  if (document.visibilityState === 'visible' && autoRefreshEnabled.value) {
    refreshFeedBackground();
  }
};

const uploadSelectedImage = async () => {
  const fd = new FormData();
  fd.append('file', composer.imageFile);
  const res = await fetch(`${API_BASE}/v1/playground/media/upload`, {
    method: 'POST',
    headers: authHeaders(),
    body: fd,
  });
  const data = await res.json().catch(() => ({}));
  if (!res.ok) {
    throw new Error(data.error || `Gagal upload gambar (HTTP ${res.status})`);
  }
  return data.file_id;
};

const submitPost = async () => {
  if (!auth.user || posting.value) return;
  posting.value = true;
  composerError.value = '';
  try {
    let mediaFileId = '';
    if (composer.postType === 'image') {
      mediaFileId = await uploadSelectedImage();
    }
    const res = await fetch(`${API_BASE}/v1/playground/posts`, {
      method: 'POST',
      headers: {
        'Content-Type': 'application/json',
        ...authHeaders(),
      },
      body: JSON.stringify({
        post_type: composer.postType,
        content_text: composer.text.trim(),
        style_preset: composer.postType === 'styled_text' ? composer.stylePreset : '',
        media_file_id: mediaFileId,
      }),
    });
    const data = await res.json().catch(() => ({}));
    if (!res.ok) {
      throw new Error(data.error || `Gagal membuat postingan (HTTP ${res.status})`);
    }
    posts.value = [data, ...posts.value];
    composer.text = '';
    clearSelectedImage();
    toast.showToast('Postingan berhasil diterbitkan!');
  } catch (err) {
    composerError.value = err.message || 'Gagal menerbitkan postingan.';
  } finally {
    posting.value = false;
  }
};

const deletePost = async (post) => {
  if (!window.confirm('Hapus postingan ini?')) return;
  try {
    const res = await fetch(`${API_BASE}/v1/playground/posts/${post.id}`, {
      method: 'DELETE',
      headers: authHeaders(),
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
    toast.showToast('Masuk dengan akun Google terlebih dahulu untuk memberi reaction.');
    document.getElementById('playground-auth')?.scrollIntoView({ behavior: 'smooth' });
    return;
  }
  try {
    const res = await fetch(`${API_BASE}/v1/playground/posts/${post.id}/react`, {
      method: 'POST',
      headers: {
        'Content-Type': 'application/json',
        ...authHeaders(),
      },
      body: JSON.stringify({ reaction_type: reactionType }),
    });
    const data = await res.json().catch(() => ({}));
    if (!res.ok) throw new Error(data.error || `HTTP ${res.status}`);
    post.viewer_reaction = data.viewer_reaction || null;
    post.reactions_count = data.reactions_count ?? post.reactions_count;
    post.reactions_breakdown = data.reactions_breakdown || post.reactions_breakdown;
  } catch (err) {
    toast.showToast(err.message || 'Gagal menyimpan reaction.');
  }
};

const fetchComments = async (post) => {
  commentsLoading[post.id] = true;
  try {
    const res = await fetch(`${API_BASE}/v1/playground/posts/${post.id}/comments`, {
      headers: authHeaders(),
    });
    if (!res.ok) throw new Error(`HTTP ${res.status}`);
    const data = await res.json();
    commentsMap[post.id] = data.items || [];
    post.comments_count = data.count ?? commentsMap[post.id].length;
  } catch {
    toast.showToast('Gagal memuat komentar.');
  } finally {
    commentsLoading[post.id] = false;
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
        ...authHeaders(),
      },
      body: JSON.stringify({ content_text: text }),
    });
    const data = await res.json().catch(() => ({}));
    if (!res.ok) throw new Error(data.error || `HTTP ${res.status}`);
    if (!Array.isArray(commentsMap[post.id])) commentsMap[post.id] = [];
    commentsMap[post.id].push(data);
    post.comments_count = commentsMap[post.id].length;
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
        ...authHeaders(),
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
      headers: authHeaders(),
    });
    if (!res.ok && res.status !== 204) throw new Error(`HTTP ${res.status}`);
    if (editingCommentId.value === cm.id) cancelEditComment();
    commentsMap[post.id] = (commentsMap[post.id] || []).filter((c) => c.id !== cm.id);
    post.comments_count = commentsMap[post.id].length;
  } catch {
    toast.showToast('Gagal menghapus komentar.');
  }
};

const summarizeBreakdown = (bd = {}) =>
  REACTIONS.filter((r) => (bd[r.id] || 0) > 0)
    .map((r) => `${r.emoji} ${bd[r.id]}`)
    .join(' ');

const formatRelativeTime = (iso) => {
  if (!iso) return '';
  const d = new Date(iso);
  if (Number.isNaN(d.getTime())) return iso;
  const diffSec = Math.floor((Date.now() - d.getTime()) / 1000);
  if (diffSec < 60) return 'Baru saja';
  if (diffSec < 3600) return `${Math.floor(diffSec / 60)} menit lalu`;
  if (diffSec < 86400) return `${Math.floor(diffSec / 3600)} jam lalu`;
  return new Intl.DateTimeFormat('id-ID', {
    dateStyle: 'medium',
    timeStyle: 'short',
  }).format(d);
};

const handleLogout = async () => {
  await auth.logout();
  feedFilter.value = 'all';
  await loadPosts(true);
  toast.showToast('Anda telah keluar.');
  await nextTick();
  initGoogleButton();
};

const initGoogleButton = () => {
  if (auth.user || !auth.googleClientId || !googleBtnRef.value) return;
  const gsi = window.google?.accounts?.id;
  if (!gsi) {
    setTimeout(initGoogleButton, 350);
    return;
  }
  gsi.initialize({
    client_id: auth.googleClientId,
    callback: async (response) => {
      if (!response?.credential) return;
      try {
        await auth.signInWithGoogleCredential(response.credential);
        toast.showToast('Berhasil masuk dengan akun Google!');
        await loadPosts(true);
      } catch (err) {
        toast.showToast(err.message || 'Gagal login dengan Google.');
      }
    },
  });
  googleBtnRef.value.innerHTML = '';
  gsi.renderButton(googleBtnRef.value, {
    theme: 'filled_blue',
    size: 'large',
    text: 'signin_with',
    shape: 'pill',
  });
};

watch(
  () => [auth.checking, auth.googleClientId, auth.user],
  async () => {
    if (!auth.checking && !auth.user && auth.googleClientId) {
      await nextTick();
      initGoogleButton();
    }
  }
);

const setupInfiniteScroll = () => {
  if (feedObserver) {
    feedObserver.disconnect();
    feedObserver = null;
  }
  if (typeof IntersectionObserver === 'undefined' || !loadMoreSentinelRef.value) return;
  feedObserver = new IntersectionObserver(
    (entries) => {
      const entry = entries[0];
      if (entry?.isIntersecting && nextCursor.value && !loadingMore.value && !loadingFeed.value) {
        loadPosts(false);
      }
    },
    { rootMargin: '240px' }
  );
  feedObserver.observe(loadMoreSentinelRef.value);
};

watch(loadMoreSentinelRef, () => {
  setupInfiniteScroll();
});

onMounted(async () => {
  await auth.fetchConfigAndSession();
  await loadPosts(true);
  await nextTick();
  setupInfiniteScroll();
  startAutoRefresh();
  document.addEventListener('visibilitychange', handleVisibilityChange);
  initGoogleButton();
});

onUnmounted(() => {
  stopAutoRefresh();
  document.removeEventListener('visibilitychange', handleVisibilityChange);
  if (feedObserver) {
    feedObserver.disconnect();
    feedObserver = null;
  }
});
</script>

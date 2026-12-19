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
            Berbagi status bergaya sosial media, foto tersimpan di Google Drive / MinIO, reaction &amp; komentar.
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
              <div class="grid grid-cols-3 gap-1.5">
                <button
                  type="button"
                  class="btn btn-sm justify-center px-2"
                  :class="feedFilter === 'all' ? 'btn-primary' : 'btn-outline'"
                  @click="setFeedFilter('all')"
                >
                  Semua
                </button>
                <button
                  type="button"
                  class="btn btn-sm justify-center px-2"
                  :class="feedFilter === 'friends' ? 'btn-primary' : 'btn-outline'"
                  @click="setFeedFilter('friends')"
                >
                  Teman
                </button>
                <button
                  type="button"
                  class="btn btn-sm justify-center px-2"
                  :class="feedFilter === 'mine' ? 'btn-primary' : 'btn-outline'"
                  @click="setFeedFilter('mine')"
                >
                  Saya
                </button>
              </div>
              <div class="grid grid-cols-2 gap-2">
                <button
                  type="button"
                  class="btn btn-outline btn-sm justify-center px-2"
                  @click="openSettingsModal"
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
            <p v-if="!auth.googleClientId && !auth.localAuthEnabled && !auth.checking" class="text-xs text-amber-400">
              GOOGLE_OAUTH_CLIENT_ID belum dikonfigurasi di server API.
            </p>

            <div v-if="auth.googleClientId" class="pt-1">
              <div ref="googleBtnRef" class="min-h-[40px]"></div>
              <span v-if="auth.signingIn" class="mt-1 block text-xs" style="color: var(--accent-cyan)">
                Memverifikasi akun...
              </span>
            </div>

            <!-- Local-only auth (khusus development, aktif hanya jika LOCAL_AUTH_ENABLED=true) -->
            <div
              v-if="auth.localAuthEnabled"
              class="space-y-3 rounded-xl p-3"
              style="background: var(--bg-input); border: 1px dashed var(--border-hover)"
            >
              <div class="flex items-center justify-between gap-2">
                <p class="text-xs font-semibold" style="color: var(--accent-cyan)">
                  {{ localAuthMode === 'register' ? 'Daftar Akun Lokal (Dev)' : 'Masuk Akun Lokal (Dev)' }}
                </p>
                <div class="flex gap-1">
                  <button
                    type="button"
                    class="rounded-md px-2 py-1 text-[11px] font-semibold"
                    :style="localAuthMode === 'login' ? 'background: rgba(56, 189, 248, 0.18); color: var(--accent-cyan)' : 'color: var(--text-muted)'"
                    @click="localAuthMode = 'login'; auth.authError = ''"
                  >
                    Masuk
                  </button>
                  <button
                    type="button"
                    class="rounded-md px-2 py-1 text-[11px] font-semibold"
                    :style="localAuthMode === 'register' ? 'background: rgba(56, 189, 248, 0.18); color: var(--accent-cyan)' : 'color: var(--text-muted)'"
                    @click="localAuthMode = 'register'; auth.authError = ''"
                  >
                    Daftar
                  </button>
                </div>
              </div>
              <form class="space-y-2" @submit.prevent="submitLocalAuth">
                <input
                  v-if="localAuthMode === 'register'"
                  v-model="localAuthForm.name"
                  type="text"
                  required
                  maxlength="80"
                  class="pg-input w-full py-2 text-xs"
                  placeholder="Nama tampilan"
                  autocomplete="name"
                />
                <input
                  v-model="localAuthForm.email"
                  type="email"
                  required
                  maxlength="254"
                  class="pg-input w-full py-2 text-xs"
                  placeholder="Email"
                  autocomplete="email"
                />
                <input
                  v-model="localAuthForm.password"
                  type="password"
                  required
                  minlength="6"
                  maxlength="128"
                  class="pg-input w-full py-2 text-xs"
                  placeholder="Password (min. 6 karakter)"
                  :autocomplete="localAuthMode === 'register' ? 'new-password' : 'current-password'"
                />
                <button
                  type="submit"
                  class="btn btn-primary btn-sm w-full justify-center text-xs"
                  :disabled="auth.signingIn"
                >
                  {{
                    auth.signingIn
                      ? 'Memproses...'
                      : localAuthMode === 'register'
                        ? 'Daftar & Masuk'
                        : 'Masuk dengan Email'
                  }}
                </button>
              </form>
              <p class="text-[11px] leading-relaxed" style="color: var(--text-dim)">
                Fitur lokal untuk development. Tidak tersedia di production kecuali server secara eksplisit mengaktifkan LOCAL_AUTH_ENABLED.
              </p>
            </div>
          </div>
        </section>

        <!-- Mutual Friends & Discovery Card (Only when Logged In) -->
        <section v-if="auth.user" class="pg-card p-5">
          <div class="mb-3 flex items-center justify-between gap-2">
            <p class="text-xs font-semibold uppercase tracking-wider" style="color: var(--accent-cyan)">
              Pertemanan Mutual
            </p>
            <button
              type="button"
              class="inline-flex h-8 w-8 items-center justify-center rounded-lg text-lg leading-none transition hover:bg-[var(--bg-input)]"
              style="color: var(--text-muted)"
              :disabled="friendsLoading"
              @click="loadFriends(true)"
              aria-label="Muat ulang daftar teman"
            >
              <span :class="friendsLoading ? 'inline-block animate-spin' : ''">{{ friendsLoading ? '…' : '↻' }}</span>
            </button>
          </div>

          <div class="mb-3 grid grid-cols-3 gap-1.5">
            <button
              type="button"
              class="btn btn-sm justify-center px-2 text-xs"
              :class="friendsTab === 'friends' ? 'btn-primary' : 'btn-outline'"
              @click="friendsTab = 'friends'"
            >
              Teman ({{ friendsData.friends.length }})
            </button>
            <button
              type="button"
              class="btn btn-sm justify-center px-2 text-xs"
              :class="friendsTab === 'requests' ? 'btn-primary' : 'btn-outline'"
              @click="friendsTab = 'requests'"
            >
              Masuk
              <span
                v-if="friendsData.incomingRequests.length > 0"
                class="ml-1 inline-flex h-4 min-w-[16px] items-center justify-center rounded-full bg-rose-500 px-1 text-[10px] font-bold text-white"
              >
                {{ friendsData.incomingRequests.length }}
              </span>
            </button>
            <button
              type="button"
              class="btn btn-sm justify-center px-2 text-xs"
              :class="friendsTab === 'discover' ? 'btn-primary' : 'btn-outline'"
              @click="openDiscoverTab"
            >
              Cari
            </button>
          </div>

          <!-- Friends List Tab -->
          <div v-if="friendsTab === 'friends'" class="max-h-72 space-y-2.5 overflow-y-auto pr-1">
            <p v-if="friendsData.friends.length === 0 && friendsData.outgoingRequests.length === 0" class="text-xs" style="color: var(--text-muted)">
              Belum ada teman mutual. Cari pengguna di tab "Cari" untuk terhubung.
            </p>
            <div
              v-for="fr in visibleFriends"
              :key="`fr-${fr.id}`"
              class="flex items-center justify-between gap-2 rounded-xl p-2"
              style="background: var(--bg-input); border: 1px solid var(--border-subtle)"
            >
              <div class="flex min-w-0 cursor-pointer items-center gap-2" @click="openUserModal(fr.id)">
                <img
                  v-if="fr.avatar_url"
                  :src="fr.avatar_url"
                  :alt="fr.name"
                  class="h-8 w-8 shrink-0 rounded-full object-cover"
                  referrerpolicy="no-referrer"
                />
                <div
                  v-else
                  class="flex h-8 w-8 shrink-0 items-center justify-center rounded-full text-xs font-bold"
                  style="background: rgba(56, 189, 248, 0.16); color: var(--accent-cyan)"
                >
                  {{ (fr.name || '?').charAt(0).toUpperCase() }}
                </div>
                <span class="truncate text-xs font-semibold" :title="fr.name">{{ fr.name }}</span>
              </div>
              <button
                type="button"
                class="shrink-0 text-[11px] text-rose-400 hover:underline"
                :disabled="friendBusyId === fr.id"
                @click="removeFriend(fr, 'Hapus pertemanan ini?')"
              >
                Putus
              </button>
            </div>

            <button
              v-if="friendsData.friends.length > 3"
              type="button"
              class="w-full rounded-lg py-1.5 text-[11px] font-semibold"
              style="background: var(--bg-input); border: 1px solid var(--border-subtle); color: var(--accent-cyan)"
              @click="friendsShowAll = !friendsShowAll"
            >
              {{ friendsShowAll ? 'Ringkas' : `Lihat semua ${friendsData.friends.length} teman` }}
            </button>

            <button
              v-if="friendsHasMore"
              type="button"
              class="w-full rounded-lg py-1.5 text-[11px] font-semibold disabled:opacity-60"
              style="background: var(--bg-input); border: 1px solid var(--border-subtle); color: var(--accent-cyan)"
              :disabled="friendsLoadingMore"
              @click="loadFriends(true, true)"
            >
              {{ friendsLoadingMore ? 'Memuat...' : 'Muat Lebih Banyak Pertemanan' }}
            </button>

            <div v-if="friendsData.outgoingRequests.length > 0" class="pt-2" style="border-top: 1px solid var(--border-subtle)">
              <p class="mb-1.5 text-[11px] font-semibold" style="color: var(--text-dim)">
                Permintaan Terkirim ({{ friendsData.outgoingRequests.length }})
              </p>
              <div
                v-for="out in visibleOutgoing"
                :key="`out-${out.id}`"
                class="mb-1.5 flex items-center justify-between gap-2 rounded-xl p-2"
                style="background: var(--bg-input); border: 1px solid var(--border-subtle)"
              >
                <div class="flex min-w-0 flex-1 cursor-pointer items-center gap-2" @click="openUserModal(out.id)">
                  <img
                    v-if="out.avatar_url"
                    :src="out.avatar_url"
                    :alt="out.name"
                    class="h-8 w-8 shrink-0 rounded-full object-cover"
                    referrerpolicy="no-referrer"
                  />
                  <div
                    v-else
                    class="flex h-8 w-8 shrink-0 items-center justify-center rounded-full text-xs font-bold"
                    style="background: rgba(56, 189, 248, 0.16); color: var(--accent-cyan)"
                  >
                    {{ (out.name || '?').charAt(0).toUpperCase() }}
                  </div>
                  <span class="min-w-0 flex-1 truncate text-xs font-semibold" :title="out.name">{{ out.name }}</span>
                </div>
                <button
                  type="button"
                  class="shrink-0 text-[11px] text-amber-400 hover:underline"
                  :disabled="friendBusyId === out.id"
                  @click="removeFriend(out, 'Batalkan permintaan pertemanan?')"
                >
                  Batal
                </button>
              </div>
              <button
                v-if="friendsData.outgoingRequests.length > 3"
                type="button"
                class="w-full rounded-lg py-1.5 text-[11px] font-semibold"
                style="background: var(--bg-input); border: 1px solid var(--border-subtle); color: var(--accent-cyan)"
                @click="outgoingShowAll = !outgoingShowAll"
              >
                {{ outgoingShowAll ? 'Ringkas' : `Lihat semua ${friendsData.outgoingRequests.length} permintaan` }}
              </button>
            </div>
          </div>

          <!-- Incoming Requests Tab -->
          <div v-else-if="friendsTab === 'requests'" class="max-h-72 space-y-2.5 overflow-y-auto pr-1">
            <p v-if="friendsData.incomingRequests.length === 0" class="text-xs" style="color: var(--text-muted)">
              Tidak ada permintaan pertemanan masuk.
            </p>
            <div
              v-for="req in friendsData.incomingRequests"
              :key="`in-${req.id}`"
              class="rounded-xl p-2.5"
              style="background: var(--bg-input); border: 1px solid var(--border-subtle)"
            >
              <div class="flex cursor-pointer items-center gap-2" @click="openUserModal(req.id)">
                <img
                  v-if="req.avatar_url"
                  :src="req.avatar_url"
                  :alt="req.name"
                  class="h-8 w-8 shrink-0 rounded-full object-cover"
                  referrerpolicy="no-referrer"
                />
                <div
                  v-else
                  class="flex h-8 w-8 shrink-0 items-center justify-center rounded-full text-xs font-bold"
                  style="background: rgba(56, 189, 248, 0.16); color: var(--accent-cyan)"
                >
                  {{ (req.name || '?').charAt(0).toUpperCase() }}
                </div>
                <span class="min-w-0 flex-1 truncate text-xs font-semibold">{{ req.name }}</span>
              </div>
              <div class="mt-2 flex gap-1.5">
                <button
                  type="button"
                  class="btn btn-primary btn-sm flex-1 justify-center py-1 text-xs"
                  :disabled="friendBusyId === req.id"
                  @click="acceptFriendRequest(req)"
                >
                  Terima
                </button>
                <button
                  type="button"
                  class="btn btn-outline btn-sm flex-1 justify-center py-1 text-xs text-rose-400"
                  :disabled="friendBusyId === req.id"
                  @click="removeFriend(req)"
                >
                  Tolak
                </button>
              </div>
            </div>

            <button
              v-if="friendsHasMore"
              type="button"
              class="w-full rounded-lg py-1.5 text-[11px] font-semibold disabled:opacity-60"
              style="background: var(--bg-input); border: 1px solid var(--border-subtle); color: var(--accent-cyan)"
              :disabled="friendsLoadingMore"
              @click="loadFriends(true, true)"
            >
              {{ friendsLoadingMore ? 'Memuat...' : 'Muat Lebih Banyak Permintaan' }}
            </button>
          </div>

          <!-- Discover Users Tab -->
          <div v-else class="space-y-2.5">
            <form class="flex gap-1.5" @submit.prevent="searchDiscoverUsers">
              <input
                v-model="discoverQuery"
                type="text"
                maxlength="60"
                class="pg-input flex-1 py-1.5 text-xs"
                placeholder="Cari nama pengguna..."
              />
              <button type="submit" class="btn btn-outline btn-sm px-2.5 text-xs" :disabled="discoverLoading">
                Cari
              </button>
            </form>
            <div class="max-h-64 space-y-2 overflow-y-auto pr-1">
              <p v-if="discoverLoading" class="text-xs" style="color: var(--text-muted)">Mencari pengguna...</p>
              <p v-else-if="discoverUsersList.length === 0" class="text-xs" style="color: var(--text-muted)">
                Tidak ada pengguna lain ditemukan.
              </p>
              <div
                v-for="u in discoverUsersList"
                :key="`disc-${u.id}`"
                class="flex items-center justify-between gap-2 rounded-xl p-2"
                style="background: var(--bg-input); border: 1px solid var(--border-subtle)"
              >
                <div class="flex min-w-0 cursor-pointer items-center gap-2" @click="openUserModal(u.id)">
                  <img
                    v-if="u.avatar_url"
                    :src="u.avatar_url"
                    :alt="u.name"
                    class="h-8 w-8 shrink-0 rounded-full object-cover"
                    referrerpolicy="no-referrer"
                  />
                  <div
                    v-else
                    class="flex h-8 w-8 shrink-0 items-center justify-center rounded-full text-xs font-bold"
                    style="background: rgba(56, 189, 248, 0.16); color: var(--accent-cyan)"
                  >
                    {{ (u.name || '?').charAt(0).toUpperCase() }}
                  </div>
                  <span class="truncate text-xs font-semibold" :title="u.name">{{ u.name }}</span>
                </div>
                <button
                  v-if="u.relationship === 'none'"
                  type="button"
                  class="btn btn-primary btn-sm shrink-0 px-2 py-1 text-[11px]"
                  :disabled="friendBusyId === u.id"
                  @click="sendFriendRequest(u)"
                >
                  + Teman
                </button>
                <button
                  v-else-if="u.relationship === 'incoming_pending'"
                  type="button"
                  class="btn btn-primary btn-sm shrink-0 px-2 py-1 text-[11px]"
                  :disabled="friendBusyId === u.id"
                  @click="acceptFriendRequest(u)"
                >
                  Terima
                </button>
                <button
                  v-else-if="u.relationship === 'outgoing_pending'"
                  type="button"
                  class="btn btn-outline btn-sm shrink-0 px-2 py-1 text-[11px] text-amber-400"
                  :disabled="friendBusyId === u.id"
                  @click="removeFriend(u)"
                >
                  Batal
                </button>
                <span v-else class="shrink-0 text-[11px] font-semibold" style="color: #6ee7b7">✓ Teman</span>
              </div>

              <button
                v-if="discoverHasMore"
                type="button"
                class="w-full rounded-lg py-1.5 text-[11px] font-semibold disabled:opacity-60"
                style="background: var(--bg-input); border: 1px solid var(--border-subtle); color: var(--accent-cyan)"
                :disabled="discoverLoadingMore"
                @click="loadMoreDiscoverUsers"
              >
                {{ discoverLoadingMore ? 'Memuat...' : 'Muat Lebih Banyak Pengguna' }}
              </button>
            </div>
          </div>
        </section>

        <!-- Compact Info Card -->
        <section class="pg-card hidden p-5 lg:block">
          <p class="text-xs font-semibold uppercase tracking-wider" style="color: var(--accent-cyan)">
            Tentang Playground
          </p>
          <ul class="mt-3 space-y-2 text-xs leading-relaxed" style="color: var(--text-muted)">
            <li>📝 Status teks, gaya font &amp; kartu berwarna</li>
            <li>🔒 Privasi Publik, Teman Mutual &amp; Hanya Saya</li>
            <li>🖼️ Gambar private dilindungi hak akses khusus</li>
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
            <div
              class="pg-styled-box mb-3"
              :class="[resolveStyleClass(composer.stylePreset), resolveAlignClass(composer.textAlign)]"
            >
              <textarea
                v-model="composer.text"
                rows="3"
                maxlength="220"
                class="w-full resize-none bg-transparent text-white placeholder-white/70 outline-none"
                :class="[
                  resolveFontClass(composer.textStyle),
                  composer.textAlign === 'left' ? 'text-left' : 'text-center',
                ]"
                placeholder="Tulis status singkat dengan latar berwarna..."
              ></textarea>
            </div>

            <div class="space-y-3">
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

              <div class="flex flex-wrap items-center justify-between gap-3">
                <div class="flex flex-wrap items-center gap-1.5">
                  <span class="mr-1 text-xs font-semibold" style="color: var(--text-muted)">Gaya Teks:</span>
                  <button
                    v-for="ts in TEXT_STYLES"
                    :key="ts.id"
                    type="button"
                    class="rounded-lg px-2.5 py-1 text-xs transition"
                    :style="
                      composer.textStyle === ts.id
                        ? 'background: rgba(56, 189, 248, 0.2); border: 1px solid rgba(56, 189, 248, 0.6); color: var(--accent-cyan); font-weight: 700;'
                        : 'background: var(--bg-input); border: 1px solid var(--border-subtle); color: var(--text-muted);'
                    "
                    @click="composer.textStyle = ts.id"
                  >
                    {{ ts.label }}
                  </button>
                </div>

                <div class="flex items-center gap-1.5">
                  <span class="mr-1 text-xs font-semibold" style="color: var(--text-muted)">Rata:</span>
                  <button
                    v-for="al in TEXT_ALIGNS"
                    :key="al.id"
                    type="button"
                    class="rounded-lg px-2.5 py-1 text-xs transition"
                    :style="
                      composer.textAlign === al.id
                        ? 'background: rgba(56, 189, 248, 0.2); border: 1px solid rgba(56, 189, 248, 0.6); color: var(--accent-cyan); font-weight: 700;'
                        : 'background: var(--bg-input); border: 1px solid var(--border-subtle); color: var(--text-muted);'
                    "
                    @click="composer.textAlign = al.id"
                  >
                    {{ al.icon }} {{ al.label }}
                  </button>
                </div>
              </div>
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
                  File akan otomatis disimpan ke penyimpanan media Idebox (Google Drive / MinIO).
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

          <div class="mt-4 flex flex-wrap items-center justify-between gap-3 pt-3" style="border-top: 1px solid var(--border-subtle)">
            <div class="flex flex-wrap items-center gap-1.5">
              <span class="mr-1 text-xs font-semibold" style="color: var(--text-muted)">Privasi:</span>
              <button
                v-for="vis in VISIBILITY_OPTIONS"
                :key="vis.id"
                type="button"
                :title="vis.desc"
                class="rounded-full px-2.5 py-1 text-xs font-medium transition"
                :style="
                  composer.visibility === vis.id
                    ? 'background: rgba(56, 189, 248, 0.2); border: 1px solid rgba(56, 189, 248, 0.55); color: var(--accent-cyan); font-weight: 700;'
                    : 'background: var(--bg-input); border: 1px solid var(--border-subtle); color: var(--text-muted);'
                "
                @click="composer.visibility = vis.id"
              >
                {{ vis.icon }} {{ vis.label }}
              </button>
            </div>

            <button
              type="button"
              class="btn btn-primary"
              :disabled="posting || !canSubmitPost"
              @click="submitPost"
            >
              {{ posting ? 'Mengirim...' : 'Posting Sekarang' }}
            </button>
          </div>
          <p v-if="composer.postType === 'image' && composer.visibility === 'private'" class="mt-2 text-[11px]" style="color: var(--accent-cyan)">
            🔒 Mode Hanya Saya aktif: gambar tidak dibuat publik di Drive dan hanya bisa diakses melalui sesi terautentikasi Anda (serta moderasi admin).
          </p>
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
                : feedFilter === 'friends'
                  ? 'Belum ada postingan dari Anda maupun teman mutual Anda.'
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
                  class="h-10 w-10 cursor-pointer rounded-full object-cover"
                  style="border: 1px solid var(--border-subtle)"
                  referrerpolicy="no-referrer"
                  @click="post.author?.id && openUserModal(post.author.id)"
                />
                <div
                  v-else
                  class="flex h-10 w-10 cursor-pointer items-center justify-center rounded-full font-bold"
                  style="background: rgba(56, 189, 248, 0.16); color: var(--accent-cyan)"
                  @click="post.author?.id && openUserModal(post.author.id)"
                >
                  {{ (post.author?.name || '?').charAt(0).toUpperCase() }}
                </div>
                <div>
                  <p class="cursor-pointer font-bold leading-tight" @click="post.author?.id && openUserModal(post.author.id)">{{ post.author?.name }}</p>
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
                  @change="changePostVisibility(post, $event.target.value)"
                >
                  <option v-for="vis in VISIBILITY_OPTIONS" :key="vis.id" :value="vis.id">
                    {{ vis.icon }} {{ vis.label }}
                  </option>
                </select>
                <button
                  v-if="post.can_delete"
                  type="button"
                  class="btn btn-outline btn-sm text-xs text-rose-400"
                  @click="deletePost(post)"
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
                  v-if="resolvePostImageSrc(post)"
                  :src="resolvePostImageSrc(post)"
                  alt="Foto Playground"
                  class="max-h-[480px] w-full cursor-zoom-in object-cover"
                  loading="lazy"
                  @click="lightboxUrl = resolvePostImageSrc(post)"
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
                        class="mt-0.5 h-7 w-7 shrink-0 cursor-pointer rounded-full object-cover"
                        referrerpolicy="no-referrer"
                        @click="cm.author?.id && openUserModal(cm.author.id)"
                      />
                      <div
                        v-else
                        class="mt-0.5 flex h-7 w-7 shrink-0 cursor-pointer items-center justify-center rounded-full text-xs font-bold"
                        style="background: rgba(56, 189, 248, 0.16); color: var(--accent-cyan)"
                        @click="cm.author?.id && openUserModal(cm.author.id)"
                      >
                        {{ (cm.author?.name || '?').charAt(0).toUpperCase() }}
                      </div>
                      <div class="min-w-0 flex-1">
                        <p class="text-xs font-bold">
                          <span class="cursor-pointer" @click="cm.author?.id && openUserModal(cm.author.id)">{{ cm.author?.name }}</span>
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

                    <div v-if="editingCommentId !== cm.id && auth.user && (cm.can_edit || cm.can_delete)" class="flex shrink-0 items-center gap-2">
                      <button
                        v-if="cm.can_edit && auth.user.id === cm.author?.id"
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

                <button
                  v-if="commentsHasMore[post.id]"
                  type="button"
                  class="btn btn-outline btn-sm w-full justify-center text-xs"
                  :disabled="commentsLoadingMore[post.id]"
                  @click="loadMoreComments(post)"
                >
                  {{ commentsLoadingMore[post.id] ? 'Memuat komentar...' : 'Muat Komentar Lainnya' }}
                </button>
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
                <a href="#playground-auth" class="underline" style="color: var(--accent-cyan)">Masuk ke akun</a>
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

    <Teleport to="body">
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

    <!-- Account Settings & Close Account Modal -->
    <div
      v-if="showSettingsModal && auth.user"
      class="fixed inset-x-0 bottom-0 top-[var(--header-height)] z-[100] flex items-start justify-center overflow-y-auto bg-black/75 px-4 py-4 sm:inset-0 sm:items-center"
      @click.self="closeSettingsModal"
    >
      <div class="pg-card my-auto w-full max-w-lg max-h-[calc(100dvh-var(--header-height)-2rem)] space-y-5 overflow-y-auto p-6">
        <div class="flex items-center justify-between gap-3">
          <div>
            <h2 class="text-lg font-extrabold">Pengaturan Akun</h2>
            <p class="text-xs" style="color: var(--text-muted)">
              Ubah foto profil, nama tampilan, atau tutup akun Playground Anda.
            </p>
          </div>
          <button
            type="button"
            class="btn btn-outline btn-sm"
            :disabled="settingsSaving || closingAccount"
            @click="closeSettingsModal"
          >
            ✕
          </button>
        </div>

        <!-- Edit Photo & Name Form -->
        <form class="space-y-4" @submit.prevent="saveProfileSettings">
          <div class="flex items-center gap-4">
            <img
              v-if="settingsForm.avatarPreviewUrl || auth.user.avatar_url"
              :src="settingsForm.avatarPreviewUrl || auth.user.avatar_url"
              :alt="auth.user.name"
              class="h-16 w-16 shrink-0 rounded-full object-cover"
              style="border: 2px solid var(--border-hover)"
              referrerpolicy="no-referrer"
            />
            <div
              v-else
              class="flex h-16 w-16 shrink-0 items-center justify-center rounded-full text-xl font-bold"
              style="background: rgba(56, 189, 248, 0.16); color: var(--accent-cyan); border: 2px solid var(--border-hover)"
            >
              {{ (settingsForm.name || auth.user.name || 'U').charAt(0).toUpperCase() }}
            </div>

            <div class="space-y-1.5">
              <input
                ref="avatarInputRef"
                type="file"
                accept="image/jpeg,image/png,image/webp,image/gif"
                class="hidden"
                @change="handleAvatarSelected"
              />
              <div class="flex flex-wrap gap-2">
                <button
                  type="button"
                  class="btn btn-outline btn-sm text-xs"
                  :disabled="settingsSaving || closingAccount"
                  @click="triggerAvatarPicker"
                >
                  📷 Pilih Foto Baru
                </button>
                <button
                  v-if="settingsForm.avatarFile"
                  type="button"
                  class="btn btn-outline btn-sm text-xs text-rose-400"
                  :disabled="settingsSaving || closingAccount"
                  @click="clearSelectedAvatar"
                >
                  Batal Foto
                </button>
              </div>
              <p class="text-[11px]" style="color: var(--text-dim)">
                JPG, PNG, WebP, atau GIF (maks 5 MB). Disimpan ke penyimpanan media server.
              </p>
            </div>
          </div>

          <div>
            <label class="mb-1 block text-xs font-semibold" style="color: var(--text-muted)">
              Email Google (Terhubung)
            </label>
            <input
              type="text"
              :value="auth.user.email"
              disabled
              class="pg-input cursor-not-allowed text-sm opacity-65"
            />
          </div>

          <div>
            <label class="mb-1 block text-xs font-semibold" style="color: var(--text-muted)">
              Privasi Email
            </label>
            <div class="flex flex-wrap items-center gap-1.5">
              <button
                v-for="opt in EMAIL_VISIBILITY_OPTIONS"
                :key="opt.id"
                type="button"
                :title="opt.desc"
                class="rounded-full px-2.5 py-1 text-xs font-medium transition"
                :style="
                  settingsForm.emailVisibility === opt.id
                    ? 'background: rgba(56, 189, 248, 0.2); border: 1px solid rgba(56, 189, 248, 0.55); color: var(--accent-cyan); font-weight: 700;'
                    : 'background: var(--bg-input); border: 1px solid var(--border-subtle); color: var(--text-muted);'
                "
                :disabled="settingsSaving || closingAccount"
                @click="settingsForm.emailVisibility = opt.id"
              >
                {{ opt.icon }} {{ opt.label }}
              </button>
            </div>
            <p class="mt-1 text-[11px]" style="color: var(--text-dim)">
              Email Anda ditampilkan di postingan &amp; komentar sesuai pilihan ini.
            </p>
          </div>

          <div>
            <label for="pg-settings-name" class="mb-1 block text-xs font-semibold" style="color: var(--text-muted)">
              Nama Tampilan
            </label>
            <input
              id="pg-settings-name"
              v-model="settingsForm.name"
              type="text"
              maxlength="80"
              class="pg-input text-sm"
              placeholder="Masukkan nama tampilan Anda..."
              :disabled="settingsSaving || closingAccount"
            />
          </div>

          <p v-if="settingsError" class="text-xs text-rose-400">{{ settingsError }}</p>

          <div class="flex justify-end">
            <button
              type="submit"
              class="btn btn-primary btn-sm"
              :disabled="settingsSaving || closingAccount || !canSaveSettings"
            >
              {{ settingsSaving ? 'Menyimpan...' : 'Simpan Profil' }}
            </button>
          </div>
        </form>

        <!-- Danger Zone: Close Account -->
        <div
          class="space-y-3 rounded-xl p-4"
          style="background: rgba(239, 68, 68, 0.08); border: 1px solid rgba(239, 68, 68, 0.35)"
        >
          <p class="text-xs font-bold uppercase tracking-wider text-rose-400">
            Zona Berbahaya — Tutup Akun
          </p>
          <p class="text-xs leading-relaxed" style="color: var(--text-muted)">
            Menutup akun akan menghapus profil Playground, seluruh postingan, foto yang tersimpan di penyimpanan media, komentar, reaction, dan daftar pertemanan Anda secara permanen. Jika suatu saat login Google lagi, akun baru akan dibuat dari awal.
          </p>
          <div>
            <label for="pg-close-confirm" class="mb-1 block text-[11px] font-semibold text-rose-300">
              Ketik <span class="font-mono">TUTUP AKUN</span> untuk konfirmasi:
            </label>
            <input
              id="pg-close-confirm"
              v-model="closeConfirmText"
              type="text"
              class="pg-input text-xs"
              placeholder="TUTUP AKUN"
              :disabled="closingAccount || settingsSaving"
            />
          </div>
          <p v-if="closeAccountError" class="text-xs text-rose-400">{{ closeAccountError }}</p>
          <div class="flex justify-end">
            <button
              type="button"
              class="btn btn-outline btn-sm border-rose-500/60 text-xs text-rose-400 hover:bg-rose-500/15"
              :disabled="closingAccount || settingsSaving || closeConfirmText.trim().toUpperCase() !== 'TUTUP AKUN'"
              @click="handleCloseAccount"
            >
              {{ closingAccount ? 'Menutup Akun...' : 'Tutup Akun Permanen' }}
            </button>
          </div>
        </div>
      </div>
    </div>
    <!-- Public User Detail Modal -->
    <div
      v-if="showUserModal"
      class="fixed inset-x-0 bottom-0 top-[var(--header-height)] z-[100] flex items-start justify-center overflow-y-auto bg-black/75 px-4 py-4 sm:inset-0 sm:items-center"
      @click.self="closeUserModal"
    >
      <div class="pg-card my-auto w-full max-w-lg max-h-[calc(100dvh-var(--header-height)-2rem)] space-y-4 overflow-y-auto p-6">
        <div class="flex items-center justify-between gap-3">
          <h2 class="text-lg font-extrabold">Detail Pengguna</h2>
          <button type="button" class="btn btn-outline btn-sm" @click="closeUserModal">✕</button>
        </div>
        <p v-if="userModalLoading && !userModalData" class="text-sm" style="color: var(--text-muted)">Memuat profil pengguna...</p>
        <p v-else-if="userModalError" class="text-sm text-rose-400">{{ userModalError }}</p>
        <template v-else-if="userModalData">
          <div class="flex items-center gap-3.5">
            <img v-if="userModalData.avatar_url" :src="userModalData.avatar_url" :alt="userModalData.name" class="h-16 w-16 shrink-0 rounded-full object-cover" style="border: 2px solid var(--border-hover)" referrerpolicy="no-referrer" />
            <div v-else class="flex h-16 w-16 shrink-0 items-center justify-center rounded-full text-xl font-bold" style="background: rgba(56, 189, 248, 0.16); color: var(--accent-cyan); border: 2px solid var(--border-hover)">
              {{ (userModalData.name || '?').charAt(0).toUpperCase() }}
            </div>
            <div class="min-w-0 flex-1">
              <p class="truncate text-base font-bold">{{ userModalData.name }}</p>
              <p v-if="userModalData.email" class="break-all text-xs" style="color: var(--text-muted)">{{ userModalData.email }}</p>
              <p class="mt-1 text-[11px]" style="color: var(--text-dim)">Bergabung {{ formatUserDate(userModalData.created_at) }}</p>
            </div>
          </div>
          <div class="flex flex-wrap items-center gap-2 text-xs" style="color: var(--text-muted)">
            <span class="rounded-full px-2.5 py-1" style="background: var(--bg-input); border: 1px solid var(--border-subtle)">{{ userModalData.friends_count }} teman</span>
            <span class="rounded-full px-2.5 py-1" style="background: var(--bg-input); border: 1px solid var(--border-subtle)">{{ userModalData.posts_count }} postingan</span>
          </div>
          <div>
            <button v-if="userModalData.relation === 'none' && auth.user" type="button" class="btn btn-primary btn-sm" :disabled="friendBusyId === userModalData.id" @click="handleUserModalAction">Tambah Teman</button>
            <button v-else-if="userModalData.relation === 'request_sent'" type="button" class="btn btn-outline btn-sm" disabled>Menunggu Konfirmasi</button>
            <button v-else-if="userModalData.relation === 'request_received'" type="button" class="btn btn-primary btn-sm" :disabled="friendBusyId === userModalData.id" @click="handleUserModalAction">Terima Permintaan</button>
            <button v-else-if="userModalData.relation === 'friend'" type="button" class="btn btn-outline btn-sm text-rose-400" :disabled="friendBusyId === userModalData.id" @click="handleUserModalAction">Hapus Teman</button>
            <p v-else-if="userModalData.relation === 'none' && !auth.user" class="text-xs" style="color: var(--text-muted)">Login untuk menambah teman</p>
          </div>
          <div class="space-y-2 pt-3" style="border-top: 1px solid var(--border-subtle)">
            <p class="text-xs font-semibold uppercase tracking-wider" style="color: var(--accent-cyan)">Postingan Terbaru</p>
            <p v-if="userModalPosts.length === 0" class="text-xs" style="color: var(--text-muted)">Belum ada postingan yang dapat dilihat.</p>
            <div v-for="p in userModalPosts" :key="`um-${p.id}`" class="flex items-center gap-2.5 rounded-xl p-2" style="background: var(--bg-input); border: 1px solid var(--border-subtle)">
              <img v-if="p.media_url && resolvePostImageSrc(p)" :src="resolvePostImageSrc(p)" alt="Gambar postingan" class="h-11 w-11 shrink-0 rounded-lg object-cover" />
              <p class="min-w-0 flex-1 truncate text-xs">{{ p.content_text || (p.post_type === 'image' ? '📷 Foto' : '-') }}</p>
              <span class="shrink-0 text-[10px]" style="color: var(--text-dim)">{{ formatRelativeTime(p.created_at) }}</span>
            </div>
          </div>
        </template>
      </div>
    </div>
    </Teleport>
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

const TEXT_STYLES = [
  { id: 'classic', label: 'Modern' },
  { id: 'serif', label: 'Klasik' },
  { id: 'mono', label: 'Kode' },
  { id: 'script', label: 'Tulisan Tangan' },
  { id: 'neon', label: 'Neon' },
];

const TEXT_ALIGNS = [
  { id: 'center', label: 'Tengah', icon: '↔' },
  { id: 'left', label: 'Kiri', icon: '⇤' },
];

const VISIBILITY_OPTIONS = [
  { id: 'public', icon: '🌐', label: 'Publik', desc: 'Semua pengunjung dapat melihat' },
  { id: 'friends', icon: '👥', label: 'Teman', desc: 'Hanya Anda & teman mutual' },
  { id: 'private', icon: '🔒', label: 'Hanya Saya', desc: 'Khusus diri sendiri (gambar diproteksi)' },
];

const EMAIL_VISIBILITY_OPTIONS = [
  { id: 'public', icon: '🌐', label: 'Publik', desc: 'Email terlihat oleh semua pengunjung' },
  { id: 'friends', icon: '👥', label: 'Teman', desc: 'Email hanya terlihat oleh Anda & teman mutual' },
  { id: 'private', icon: '🔒', label: 'Hanya Saya', desc: 'Email hanya terlihat oleh Anda sendiri' },
];

const REACTIONS = [
  { id: 'like', emoji: '👍', label: 'Like' },
  { id: 'love', emoji: '❤️', label: 'Love' },
  { id: 'haha', emoji: '😂', label: 'Haha' },
  { id: 'wow', emoji: '😮', label: 'Wow' },
  { id: 'fire', emoji: '🔥', label: 'Fire' },
];

const googleBtnRef = ref(null);
const localAuthMode = ref('login');
const localAuthForm = reactive({
  name: '',
  email: '',
  password: '',
});
const imageInputRef = ref(null);
const avatarInputRef = ref(null);
const loadMoreSentinelRef = ref(null);
const lightboxUrl = ref('');

const showSettingsModal = ref(false);
const showUserModal = ref(false);
const userModalData = ref(null);
const userModalLoading = ref(false);
const userModalError = ref('');
const userModalPosts = ref([]);
const settingsSaving = ref(false);
const settingsError = ref('');
const closingAccount = ref(false);
const closeConfirmText = ref('');
const closeAccountError = ref('');
const settingsForm = reactive({
  name: '',
  emailVisibility: 'private',
  avatarFile: null,
  avatarPreviewUrl: '',
});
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
const updatingVisibilityId = ref(null);
const composer = reactive({
  postType: 'text',
  text: '',
  stylePreset: 'ocean',
  textStyle: 'classic',
  textAlign: 'center',
  visibility: 'public',
  imageFile: null,
  imagePreviewUrl: '',
});

const privateMediaUrls = reactive({});
const privateMediaLoading = reactive({});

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
let discoverRequestSeq = 0;
const friendsShowAll = ref(false);
const outgoingShowAll = ref(false);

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

const ALLOWED_PRESET_SET = new Set(STYLE_PRESETS.map((p) => p.id));
const ALLOWED_FONT_SET = new Set(TEXT_STYLES.map((t) => t.id));
const ALLOWED_ALIGN_SET = new Set(TEXT_ALIGNS.map((a) => a.id));

const resolveStyleClass = (preset) =>
  ALLOWED_PRESET_SET.has(preset) ? `pg-style-${preset}` : 'pg-style-ocean';
const resolveFontClass = (style) =>
  ALLOWED_FONT_SET.has(style) ? `pg-font-${style}` : 'pg-font-classic';
const resolveAlignClass = (align) =>
  ALLOWED_ALIGN_SET.has(align) ? `pg-align-${align}` : 'pg-align-center';

const formatVisibilityLabel = (visibility) => {
  const found = VISIBILITY_OPTIONS.find((v) => v.id === visibility);
  return found ? `${found.icon} ${found.label}` : '🌐 Publik';
};

const isPrivateMediaUrl = (url) => Boolean(url && url.includes('/v1/playground/media/'));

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
    fetch(post.media_url, { headers: authHeaders() })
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
    const params = new URLSearchParams({ limit: '10', filter: feedFilter.value });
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
    ensurePrivateMediaForPosts(posts.value);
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
    const params = new URLSearchParams({ limit: '10', filter: feedFilter.value });
    const res = await fetch(`${API_BASE}/v1/playground/posts?${params.toString()}`, {
      headers: authHeaders(),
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
    ensurePrivateMediaForPosts(posts.value);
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
  fd.append('visibility', composer.visibility);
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
        text_style: composer.postType === 'styled_text' ? composer.textStyle : 'classic',
        text_align: composer.postType === 'styled_text' ? composer.textAlign : 'center',
        visibility: composer.visibility,
        media_file_id: mediaFileId,
      }),
    });
    const data = await res.json().catch(() => ({}));
    if (!res.ok) {
      throw new Error(data.error || `Gagal membuat postingan (HTTP ${res.status})`);
    }
    posts.value = [data, ...posts.value];
    ensurePrivateMediaForPosts([data]);
    composer.text = '';
    clearSelectedImage();
    toast.showToast('Postingan berhasil diterbitkan!');
  } catch (err) {
    composerError.value = err.message || 'Gagal menerbitkan postingan.';
  } finally {
    posting.value = false;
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
        ...authHeaders(),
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
    toast.showToast('Masuk ke akun terlebih dahulu untuk memberi reaction.');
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

const COMMENTS_PAGE_LIMIT = 100;

const fetchComments = async (post) => {
  commentsLoading[post.id] = true;
  try {
    const params = new URLSearchParams({ limit: String(COMMENTS_PAGE_LIMIT) });
    const res = await fetch(`${API_BASE}/v1/playground/posts/${post.id}/comments?${params.toString()}`, {
      headers: authHeaders(),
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
      headers: authHeaders(),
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
        ...authHeaders(),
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
    post.comments_count = Math.max(0, (post.comments_count || 0) - 1);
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

const FRIENDS_PAGE_LIMIT = 100;
const DISCOVER_PAGE_LIMIT = 25;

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
      headers: authHeaders(),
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
      headers: authHeaders(),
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
        ...authHeaders(),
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
    if (data.status === 'accepted') await loadPosts(true);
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
      headers: authHeaders(),
    });
    const data = await res.json().catch(() => ({}));
    if (!res.ok) throw new Error(data.error || `HTTP ${res.status}`);
    toast.showToast(`Sekarang berteman mutual dengan ${targetUser.name}!`);
    await loadFriends(true);
    if (friendsTab.value === 'discover') await searchDiscoverUsers();
    await loadPosts(true);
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
      headers: authHeaders(),
    });
    if (!res.ok && res.status !== 204) {
      const data = await res.json().catch(() => ({}));
      throw new Error(data.error || `HTTP ${res.status}`);
    }
    toast.showToast('Relasi pertemanan diperbarui.');
    await loadFriends(true);
    if (friendsTab.value === 'discover') await searchDiscoverUsers();
    await loadPosts(true);
  } catch (err) {
    toast.showToast(err.message || 'Gagal memperbarui pertemanan.');
  } finally {
    friendBusyId.value = null;
  }
};

const formatUserDate = (value) => {
  const d = new Date(value);
  return Number.isNaN(d.getTime())
    ? '-'
    : new Intl.DateTimeFormat('id-ID', { dateStyle: 'long' }).format(d);
};

const loadUserModal = async (userId, silent = false) => {
  if (!silent) userModalLoading.value = true;
  userModalError.value = '';
  try {
    const res = await fetch(`${API_BASE}/v1/playground/users/${userId}`, {
      headers: authHeaders(),
    });
    const data = await res.json().catch(() => ({}));
    if (!res.ok) throw new Error(data.error || `HTTP ${res.status}`);
    userModalData.value = data;
    const pRes = await fetch(`${API_BASE}/v1/playground/posts?user_id=${userId}&limit=6`, {
      headers: authHeaders(),
    });
    if (pRes.ok) {
      const pData = await pRes.json();
      userModalPosts.value = pData.items || [];
      ensurePrivateMediaForPosts(userModalPosts.value);
    } else {
      userModalPosts.value = [];
    }
  } catch (err) {
    userModalError.value = err.message || 'Gagal memuat detail pengguna.';
  } finally {
    userModalLoading.value = false;
  }
};

const openUserModal = async (userId) => {
  if (!userId) return;
  showUserModal.value = true;
  userModalData.value = null;
  userModalPosts.value = [];
  await loadUserModal(userId);
};

const closeUserModal = () => {
  showUserModal.value = false;
  userModalData.value = null;
  userModalPosts.value = [];
  userModalError.value = '';
};

const handleUserModalAction = async () => {
  const u = userModalData.value;
  if (!u || !auth.user || friendBusyId.value) return;
  friendBusyId.value = u.id;
  try {
    let res;
    if (u.relation === 'none') {
      res = await fetch(`${API_BASE}/v1/playground/friends/request`, {
        method: 'POST',
        headers: { 'Content-Type': 'application/json', ...authHeaders() },
        body: JSON.stringify({ user_id: u.id }),
      });
    } else if (u.relation === 'request_received') {
      res = await fetch(`${API_BASE}/v1/playground/friends/${u.id}/accept`, {
        method: 'POST',
        headers: authHeaders(),
      });
    } else if (u.relation === 'friend') {
      res = await fetch(`${API_BASE}/v1/playground/friends/${u.id}`, {
        method: 'DELETE',
        headers: authHeaders(),
      });
    } else {
      return;
    }
    if (!res.ok && res.status !== 204) {
      const data = await res.json().catch(() => ({}));
      throw new Error(data.error || `HTTP ${res.status}`);
    }
    toast.showToast('Relasi pertemanan diperbarui.');
    await loadFriends(true);
    if (friendsTab.value === 'discover') await searchDiscoverUsers();
    await loadUserModal(u.id, true);
    await loadPosts(true);
  } catch (err) {
    toast.showToast(err.message || 'Gagal memperbarui pertemanan.');
  } finally {
    friendBusyId.value = null;
  }
};

const handleLogout = async () => {
  await auth.logout();
  clearPrivateMediaCache();
  feedFilter.value = 'all';
  friendsData.friends = [];
  friendsData.incomingRequests = [];
  friendsData.outgoingRequests = [];
  discoverUsersList.value = [];
  discoverNextCursor.value = null;
  discoverHasMore.value = false;
  friendsNextCursor.value = null;
  friendsHasMore.value = false;
  Object.keys(commentsMap).forEach((key) => delete commentsMap[key]);
  Object.keys(commentsNextCursor).forEach((key) => delete commentsNextCursor[key]);
  Object.keys(commentsHasMore).forEach((key) => delete commentsHasMore[key]);
  Object.keys(openComments).forEach((key) => delete openComments[key]);
  editingCommentId.value = null;
  await loadPosts(true);
  toast.showToast('Anda telah keluar.');
  await nextTick();
  initGoogleButton();
};

const clearSelectedAvatar = () => {
  if (settingsForm.avatarPreviewUrl) {
    URL.revokeObjectURL(settingsForm.avatarPreviewUrl);
  }
  settingsForm.avatarFile = null;
  settingsForm.avatarPreviewUrl = '';
};

const openSettingsModal = () => {
  if (!auth.user) return;
  clearSelectedAvatar();
  settingsForm.name = auth.user.name || '';
  settingsForm.emailVisibility = auth.user.email_visibility || 'private';
  settingsError.value = '';
  closeConfirmText.value = '';
  closeAccountError.value = '';
  showSettingsModal.value = true;
};

const closeSettingsModal = () => {
  if (settingsSaving.value || closingAccount.value) return;
  clearSelectedAvatar();
  showSettingsModal.value = false;
};

const triggerAvatarPicker = () => {
  if (avatarInputRef.value) {
    avatarInputRef.value.value = '';
    avatarInputRef.value.click();
  }
};

const handleAvatarSelected = (event) => {
  const file = event.target.files?.[0];
  if (!file) return;
  const allowedTypes = ['image/jpeg', 'image/png', 'image/webp', 'image/gif'];
  if (!allowedTypes.includes(file.type)) {
    toast.showToast('Format foto harus JPG, PNG, WebP, atau GIF.');
    return;
  }
  if (file.size > 5 * 1024 * 1024) {
    toast.showToast('Ukuran foto maksimal 5 MB.');
    return;
  }
  clearSelectedAvatar();
  settingsForm.avatarFile = file;
  settingsForm.avatarPreviewUrl = URL.createObjectURL(file);
};

const canSaveSettings = computed(() => {
  if (!auth.user) return false;
  const trimmedName = settingsForm.name.trim();
  const nameChanged = trimmedName.length > 0 && trimmedName !== (auth.user.name || '');
  const emailVisibilityChanged =
    (settingsForm.emailVisibility || 'private') !== (auth.user.email_visibility || 'private');
  return Boolean(settingsForm.avatarFile) || nameChanged || emailVisibilityChanged;
});

const syncUpdatedAuthorInFeed = (updatedUser) => {
  if (!updatedUser) return;
  for (const p of [...posts.value, ...pendingNewPosts.value]) {
    if (p.author?.id === updatedUser.id) {
      p.author.name = updatedUser.name;
      p.author.avatar_url = updatedUser.avatar_url;
      if (updatedUser.email) p.author.email = updatedUser.email;
    }
  }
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

const saveProfileSettings = async () => {
  if (!auth.user || settingsSaving.value || !canSaveSettings.value) return;
  settingsSaving.value = true;
  settingsError.value = '';
  try {
    let updatedUser = auth.user;
    if (settingsForm.avatarFile) {
      updatedUser = await auth.uploadProfileAvatar(settingsForm.avatarFile);
    }
    const trimmedName = settingsForm.name.trim();
    if (trimmedName && trimmedName !== (updatedUser?.name || '')) {
      updatedUser = await auth.updateProfileName(trimmedName);
    }
    if (
      (settingsForm.emailVisibility || 'private') !==
      (updatedUser?.email_visibility || 'private')
    ) {
      updatedUser = await auth.updatePrivacySettings(settingsForm.emailVisibility || 'private');
    }
    syncUpdatedAuthorInFeed(updatedUser);
    clearSelectedAvatar();
    showSettingsModal.value = false;
    toast.showToast('Pengaturan Playground berhasil diperbarui!');
  } catch (err) {
    settingsError.value = err.message || 'Gagal memperbarui profil.';
  } finally {
    settingsSaving.value = false;
  }
};

const handleCloseAccount = async () => {
  if (!auth.user || closingAccount.value) return;
  if (closeConfirmText.value.trim().toUpperCase() !== 'TUTUP AKUN') return;
  closingAccount.value = true;
  closeAccountError.value = '';
  try {
    await auth.closeAccount();
    clearSelectedAvatar();
    showSettingsModal.value = false;
    clearPrivateMediaCache();
    feedFilter.value = 'all';
    friendsData.friends = [];
    friendsData.incomingRequests = [];
    friendsData.outgoingRequests = [];
    discoverUsersList.value = [];
    discoverNextCursor.value = null;
    discoverHasMore.value = false;
    friendsNextCursor.value = null;
    friendsHasMore.value = false;
    Object.keys(openComments).forEach((k) => delete openComments[k]);
    Object.keys(commentsMap).forEach((k) => delete commentsMap[k]);
    Object.keys(commentsNextCursor).forEach((k) => delete commentsNextCursor[k]);
    Object.keys(commentsHasMore).forEach((k) => delete commentsHasMore[k]);
    await loadPosts(true);
    toast.showToast('Akun Playground Anda telah ditutup permanen.');
    await nextTick();
    initGoogleButton();
  } catch (err) {
    closeAccountError.value = err.message || 'Gagal menutup akun.';
  } finally {
    closingAccount.value = false;
  }
};

const submitLocalAuth = async () => {
  if (auth.signingIn) return;
  try {
    if (localAuthMode.value === 'register') {
      await auth.registerLocal(localAuthForm.name.trim(), localAuthForm.email.trim(), localAuthForm.password);
      toast.showToast('Akun lokal berhasil dibuat dan Anda telah masuk!');
    } else {
      await auth.loginLocal(localAuthForm.email.trim(), localAuthForm.password);
      toast.showToast('Berhasil masuk dengan akun lokal!');
    }
    localAuthForm.password = '';
    await Promise.all([loadPosts(true), loadFriends(true)]);
  } catch (err) {
    toast.showToast(err.message || 'Gagal memproses login lokal.');
  }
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
        await Promise.all([loadPosts(true), loadFriends(true)]);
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
  if (auth.user) {
    await loadFriends(true);
  }
  await nextTick();
  setupInfiniteScroll();
  startAutoRefresh();
  document.addEventListener('visibilitychange', handleVisibilityChange);
  initGoogleButton();
});

onUnmounted(() => {
  stopAutoRefresh();
  clearSelectedAvatar();
  clearPrivateMediaCache();
  document.removeEventListener('visibilitychange', handleVisibilityChange);
  if (feedObserver) {
    feedObserver.disconnect();
    feedObserver = null;
  }
});
</script>

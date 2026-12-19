# 💬 Idebox Playground

Aplikasi web sosial media ringan yang berjalan dengan **Bun + Vue 3 + Vite + Tailwind CSS**, mewarisi penuh sistem desain (*dark/light mode*, tipografi, ambient grid, navbar & footer) dari repositori [`portofolio`](https://github.com/bie71/portofolio) dan ditenagai oleh [`idebox-api`](https://github.com/bie71/idebox-api).

🌐 **Live Site:** [https://playground.idebox.my.id/](https://playground.idebox.my.id/)  
🏠 **Portofolio:** [https://www.idebox.my.id/](https://www.idebox.my.id/)  
🔌 **Backend API:** [https://api.idebox.my.id/](https://api.idebox.my.id/)

---

## ✨ Fitur Utama

1. **Design Inheritance & Sinkronisasi Menu Dinamis:**
   - Mewarisi token warna, gradien ambient, *dark/light mode* (`portfolio-theme`), serta lebar kontainer (`1320px`) navbar & footer dari `portofolio`.
   - Memuat konfigurasi brand, grup menu dropdown (`Idebox` → Tools, News, Docs, Playground), dan footer secara langsung dari `GET /v1/site/config`.

2. **Public Read-Only + Wajib Login Akun Google:**
   - Pengunjung tanpa login dapat membaca postingan **Publik** dan komentarnya (*read-only*).
   - Membuat postingan, memberi reaction, menulis/mengedit/menghapus komentar, serta mengelola pertemanan mutual mewajibkan login menggunakan **Google Sign-In** (`POST /v1/auth/google`).
   - **Khusus development lokal:** jika `idebox-api` dijalankan dengan `LOCAL_AUTH_ENABLED=true`, tersedia registrasi/login email+password lokal (`POST /v1/auth/local/register` & `/login`) tanpa Google. Default production `false` (endpoint mengembalikan `403`).
   - **Penyimpanan media (Google Drive / MinIO):** default memakai Google Drive. Jika `idebox-api` dikonfigurasi dengan `MINIO_ENDPOINT`, `MINIO_ACCESS_KEY`, dan `MINIO_SECRET_KEY` (lokal misal MinIO di Podman `http://minio-local:9000`, atau MinIO production di network internal Podman), foto postingan, avatar, media admin, dan media Inbox disimpan ke MinIO. Folder/prefix Inbox diatur server lewat `GDRIVE_INBOX_FOLDER_ID` atau `MINIO_INBOX_PREFIX` (dashboard admin juga tersedia). Jika keduanya aktif, MinIO diprioritaskan. Lihat panduan lengkap di README `idebox-api`.
   - Info profil (foto profil, nama, email), filter feed (**Semua / Teman / Saya**), widget **Pertemanan Mutual** (daftar teman, permintaan masuk, cari user Google), tombol **⚙️ Pengaturan Akun** (ubah foto profil, ubah nama tampilan, atau **Tutup Akun Permanen**), dan tombol keluar diletakkan di **sidebar kiri** (sticky di desktop, tepat di bawah judul pada mobile).

3. **Tiga Mode Postingan, Gaya Teks & Privasi:**
   - **Teks Biasa:** Status hingga 2.000 karakter.
   - **Styled Text (ala Facebook):** Kartu status dengan latar gradien berwarna (maks 220 karakter), 6 tema latar (`ocean`, `sunset`, `emerald`, `violet`, `midnight`, `coral`), **5 gaya font** (`classic`, `serif`, `mono`, `script`, `neon`), serta perataan teks (**Tengah / Kiri**).
   - **Foto / Gambar (Google Drive / MinIO):** Upload gambar JPG, PNG, WebP, atau GIF (maks 5 MB) melalui `idebox-api` (`POST /v1/playground/media/upload`) ke storage aktif (Google Drive atau MinIO) dengan lightbox preview.
   - **Kontrol Privasi (`Publik`, `Teman`, `Hanya Saya`):** Bisa dipilih saat membuat post maupun diubah belakangan oleh pemilik (`PATCH /v1/playground/posts/{id}`). Gambar berstatus `private` dilindungi **hak khusus** (tidak diberi izin publik di Google Drive, dimuat via `fetch` terautentikasi `GET /v1/playground/media/{id}`; berlaku sama untuk MinIO).

4. **Reaction & Komentar (Bisa Edit & Hapus):**
   - 5 pilihan reaction (`👍 Like`, `❤️ Love`, `😂 Haha`, `😮 Wow`, `🔥 Fire`) yang bisa di-toggle atau diganti.
   - Komentar dapat ditambah, **diedit inline** oleh pemilik komentar (`PATCH /v1/playground/comments/{id}` dengan penanda `(diedit)`), maupun dihapus.

5. **Inbox Chat Pribadi Khusus Teman Mutual:**
   - Tombol **💬 Chat** pada daftar teman mutual (`PlaygroundFriendsTab`) atau modal detail pengguna, plus tombol **✉️ Inbox** dengan badge unread di header feed.
   - Chat teks, kirim gambar, dan **foto sekali lihat (view-once)** yang hanya bisa dibuka sekali (blob URL tanpa URL publik, `Cache-Control: no-store`, objek media dihapus setelah dibuka).
   - Daftar percakapan & pesan memakai cursor pagination (muat percakapan/pesan lama), polling pesan baru & ringkasan unread.

6. **Notifikasi Update + Suara ala Facebook:**
   - Polling 10 detik saat tab aktif mendeteksi postingan baru, permintaan pertemanan masuk, permintaan teman diterima, komentar pada postingan sendiri, reaction pada postingan sendiri, dan pesan Inbox baru.
   - Lonceng notifikasi dengan badge & dropdown, toast, serta suara chime via Web Audio API (tanpa aset audio). Preferensi suara disimpan di `localStorage` dan AudioContext di-unlock lewat gesture pertama pengguna.

7. **Keamanan Anti-Spam & Anti-Injection:**
   - **Anti-Spam:** Rate limiter per user & IP untuk upload, buat post, komentar, edit komentar, dan reaction; plus deteksi teks duplikat.
   - **Anti-Injection:** Seluruh teks user di-render sebagai plain text (tanpa `v-html`), sanitasi karakter kontrol di backend, validasi **magic bytes** file gambar (menolak SVG/HTML), allowlist `style_preset`, serta verifikasi kepemilikan media (anti-IDOR).

8. **Terpantau di Admin Dashboard (`/_manage-data`):**
   - Seluruh user Google (foto profil, nama, email), statistik post/like/komentar, daftar siapa saja yang memberi reaction/like, daftar komentar, blokir/aktifkan user, serta hapus post/komentar dapat dikelola dari tab **Playground** di Admin Dashboard portofolio.

---

## 🛠️ Tech Stack

| Komponen | Teknologi |
|---|---|
| **Runtime & Server** | **Bun 1.4+** (`Bun.serve()` di [`server.ts`](server.ts)) |
| **Frontend Framework** | **Vue 3** (`<script setup>`), **Pinia** |
| **Build Tool & Styling** | **Vite 6**, **Tailwind CSS 3**, CSS Variables (`src/assets/theme.css`) |
| **Autentikasi** | **Google Identity Services (`id_token`)** → diverifikasi oleh `idebox-api` |
| **Container & Proxy** | `oven/bun:1-alpine` → GHCR → **Podman Quadlet** + **Caddy** (`playground.idebox.my.id`) |

---

## 📁 Struktur Proyek

```text
playground/
├── .github/workflows/deploy.yml   # Build image & deploy SSH ke Podman Quadlet VPS
├── Dockerfile                     # Multi-stage oven/bun:1-alpine
├── server.ts                      # HTTP static + SPA fallback server via Bun.serve()
├── index.html                     # Entry HTML + Google Identity Services script
├── package.json                   # Script Bun (dev, build, preview, serve)
├── postcss.config.js              # Config PostCSS/Tailwind
├── tailwind.config.js             # Config Tailwind (container 1320px selaras portofolio)
├── vite.config.js                 # Config Vite (VITE_BASE_PATH, default '/')
└── src/
    ├── assets/
    │   ├── theme.css              # Design tokens, header/footer, & preset kartu styled text
    │   └── main.css               # Tailwind directives
    ├── components/
    │   ├── AmbientBackground.vue  # Latar ambient glow & blueprint grid
    │   ├── HeaderNav.vue          # Navbar dengan dropdown grup menu & theme toggle
    │   ├── FooterSection.vue      # Footer selaras portofolio + tombol Ke Atas
    │   ├── ToastNotification.vue  # Notifikasi toast
    │   └── playground/
    │       ├── PlaygroundFeed.vue              # Halaman utama feed & orkestrasi composable
    │       ├── NotificationBell.vue            # Lonceng, badge & dropdown notifikasi
    │       ├── PlaygroundAuthCard.vue          # Kartu profil / login Google & akun lokal
    │       ├── PlaygroundFriendsCard.vue       # Kartu pertemanan mutual & tab
    │       ├── PlaygroundFriendsTab.vue        # Daftar teman & permintaan terkirim
    │       ├── PlaygroundFriendRequestsTab.vue # Permintaan pertemanan masuk
    │       ├── PlaygroundFriendDiscoverTab.vue # Pencarian pengguna
    │       ├── PlaygroundComposer.vue          # Composer teks, styled text & gambar
    │       ├── PlaygroundPostCard.vue          # Kartu postingan, reaction & aksi
    │       ├── PlaygroundComments.vue          # Daftar, edit & form komentar
    │       ├── PlaygroundLightbox.vue          # Modal preview gambar
    │       ├── PlaygroundInboxPanel.vue        # Panel modal Inbox chat pribadi
    │       ├── PlaygroundInboxConversationList.vue # Daftar percakapan Inbox + unread
    │       ├── PlaygroundInboxThread.vue       # Thread pesan, kirim teks/gambar/view-once
    │       ├── PlaygroundInboxViewOnceModal.vue # Modal foto sekali lihat
    │       ├── PlaygroundSettingsModal.vue     # Pengaturan profil & tutup akun
    │       └── PlaygroundUserModal.vue         # Modal detail pengguna
    ├── composables/
    │   ├── usePlaygroundFeed.js        # Feed, filter, auto-refresh, media private, infinite scroll
    │   ├── usePlaygroundComments.js    # Komentar, edit/hapus & pagination
    │   ├── usePlaygroundComposer.js    # Draft & submit postingan + upload gambar
    │   ├── usePlaygroundFriends.js     # Teman, permintaan & discover
    │   ├── usePlaygroundNotifications.js # Snapshot & polling notifikasi
    │   ├── usePlaygroundInbox.js       # State Inbox, polling pesan/unread, media & view-once
    │   └── usePlaygroundProfile.js     # Pengaturan akun & tutup akun
    ├── constants/
    │   └── playground.js          # Opsi composer, style, visibilitas, reaction & limit
    ├── stores/
    │   ├── auth.js                # State & token sesi Google / akun lokal
    │   ├── notifications.js       # State notifikasi, preferensi suara & Web Audio chime
    │   ├── siteNav.js             # Sinkronisasi brand, menu & footer dari /v1/site/config
    │   ├── theme.js               # Dark/light mode state
    │   └── toast.js               # Toast notification state
    └── utils/
        └── playground.js          # Formatter, resolver class & validasi file gambar
```

---

## 💻 Menjalankan di Lokal (Bun)

Pastikan **Bun** (`>= 1.1`) sudah terpasang:

```bash
# Install dependencies
bun install

# Jalankan development server (http://localhost:5173)
bun run dev

# Build production ke ./dist
bun run build

# Jalankan server produksi lokal dengan Bun.serve() (http://localhost:4174)
bun run serve
```

### Environment Variables (Opsional)

| Variable | Default | Deskripsi |
|---|---|---|
| `PORT` | `4174` | Port server `Bun.serve()` |
| `VITE_BASE_PATH` | `/` | Base path build Vite |
| `VITE_API_BASE` | `https://api.idebox.my.id` | Base URL backend `idebox-api` |
| `VITE_PORTFOLIO_ORIGIN` | `https://www.idebox.my.id` | Origin situs portofolio untuk tautan navbar/footer |
| `VITE_GOOGLE_CLIENT_ID` | *(diambil dari `/v1/auth/google/config`)* | Override opsional Google OAuth Web Client ID |

---

## 🚢 Deployment (GitHub Actions → Podman Quadlet + Caddy)

Setiap push ke branch `main`, [`.github/workflows/deploy.yml`](.github/workflows/deploy.yml) membangun image `ghcr.io/bie71/playground:latest`, mengunggahnya ke GHCR, lalu me-restart unit Quadlet `idebox-playground.service` di VPS (`127.0.0.1:4174`) di belakang **Caddy** (`playground.idebox.my.id`).

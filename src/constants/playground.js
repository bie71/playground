export const COMPOSER_MODES = [
  { id: 'text', label: 'Teks', icon: '📝' },
  { id: 'styled_text', label: 'Styled Text', icon: '🎨' },
  { id: 'image', label: 'Foto / Gambar', icon: '🖼️' },
];

export const STYLE_PRESETS = [
  { id: 'ocean', label: 'Ocean Blue' },
  { id: 'sunset', label: 'Sunset Pink' },
  { id: 'emerald', label: 'Emerald Teal' },
  { id: 'violet', label: 'Violet Glow' },
  { id: 'midnight', label: 'Midnight Cyan' },
  { id: 'coral', label: 'Coral Rose' },
];

export const TEXT_STYLES = [
  { id: 'classic', label: 'Modern' },
  { id: 'serif', label: 'Klasik' },
  { id: 'mono', label: 'Kode' },
  { id: 'script', label: 'Tulisan Tangan' },
  { id: 'neon', label: 'Neon' },
];

export const TEXT_ALIGNS = [
  { id: 'center', label: 'Tengah', icon: '↔' },
  { id: 'left', label: 'Kiri', icon: '⇤' },
];

export const VISIBILITY_OPTIONS = [
  { id: 'public', icon: '🌐', label: 'Publik', desc: 'Semua pengunjung dapat melihat' },
  { id: 'friends', icon: '👥', label: 'Teman', desc: 'Hanya Anda & teman mutual' },
  { id: 'private', icon: '🔒', label: 'Hanya Saya', desc: 'Khusus diri sendiri (gambar diproteksi)' },
];

export const EMAIL_VISIBILITY_OPTIONS = [
  { id: 'public', icon: '🌐', label: 'Publik', desc: 'Email terlihat oleh semua pengunjung' },
  { id: 'friends', icon: '👥', label: 'Teman', desc: 'Email hanya terlihat oleh Anda & teman mutual' },
  { id: 'private', icon: '🔒', label: 'Hanya Saya', desc: 'Email hanya terlihat oleh Anda sendiri' },
];

export const REACTIONS = [
  { id: 'like', emoji: '👍', label: 'Like' },
  { id: 'love', emoji: '❤️', label: 'Love' },
  { id: 'haha', emoji: '😂', label: 'Haha' },
  { id: 'wow', emoji: '😮', label: 'Wow' },
  { id: 'fire', emoji: '🔥', label: 'Fire' },
];

export const ALLOWED_IMAGE_TYPES = ['image/jpeg', 'image/png', 'image/webp', 'image/gif'];
export const MAX_IMAGE_SIZE = 5 * 1024 * 1024;

export const FEED_PAGE_LIMIT = 10;
export const COMMENTS_PAGE_LIMIT = 100;
export const FRIENDS_PAGE_LIMIT = 100;
export const DISCOVER_PAGE_LIMIT = 25;
export const AUTO_REFRESH_MS = 20000;
export const NOTIFICATION_POLL_MS = 10000;

import {
  ALLOWED_IMAGE_TYPES,
  MAX_IMAGE_SIZE,
  REACTIONS,
  STYLE_PRESETS,
  TEXT_ALIGNS,
  TEXT_STYLES,
  VISIBILITY_OPTIONS,
} from '../constants/playground';

const ALLOWED_PRESET_SET = new Set(STYLE_PRESETS.map((p) => p.id));
const ALLOWED_FONT_SET = new Set(TEXT_STYLES.map((t) => t.id));
const ALLOWED_ALIGN_SET = new Set(TEXT_ALIGNS.map((a) => a.id));

export const authHeaders = (token) =>
  token ? { Authorization: `Bearer ${token}` } : {};

export const resolveStyleClass = (preset) =>
  ALLOWED_PRESET_SET.has(preset) ? `pg-style-${preset}` : 'pg-style-ocean';

export const resolveFontClass = (style) =>
  ALLOWED_FONT_SET.has(style) ? `pg-font-${style}` : 'pg-font-classic';

export const resolveAlignClass = (align) =>
  ALLOWED_ALIGN_SET.has(align) ? `pg-align-${align}` : 'pg-align-center';

export const formatVisibilityLabel = (visibility) => {
  const found = VISIBILITY_OPTIONS.find((v) => v.id === visibility);
  return found ? `${found.icon} ${found.label}` : '🌐 Publik';
};

export const isPrivateMediaUrl = (url) =>
  Boolean(url && url.includes('/v1/playground/media/'));

export const summarizeBreakdown = (bd = {}) =>
  REACTIONS.filter((r) => (bd[r.id] || 0) > 0)
    .map((r) => `${r.emoji} ${bd[r.id]}`)
    .join(' ');

export const formatRelativeTime = (iso) => {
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

export const formatUserDate = (value) => {
  const d = new Date(value);
  return Number.isNaN(d.getTime())
    ? '-'
    : new Intl.DateTimeFormat('id-ID', { dateStyle: 'long' }).format(d);
};

export const postSnippet = (post, maxLength = 72) => {
  const text = (post?.content_text || '').replace(/\s+/g, ' ').trim();
  if (text) return text.length > maxLength ? `${text.slice(0, maxLength)}…` : text;
  return post?.post_type === 'image' ? '📷 Foto' : 'Postingan';
};

export const validateImageFile = (file, noun = 'gambar') => {
  if (!file) return '';
  if (!ALLOWED_IMAGE_TYPES.includes(file.type)) {
    return `Format ${noun} harus JPG, PNG, WebP, atau GIF.`;
  }
  if (file.size > MAX_IMAGE_SIZE) {
    return `Ukuran ${noun} maksimal 5 MB.`;
  }
  return '';
};

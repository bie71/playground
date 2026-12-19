<template>
  <section class="pg-card p-5">
    <div class="mb-4 flex flex-wrap items-center gap-2">
      <button
        v-for="mode in COMPOSER_MODES"
        :key="mode.id"
        type="button"
        class="btn btn-sm"
        :class="state.composer.postType === mode.id ? 'btn-primary' : 'btn-outline'"
        @click="state.switchMode(mode.id)"
      >
        <span>{{ mode.icon }}</span>
        <span>{{ mode.label }}</span>
      </button>
    </div>

    <!-- Mode 1: Plain Text -->
    <div v-if="state.composer.postType === 'text'">
      <textarea
        v-model="state.composer.text"
        rows="3"
        maxlength="2000"
        class="pg-input resize-y"
        placeholder="Apa yang sedang Anda pikirkan hari ini?"
      ></textarea>
      <div class="mt-1 flex justify-end text-xs" style="color: var(--text-dim)">
        {{ state.composer.text.length }} / 2000
      </div>
    </div>

    <!-- Mode 2: Facebook-style Styled Text -->
    <div v-else-if="state.composer.postType === 'styled_text'">
      <div
        class="pg-styled-box mb-3"
        :class="[resolveStyleClass(state.composer.stylePreset), resolveAlignClass(state.composer.textAlign)]"
      >
        <textarea
          v-model="state.composer.text"
          rows="3"
          maxlength="220"
          class="w-full resize-none bg-transparent text-white placeholder-white/70 outline-none"
          :class="[
            resolveFontClass(state.composer.textStyle),
            state.composer.textAlign === 'left' ? 'text-left' : 'text-center',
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
                state.composer.stylePreset === preset.id ? 'scale-110 ring-2 ring-white' : 'opacity-75 hover:opacity-100',
              ]"
              @click="state.composer.stylePreset = preset.id"
            ></button>
          </div>
          <span class="text-xs" style="color: var(--text-dim)">
            {{ state.composer.text.length }} / 220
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
                state.composer.textStyle === ts.id
                  ? 'background: rgba(56, 189, 248, 0.2); border: 1px solid rgba(56, 189, 248, 0.6); color: var(--accent-cyan); font-weight: 700;'
                  : 'background: var(--bg-input); border: 1px solid var(--border-subtle); color: var(--text-muted);'
              "
              @click="state.composer.textStyle = ts.id"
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
                state.composer.textAlign === al.id
                  ? 'background: rgba(56, 189, 248, 0.2); border: 1px solid rgba(56, 189, 248, 0.6); color: var(--accent-cyan); font-weight: 700;'
                  : 'background: var(--bg-input); border: 1px solid var(--border-subtle); color: var(--text-muted);'
              "
              @click="state.composer.textAlign = al.id"
            >
              {{ al.icon }} {{ al.label }}
            </button>
          </div>
        </div>
      </div>
    </div>

    <!-- Mode 3: Image Upload (Google Drive / MinIO) -->
    <div v-else-if="state.composer.postType === 'image'" class="space-y-3">
      <div
        class="flex flex-col items-center justify-center rounded-xl border border-dashed p-5 text-center"
        style="border-color: var(--border-hover); background: var(--bg-input)"
      >
        <input
          ref="imageInputRef"
          type="file"
          accept="image/jpeg,image/png,image/webp,image/gif"
          class="hidden"
          @change="handleFileChange"
        />
        <template v-if="state.composer.imagePreviewUrl">
          <img
            :src="state.composer.imagePreviewUrl"
            alt="Preview gambar"
            class="mb-3 max-h-72 rounded-xl object-contain"
          />
          <div class="flex gap-2">
            <button type="button" class="btn btn-outline btn-sm" @click="triggerImagePicker">
              Ganti Gambar
            </button>
            <button type="button" class="btn btn-outline btn-sm text-rose-400" @click="state.clearSelectedImage">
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
        v-model="state.composer.text"
        rows="2"
        maxlength="2000"
        class="pg-input resize-y"
        placeholder="Tulis caption foto (opsional)..."
      ></textarea>
    </div>

    <p v-if="state.composerError" class="mt-3 text-xs text-rose-400">{{ state.composerError }}</p>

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
            state.composer.visibility === vis.id
              ? 'background: rgba(56, 189, 248, 0.2); border: 1px solid rgba(56, 189, 248, 0.55); color: var(--accent-cyan); font-weight: 700;'
              : 'background: var(--bg-input); border: 1px solid var(--border-subtle); color: var(--text-muted);'
          "
          @click="state.composer.visibility = vis.id"
        >
          {{ vis.icon }} {{ vis.label }}
        </button>
      </div>

      <button
        type="button"
        class="btn btn-primary"
        :disabled="state.posting || !state.canSubmitPost"
        @click="state.submitPost"
      >
        {{ state.posting ? 'Mengirim...' : 'Posting Sekarang' }}
      </button>
    </div>
    <p v-if="state.composer.postType === 'image' && state.composer.visibility === 'private'" class="mt-2 text-[11px]" style="color: var(--accent-cyan)">
      🔒 Mode Hanya Saya aktif: gambar tidak dibuat publik di Drive dan hanya bisa diakses melalui sesi terautentikasi Anda (serta moderasi admin).
    </p>
  </section>
</template>

<script setup>
import { ref } from 'vue';
import {
  COMPOSER_MODES,
  STYLE_PRESETS,
  TEXT_ALIGNS,
  TEXT_STYLES,
  VISIBILITY_OPTIONS,
} from '../../constants/playground';
import {
  resolveAlignClass,
  resolveFontClass,
  resolveStyleClass,
} from '../../utils/playground';

const props = defineProps({
  state: { type: Object, required: true },
});

const imageInputRef = ref(null);

const triggerImagePicker = () => {
  if (imageInputRef.value) {
    imageInputRef.value.value = '';
    imageInputRef.value.click();
  }
};

const handleFileChange = (event) => {
  const file = event.target.files?.[0];
  if (!file) return;
  props.state.handleImageSelected(file);
};
</script>

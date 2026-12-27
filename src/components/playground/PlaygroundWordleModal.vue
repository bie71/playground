<template>
  <div
    class="fixed inset-0 z-[120] flex items-center justify-center bg-black/75 p-4"
    @click.self="close"
  >
    <div
      class="pg-card flex max-h-[92dvh] w-full max-w-md flex-col overflow-hidden"
      role="dialog"
      aria-modal="true"
      aria-labelledby="wordle-title"
    >
      <div class="flex shrink-0 items-center justify-between gap-2 px-5 py-3" style="border-bottom: 1px solid var(--border-subtle)">
        <div>
          <h2 id="wordle-title" class="text-base font-extrabold">Wordle Harian 🟩</h2>
          <p class="text-[11px]" style="color: var(--text-dim)">
            Tebak kata 5 huruf • {{ wordle.winnersToday }} pemenang hari ini
          </p>
        </div>
        <button type="button" class="btn btn-outline btn-sm" aria-label="Tutup Wordle" @click="close">✕</button>
      </div>

      <div class="min-h-0 flex-1 overflow-y-auto px-5 py-4">
        <p v-if="wordle.loading" class="py-8 text-center text-sm" style="color: var(--text-muted)">Memuat...</p>
        <template v-else>
          <div class="space-y-1.5">
            <div
              v-for="(g, gi) in wordle.guesses"
              :key="gi"
              class="flex gap-1.5"
              role="img"
              :aria-label="`Tebakan ${gi + 1}: ${g.guess}`"
            >
              <span
                v-for="(t, ti) in g.tiles"
                :key="ti"
                class="flex h-11 w-11 items-center justify-center rounded-lg text-lg font-extrabold uppercase"
                :style="tileStyle(t.state)"
              >{{ t.letter }}</span>
            </div>
            <div
              v-for="n in emptyRows"
              :key="`empty-${n}`"
              class="flex gap-1.5"
              aria-hidden="true"
            >
              <span
                v-for="c in 5"
                :key="c"
                class="flex h-11 w-11 items-center justify-center rounded-lg text-lg font-extrabold"
                style="border: 1px dashed var(--border-subtle); color: var(--text-dim)"
              ></span>
            </div>
          </div>

          <p
            v-if="wordle.clue && !wordle.solved"
            class="mb-3 rounded-lg px-3 py-2 text-xs"
            style="background: var(--bg-input); border: 1px dashed var(--border-subtle); color: var(--text-muted)"
          >
            💡 Clue: {{ wordle.clue }}
          </p>

          <p v-if="wordle.error" class="mt-3 text-xs text-rose-400">{{ wordle.error }}</p>

          <div v-if="wordle.solved" class="mt-4 rounded-xl p-4 text-center" style="background: rgba(16, 185, 129, 0.12); border: 1px solid rgba(16, 185, 129, 0.3)">
            <p class="text-sm font-bold" style="color: #6ee7b7">
              {{ wordle.won ? '🎉 Berhasil! Kata hari ini:' : 'Kesempatan habis.' }}
            </p>
            <p class="mt-1 text-lg font-extrabold uppercase tracking-widest">{{ wordle.answer }}</p>
            <button
              v-if="wordle.shareText"
              type="button"
              class="btn btn-primary btn-sm mt-3"
              @click="wordle.share()"
            >
              📋 Salin Hasil (share emoji)
            </button>
          </div>

          <form v-else class="mt-4 flex gap-2" @submit.prevent="wordle.submit()">
            <input
              v-model="wordle.draft"
              type="text"
              inputmode="latin"
              autocomplete="off"
              maxlength="5"
              class="pg-input flex-1 text-center text-lg font-extrabold uppercase tracking-[0.3em]"
              placeholder="?????"
              :disabled="wordle.submitting"
              aria-label="Tebakan kata"
              @input="wordle.draft = wordle.draft.toLowerCase().replace(/[^a-z]/g, '')"
            />
            <button
              type="submit"
              class="btn btn-primary btn-sm"
              :disabled="wordle.submitting || wordle.draft.length !== 5"
            >
              {{ wordle.submitting ? '...' : 'Tebak' }}
            </button>
          </form>
        </template>
      </div>
    </div>
  </div>
</template>

<script setup>
import { computed } from 'vue';

const props = defineProps({
  wordle: { type: Object, required: true },
});

const emit = defineEmits(['close']);

const emptyRows = computed(() =>
  Math.max(0, props.wordle.MAX_GUESSES - props.wordle.guesses.length),
);

const tileStyle = (state) => {
  if (state === 'correct') {
    return 'background: rgba(16, 185, 129, 0.85); color: #fff; border: 1px solid rgba(16, 185, 129, 1);';
  }
  if (state === 'present') {
    return 'background: rgba(234, 179, 8, 0.85); color: #fff; border: 1px solid rgba(234, 179, 8, 1);';
  }
  return 'background: var(--bg-input); color: var(--text-main); border: 1px solid var(--border-subtle);';
};

const close = () => emit('close');
</script>

<template>
  <section v-if="streak.state.loaded" class="pg-card p-5">
    <div class="flex items-start justify-between gap-3">
      <div>
        <p class="text-xs font-semibold uppercase tracking-wider" style="color: var(--accent-cyan)">
          Streak & Lencana
        </p>
        <p class="mt-1 text-2xl font-extrabold">
          🔥 {{ streak.state.currentStreak }} hari
        </p>
        <p class="text-[11px]" style="color: var(--text-dim)">
          Rekor {{ streak.state.bestStreak }} hari • total {{ streak.state.totalDays }} hari aktif
        </p>
      </div>
      <button
        type="button"
        class="btn btn-outline btn-sm"
        title="Main Wordle harian"
        @click="$emit('open-wordle')"
      >
        🟩 Wordle
      </button>
    </div>

    <div v-if="streak.state.achievements.length > 0" class="mt-4 pt-3" style="border-top: 1px solid var(--border-subtle)">
      <p class="text-[11px] font-semibold" style="color: var(--text-muted)">
        {{ streak.state.achievements.length }} lencana terkoleksi
      </p>
      <div class="mt-2 flex flex-wrap gap-1.5">
        <span
          v-for="a in streak.state.achievements"
          :key="a.id"
          class="inline-flex items-center gap-1 rounded-full px-2 py-0.5 text-[11px] font-medium"
          style="background: var(--bg-input); border: 1px solid var(--border-subtle); color: var(--text-muted)"
          :title="`${a.label}: ${a.description}`"
        >
          <span aria-hidden="true">{{ a.emoji }}</span>
          {{ a.label }}
        </span>
      </div>
    </div>
  </section>
</template>

<script setup>
defineProps({
  streak: { type: Object, required: true },
});
defineEmits(['open-wordle']);
</script>

<script lang="ts">
import { ChevronLeft, ChevronRight, Pause, Play, RotateCcw } from '@lucide/svelte';

interface Row {
  line: number;
  raw: string;
  id: string;
  origen: string;
}

const ROWS: Row[] = [
  { line: 1, raw: 'review,global', id: 'review', origen: 'global' },
  { line: 2, raw: 'deploy,proyecto', id: 'deploy', origen: 'proyecto' },
  { line: 3, raw: 'review,proyecto', id: 'review', origen: 'proyecto' },
  { line: 4, raw: 'format,global', id: 'format', origen: 'global' },
  { line: 5, raw: 'deploy,equipo', id: 'deploy', origen: 'equipo' },
  { line: 6, raw: 'review,equipo', id: 'review', origen: 'equipo' },
];

const TOTAL_STEPS = ROWS.length + 1; // 0 = vacío, 1..6 = filas, 7 = informe final
let step = $state(0);
let playing = $state(false);

$effect(() => {
  if (!playing) return;
  const timer = setInterval(() => {
    if (step >= TOTAL_STEPS) {
      playing = false;
    } else {
      step = step + 1;
    }
  }, 1100);
  return () => clearInterval(timer);
});

const buckets = $derived.by(() => {
  const map = new Map<string, string[]>();
  const upto = Math.min(step, ROWS.length);
  for (let i = 0; i < upto; i++) {
    const row = ROWS[i];
    const list = map.get(row.id) ?? [];
    map.set(row.id, [...list, row.origen]);
  }
  const entries = [...map.entries()].map(([id, fuentes]) => ({
    id,
    fuentes,
    extra: Math.max(0, fuentes.length - 1),
  }));
  if (step === TOTAL_STEPS) {
    entries.sort((a, b) => a.id.localeCompare(b.id));
  }
  return entries;
});

const activeRow = $derived(step >= 1 && step <= ROWS.length ? ROWS[step - 1] : null);
const narration = $derived.by(() => {
  if (step === 0)
    return 'Iniciamos con un Map<str, Vec<str>> vacío. Saltamos la cabecera "id,origen" (for i in 1..filas.len()).';
  if (activeRow) {
    const currentCount = buckets.find((b) => b.id === activeRow.id)?.fuentes.length ?? 1;
    return currentCount === 1
      ? `registro("${activeRow.raw}") devuelve .Some(("${activeRow.id}", "${activeRow.origen}")). Primera vez que vemos "${activeRow.id}": creamos su lista.`
      : `Colisión detectada en "${activeRow.id}": agregamos "${activeRow.origen}" (ahora tiene ${currentCount} copias → ${currentCount - 1} extra).`;
  }
  return 'Ordenamos las llaves (ids.sort()) e imprimimos solo las que tienen copias extra > 0: deploy: 1 y review: 2. "format" queda limpio.';
});
</script>

<div class="pixel-panel overflow-hidden">
  <div class="flex flex-wrap items-center justify-between gap-3 border-b-2 border-[var(--line-strong)] bg-[var(--elevated)] px-4 py-3">
    <div class="flex items-center gap-2.5">
      <span class="font-pixel text-xs text-[var(--inti)]">EJECUTOR PASO A PASO</span>
      <span class="badge-pixel badge-laguna font-mono">Paso {step} / {TOTAL_STEPS}</span>
    </div>
    <div class="flex flex-wrap items-center gap-1.5">
      <button
        type="button"
        disabled={step === 0}
        onclick={() => { playing = false; step = Math.max(0, step - 1); }}
        aria-label="Paso anterior"
        class="inline-flex min-h-9 cursor-pointer items-center gap-1 border border-[var(--line-strong)] bg-[var(--surface)] px-2.5 font-mono text-xs text-[var(--ink)] disabled:opacity-40"
      >
        <ChevronLeft size={14} /> Anterior
      </button>
      <button
        type="button"
        onclick={() => {
          if (step >= TOTAL_STEPS) step = 0;
          playing = !playing;
        }}
        class="inline-flex min-h-9 cursor-pointer items-center gap-1 border border-[var(--inti)] bg-[var(--surface)] px-3 font-mono text-xs font-semibold text-[var(--inti)]"
      >
        {#if playing}
          <Pause size={13} /> Pausar
        {:else}
          <Play size={13} /> Auto
        {/if}
      </button>
      <button
        type="button"
        disabled={step >= TOTAL_STEPS}
        onclick={() => { playing = false; step = Math.min(TOTAL_STEPS, step + 1); }}
        aria-label="Siguiente paso"
        class="btn-blood min-h-9 px-3 py-1 text-[11px] disabled:opacity-40"
      >
        Siguiente <ChevronRight size={14} />
      </button>
      <button
        type="button"
        onclick={() => { playing = false; step = 0; }}
        aria-label="Reiniciar ejecutor"
        class="inline-flex min-h-9 cursor-pointer items-center justify-center border border-[var(--line-strong)] bg-[var(--surface)] px-2.5 text-[var(--sub)] hover:text-[var(--ink)]"
      >
        <RotateCcw size={13} />
      </button>
    </div>
  </div>

  <div class="h-1.5 w-full bg-[var(--bg)]">
    <div
      class="h-full bg-[var(--inti-fill)] transition-[width] duration-300"
      style={`width: ${Math.round((step / TOTAL_STEPS) * 100)}%`}
    ></div>
  </div>

  <div class="grid grid-cols-1 lg:grid-cols-12 divide-y-2 lg:divide-y-0 lg:divide-x-2 divide-[var(--line-strong)]">
    <!-- CSV Input View -->
    <div class="lg:col-span-5 p-4 sm:p-5 bg-[#0d1117]">
      <p class="font-pixel text-[11px] text-[#c5beb0] mb-3">inventario.csv (agrupar)</p>
      <ul class="space-y-1 font-mono text-xs">
        <li class={`px-2.5 py-1.5 ${step === 0 ? 'bg-white/10 text-[#f4c430] border-l-2 border-[#f4c430]' : 'text-[#7f8699]'}`}>
          0 · id,origen (cabecera ignorada)
        </li>
        {#each ROWS as row}
          {@const isActive = activeRow?.line === row.line}
          {@const isPast = step > row.line}
          <li class={`px-2.5 py-1.5 flex justify-between gap-2 ${
            isActive
              ? 'bg-[#f4c430]/20 text-[#f5f1e6] border-l-2 border-[#f4c430]'
              : isPast
                ? 'text-[#34d399]'
                : 'text-[#8c95a6]'
          }`}>
            <span>{row.line} · {row.raw}</span>
            <span class="text-[10px]">{isActive ? 'LEYENDO' : isPast ? 'OK' : ''}</span>
          </li>
        {/each}
      </ul>
    </div>

    <!-- Live Map Buckets -->
    <div class="lg:col-span-7 p-4 sm:p-5 bg-[var(--surface)] space-y-4">
      <div class="flex items-center justify-between gap-2">
        <p class="font-pixel text-[11px] text-[var(--laguna)]">
          {step === TOTAL_STEPS ? 'INFORME FINAL ORDENADO (ids.sort())' : 'MEMORIA: Map<str, Vec<str>>'}
        </p>
        <span class="font-mono text-[11px] text-[var(--sub)]">{buckets.length} IDs únicos</span>
      </div>

      {#if buckets.length === 0}
        <div class="border-2 border-dashed border-[var(--line-strong)] p-6 text-center font-mono text-xs text-[var(--sub)]">
          Map vacío &lbrace;&rbrace; — pulsa <strong>Siguiente</strong> o <strong>Auto</strong> para procesar la primera fila.
        </div>
      {:else}
        <div class="space-y-2.5">
          {#each buckets as b}
            <div class={`border-2 p-3 flex flex-wrap items-center justify-between gap-3 ${
              b.extra >= 2
                ? 'border-[var(--blood)] bg-[color-mix(in_srgb,var(--blood)_10%,transparent)]'
                : b.extra === 1
                  ? 'border-[var(--inti)] bg-[color-mix(in_srgb,var(--inti-fill)_12%,transparent)]'
                  : 'border-[var(--ok)] bg-[color-mix(in_srgb,var(--ok)_10%,transparent)]'
            }`}>
              <div class="space-y-1">
                <div class="font-mono text-sm font-bold text-[var(--ink)]">{b.id}</div>
                <div class="flex flex-wrap gap-1.5">
                  {#each b.fuentes as src}
                    <span class="border border-[var(--line-strong)] bg-[var(--bg)] px-2 py-0.5 font-mono text-[11px] text-[var(--sub)]">{src}</span>
                  {/each}
                </div>
              </div>
              <span class={`badge-pixel ${b.extra >= 2 ? 'badge-blood' : b.extra === 1 ? 'badge-inti' : 'badge-ok'}`}>
                {b.extra === 0 ? 'OK (0 extra)' : b.extra === 1 ? 'REVISAR (+1)' : `CRÍTICO (+${b.extra})`}
              </span>
            </div>
          {/each}
        </div>
      {/if}

      {#if step === TOTAL_STEPS}
        <pre class="border-2 border-[var(--ok)] bg-[#0d1117] p-3 font-mono text-xs text-[#34d399]"><code>deploy: 1
review: 2</code></pre>
      {/if}
    </div>
  </div>

  <div class="border-t-2 border-[var(--line-strong)] bg-[var(--elevated)] px-5 py-3 text-sm text-[var(--sub)]" aria-live="polite">
    <strong class="text-[var(--inti)]">Explicación:</strong> {narration}
  </div>
</div>

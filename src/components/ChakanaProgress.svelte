<script lang="ts">
import { ArrowRight, CircleCheck, RotateCcw, Sparkles } from '@lucide/svelte';
import { LESSONS_META } from '../lib/courseData';

const STORAGE_KEY = 'blood-es-progress';
let done = $state<string[]>([]);
let seasonFilter = $state<'all' | 1 | 2>('all');

function readProgress(): string[] {
  try {
    const raw = localStorage.getItem(STORAGE_KEY);
    if (!raw) return [];
    const parsed: unknown = JSON.parse(raw);
    return Array.isArray(parsed) ? parsed.filter((v): v is string => typeof v === 'string') : [];
  } catch {
    return [];
  }
}

function resetProgress(): void {
  try {
    localStorage.removeItem(STORAGE_KEY);
  } catch {
    // Ignore storage restriction
  }
  done = [];
  window.dispatchEvent(new CustomEvent('blood-progress-updated'));
}

$effect(() => {
  done = readProgress();
  const onUpdate = () => {
    done = readProgress();
  };
  window.addEventListener('blood-progress-updated', onUpdate);
  return () => window.removeEventListener('blood-progress-updated', onUpdate);
});

const totalCount = LESSONS_META.length;
const completedCount = $derived(LESSONS_META.filter((l) => done.includes(l.slug)).length);
const pct = $derived(Math.round((completedCount / totalCount) * 100));
const filteredLessons = $derived(
  seasonFilter === 'all' ? LESSONS_META : LESSONS_META.filter((l) => l.season === seasonFilter),
);

const chakanaNodes = [
  // Inner ring: Temporada 1 (01-08)
  { slug: 'clase-01', x: 64, y: 24, label: '01' },
  { slug: 'clase-02', x: 92, y: 38, label: '02' },
  { slug: 'clase-03', x: 102, y: 66, label: '03' },
  { slug: 'clase-04', x: 92, y: 94, label: '04' },
  { slug: 'clase-05', x: 64, y: 108, label: '05' },
  { slug: 'clase-06', x: 36, y: 94, label: '06' },
  { slug: 'clase-07', x: 26, y: 66, label: '07' },
  { slug: 'clase-08', x: 36, y: 38, label: '08' },
  // Outer stepped ring: Temporada 2 (09-15)
  { slug: 'clase-09', x: 64, y: 2, label: '09' },
  { slug: 'clase-10', x: 118, y: 20, label: '10' },
  { slug: 'clase-11', x: 130, y: 66, label: '11' },
  { slug: 'clase-12', x: 118, y: 112, label: '12' },
  { slug: 'clase-13', x: 64, y: 130, label: '13' },
  { slug: 'clase-14', x: 10, y: 112, label: '14' },
  { slug: 'clase-15', x: 0, y: 66, label: '15' },
];

function lessonLabel(slug: string): string {
  const found = LESSONS_META.find((l) => l.slug === slug);
  return found ? `Clase ${String(found.num).padStart(2, '0')}: ${found.title}` : slug;
}

function badgeClass(status: 'verificada' | 'vm-parcial' | 'laboratorio'): string {
  if (status === 'verificada') return 'badge-ok';
  if (status === 'vm-parcial') return 'badge-inti';
  return 'badge-laguna';
}
</script>

<div class="grid grid-cols-1 lg:grid-cols-12 gap-8 items-start">
  <!-- Interactive Chakana pixel art progress tracker -->
  <aside class="lg:col-span-4 pixel-panel p-6 lg:sticky lg:top-24">
    <div class="flex items-center justify-between gap-2 mb-4">
      <h3 class="font-pixel text-sm text-[var(--ink)]">Chakana de progreso</h3>
      <span class="badge-pixel badge-inti font-mono">{completedCount}/{totalCount} · {pct}%</span>
    </div>

    <div class="mx-auto max-w-[260px] py-2">
      <svg viewBox="0 0 154 150" shape-rendering="crispEdges" class="w-full h-auto" aria-labelledby="chakana-title">
        <title id="chakana-title">Chakana andina: {completedCount} de {totalCount} clases completadas</title>
        <!-- Base stepped Andean Cross -->
        <path
          d="M52 12h48v20h24v20h20v46h-20v20h-24v20H52v-20H28v-20H8V52h20V32h24z"
          fill="var(--elevated)"
          stroke="var(--line-strong)"
          stroke-width="2"
        />
        <!-- Center eye -->
        <rect x="64" y="63" width="24" height="24" fill="var(--bg)" stroke="var(--blood)" stroke-width="2" />
        <rect x="70" y="69" width="12" height="12" fill={completedCount === totalCount ? '#F4C430' : '#D92638'} />

        {#each chakanaNodes as node}
          {@const active = done.includes(node.slug)}
          <a
            href={`/clases/${node.slug}/`}
            aria-label={`${lessonLabel(node.slug)}${active ? ' (completada)' : ''}`}
            class="chakana-node"
          >
            <rect
              x={node.x}
              y={node.y}
              width="24"
              height="18"
              fill={active ? '#F4C430' : 'var(--surface)'}
              stroke={active ? '#8A5A00' : 'var(--line-strong)'}
              stroke-width="2"
            />
            <text
              x={node.x + 12}
              y={node.y + 12}
              text-anchor="middle"
              font-family="var(--font-pixel)"
              font-size="8"
              fill={active ? '#14121F' : 'var(--sub)'}
            >
              {node.label}
            </text>
          </a>
        {/each}
      </svg>
    </div>

    <div class="mt-4 h-3 w-full border border-[var(--line-strong)] bg-[var(--bg)]">
      <div
        class="h-full bg-[var(--inti-fill)] transition-[width] duration-300"
        style={`width: ${pct}%`}
      ></div>
    </div>

    {#if completedCount === totalCount}
      <div class="mt-4 border-2 border-[var(--inti)] bg-[color-mix(in_srgb,var(--inti-fill)_18%,transparent)] p-3 text-xs leading-relaxed text-[var(--ink)] flex items-start gap-2">
        <Sparkles size={15} class="text-[var(--inti)] shrink-0 mt-0.5" />
        <span><strong>Chakana completa · {totalCount}/{totalCount} clases dominadas.</strong> Siguiente paso: repasa la referencia rápida y lleva el motor a Chopux en Rust.</span>
      </div>
    {:else}
      <p class="mt-3 text-xs leading-relaxed text-[var(--sub)]">
        Marca cada clase al terminarla para encender los {totalCount} peldaños de la Chakana. Se guarda solo en tu navegador (<code class="font-mono text-[var(--laguna)]">localStorage</code>).
      </p>
    {/if}

    {#if completedCount > 0}
      <button
        type="button"
        onclick={resetProgress}
        class="mt-4 inline-flex min-h-9 w-full cursor-pointer items-center justify-center gap-2 border border-[var(--line-strong)] bg-[var(--bg)] px-3 py-1.5 font-mono text-xs text-[var(--sub)] transition-colors hover:border-[var(--blood)] hover:text-[var(--blood)]"
      >
        <RotateCcw size={13} />
        <span>Reiniciar progreso</span>
      </button>
    {/if}
  </aside>

  <!-- 15 Lessons list with season filter -->
  <div class="lg:col-span-8 space-y-4">
    <div class="flex flex-wrap gap-2" role="group" aria-label="Filtrar clases por temporada">
      {#each [
        ['all', 'Todas (15)'],
        [1, 'Temporada 1 · Piloto (01–08)'],
        [2, 'Temporada 2 · Dominio & WASM (09–15)'],
      ] as [key, label]}
        <button
          type="button"
          aria-pressed={seasonFilter === key}
          onclick={() => (seasonFilter = key as 'all' | 1 | 2)}
          class={`cursor-pointer min-h-9 border-2 px-3.5 py-1.5 font-mono text-xs font-semibold transition-colors ${
            seasonFilter === key
              ? 'border-[var(--inti)] bg-[var(--elevated)] text-[var(--inti)]'
              : 'border-[var(--line-strong)] bg-[var(--surface)] text-[var(--sub)] hover:text-[var(--ink)]'
          }`}
        >
          {label}
        </button>
      {/each}
    </div>

    <div class="divide-y-2 divide-[var(--line)] border-2 border-[var(--line-strong)] bg-[var(--surface)]">
      {#each filteredLessons as lesson}
        {@const isDone = done.includes(lesson.slug)}
        <a
          href={`/clases/${lesson.slug}/`}
          class="group flex flex-col sm:flex-row sm:items-center justify-between gap-4 p-5 transition-colors hover:bg-[var(--elevated)]"
        >
          <div class="flex items-start gap-4 min-w-0">
            <span
              class={`shrink-0 flex h-11 w-11 items-center justify-center border-2 font-pixel text-sm ${
                isDone
                  ? 'border-[#8a5a00] bg-[#f4c430] text-[#14121f]'
                  : 'border-[var(--line-strong)] bg-[var(--bg)] text-[var(--blood)]'
              }`}
            >
              {String(lesson.num).padStart(2, '0')}
            </span>
            <div class="min-w-0">
              <div class="flex flex-wrap items-center gap-2">
                <h3 class="text-base font-bold text-[var(--ink)] group-hover:text-[var(--inti)]">
                  {lesson.title}
                </h3>
                {#if isDone}
                  <CircleCheck size={15} class="text-[var(--inti)] shrink-0" />
                {/if}
              </div>
              <p class="mt-1 text-sm text-[var(--sub)]">{lesson.summary}</p>
              <div class="mt-2.5 flex flex-wrap items-center gap-2">
                <span class={`badge-pixel ${badgeClass(lesson.status)}`}>{lesson.statusLabel}</span>
                <span class="badge-pixel">T{lesson.season}</span>
                <span class="badge-pixel">{lesson.duration}</span>
              </div>
            </div>
          </div>
          <ArrowRight size={18} class="shrink-0 text-[var(--sub)] transition-transform group-hover:translate-x-1 group-hover:text-[var(--inti)]" />
        </a>
      {/each}
    </div>
  </div>
</div>

<style>
  .chakana-node:focus-visible rect {
    stroke: #22d3ee;
    stroke-width: 3;
  }
</style>

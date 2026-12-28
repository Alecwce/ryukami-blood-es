<script lang="ts">
import { ArrowRight, CircleCheck, RotateCcw, Sparkles } from '@lucide/svelte';
import { LESSONS_META } from '../lib/courseData';

const STORAGE_KEY = 'blood-es-progress';
let done = $state<string[]>([]);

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

const completedCount = $derived(LESSONS_META.filter((l) => done.includes(l.slug)).length);
const pct = $derived(Math.round((completedCount / LESSONS_META.length) * 100));

const chakanaNodes = [
  { slug: 'clase-01', x: 52, y: 12, label: '01' },
  { slug: 'clase-02', x: 84, y: 28, label: '02' },
  { slug: 'clase-03', x: 96, y: 56, label: '03' },
  { slug: 'clase-04', x: 84, y: 84, label: '04' },
  { slug: 'clase-05', x: 52, y: 98, label: '05' },
  { slug: 'clase-06', x: 20, y: 84, label: '06' },
  { slug: 'clase-07', x: 8, y: 56, label: '07' },
  { slug: 'clase-08', x: 20, y: 28, label: '08' },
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
      <span class="badge-pixel badge-inti font-mono">{completedCount}/8 · {pct}%</span>
    </div>

    <div class="mx-auto max-w-[240px] py-2">
      <svg viewBox="0 0 128 128" shape-rendering="crispEdges" class="w-full h-auto" aria-labelledby="chakana-title">
        <title id="chakana-title">Chakana andina: {completedCount} de 8 clases completadas</title>
        <!-- Base stepped Andean Cross -->
        <path
          d="M44 4h40v20h20v20h20v40h-20v20H84v20H44v-20H24V84H4V44h20V24h20z"
          fill="var(--elevated)"
          stroke="var(--line-strong)"
          stroke-width="2"
        />
        <!-- Center eye -->
        <rect x="52" y="52" width="24" height="24" fill="var(--bg)" stroke="var(--blood)" stroke-width="2" />
        <rect x="58" y="58" width="12" height="12" fill={completedCount === 8 ? '#F4C430' : '#D92638'} />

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

    {#if completedCount === 8}
      <div class="mt-4 border-2 border-[var(--inti)] bg-[color-mix(in_srgb,var(--inti-fill)_18%,transparent)] p-3 text-xs leading-relaxed text-[var(--ink)] flex items-start gap-2">
        <Sparkles size={15} class="text-[var(--inti)] shrink-0 mt-0.5" />
        <span><strong>Chakana completa · 8/8 clases dominadas.</strong> Siguiente paso: repasa la referencia rápida y lleva la lógica a Chopux en Rust.</span>
      </div>
    {:else}
      <p class="mt-3 text-xs leading-relaxed text-[var(--sub)]">
        Marca cada clase al terminarla para encender los 8 peldaños de la Chakana. Se guarda solo en tu navegador (<code class="font-mono text-[var(--laguna)]">localStorage</code>).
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

  <!-- 8 Lessons list -->
  <div class="lg:col-span-8 divide-y-2 divide-[var(--line)] border-2 border-[var(--line-strong)] bg-[var(--surface)]">
    {#each LESSONS_META as lesson}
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
              <span class="badge-pixel">{lesson.duration}</span>
            </div>
          </div>
        </div>
        <ArrowRight size={18} class="shrink-0 text-[var(--sub)] transition-transform group-hover:translate-x-1 group-hover:text-[var(--inti)]" />
      </a>
    {/each}
  </div>
</div>

<style>
  .chakana-node:focus-visible rect {
    stroke: #22d3ee;
    stroke-width: 3;
  }
</style>

<script lang="ts">
import { ArrowRight, BookOpen } from '@lucide/svelte';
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

$effect(() => {
  done = readProgress();
  const onUpdate = () => {
    done = readProgress();
  };
  window.addEventListener('blood-progress-updated', onUpdate);
  return () => window.removeEventListener('blood-progress-updated', onUpdate);
});

const completedCount = $derived(LESSONS_META.filter((l) => done.includes(l.slug)).length);
const nextLesson = $derived(LESSONS_META.find((l) => !done.includes(l.slug)) ?? null);
</script>

{#if completedCount === 0}
  <a href="/clases/clase-01/" class="btn-blood min-h-11">
    <span>Empezar Clase 1</span>
    <ArrowRight size={15} />
  </a>
{:else if nextLesson}
  <a href={`/clases/${nextLesson.slug}/`} class="btn-blood min-h-11">
    <span>Continuar Clase {String(nextLesson.num).padStart(2, '0')}</span>
    <span class="border border-white/35 px-1.5 py-0.5 font-mono text-[10px]">{completedCount}/{LESSONS_META.length}</span>
    <ArrowRight size={15} />
  </a>
{:else}
  <a href="/referencia/" class="btn-blood min-h-11">
    <BookOpen size={15} />
    <span>Ver Referencia · {LESSONS_META.length}/{LESSONS_META.length}</span>
  </a>
{/if}

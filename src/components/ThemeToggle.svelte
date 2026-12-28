<script lang="ts">
import { Moon, Sun } from '@lucide/svelte';

let isDark = $state(true);

$effect(() => {
  const meta = document.querySelector<HTMLMetaElement>('meta[name="color-scheme"]');
  const saved = localStorage.getItem('blood-es-theme');
  if (saved === 'light' || saved === 'dark') {
    isDark = saved === 'dark';
  } else if (meta?.content === 'light') {
    isDark = false;
  } else {
    isDark = true;
  }
});

function toggleTheme(): void {
  isDark = !isDark;
  const next = isDark ? 'dark' : 'light';
  const meta = document.querySelector<HTMLMetaElement>('meta[name="color-scheme"]');
  if (meta) meta.content = next;
  try {
    localStorage.setItem('blood-es-theme', next);
  } catch {
    // Ignore storage restriction
  }
}
</script>

<button
  type="button"
  onclick={toggleTheme}
  aria-label={isDark ? 'Activar modo claro' : 'Activar modo oscuro'}
  title={isDark ? 'Modo claro (Algodón & Piedra Inca)' : 'Modo oscuro (Noche Cordillerana)'}
  class="inline-flex h-9 w-9 items-center justify-center border-2 border-[var(--line-strong)] bg-[var(--surface)] text-[var(--ink)] transition-colors hover:border-[var(--inti)] hover:text-[var(--inti)] cursor-pointer"
>
  {#if isDark}
    <Sun size={16} />
  {:else}
    <Moon size={16} />
  {/if}
</button>

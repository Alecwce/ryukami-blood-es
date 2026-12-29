<script lang="ts">
import { Menu, X } from '@lucide/svelte';

interface Props {
  currentPath: string;
}

const { currentPath }: Props = $props();
let dialogEl = $state<HTMLDialogElement | null>(null);
let isOpen = $state(false);

const links = [
  { href: '/', label: 'Inicio', match: (p: string) => p === '/' },
  { href: '/#paso-a-paso', label: 'Paso a paso', match: () => false },
  { href: '/#playground', label: 'Playground WASM', match: () => false },
  { href: '/#clases', label: '15 Clases', match: (p: string) => p.startsWith('/clases') },
  { href: '/#comparador', label: 'Blood vs Rust', match: () => false },
  { href: '/#instalar', label: 'Instalar Linux', match: () => false },
  { href: '/referencia/', label: 'Referencia', match: (p: string) => p.startsWith('/referencia') },
];

function openMenu(): void {
  if (!dialogEl) return;
  dialogEl.showModal();
  isOpen = true;
}

function closeMenu(): void {
  dialogEl?.close();
  isOpen = false;
}

function onBackdropClick(e: MouseEvent): void {
  if (e.target === dialogEl) {
    closeMenu();
  }
}

function onDialogKeydown(e: KeyboardEvent): void {
  if (e.key === 'Escape') {
    e.preventDefault();
    closeMenu();
  }
}
</script>

<button
  type="button"
  onclick={openMenu}
  aria-label="Abrir menú de navegación"
  aria-expanded={isOpen}
  aria-controls="mobile-nav-dialog"
  class="md:hidden inline-flex h-10 w-10 items-center justify-center border-2 border-[var(--line-strong)] bg-[var(--surface)] text-[var(--ink)] transition-colors hover:border-[var(--inti)] hover:text-[var(--inti)] cursor-pointer"
>
  <Menu size={18} />
</button>

<dialog
  id="mobile-nav-dialog"
  bind:this={dialogEl}
  class="mobile-nav-dialog"
  aria-label="Menú principal"
  onclick={onBackdropClick}
  onkeydown={onDialogKeydown}
  onclose={() => (isOpen = false)}
  {...({ closedby: 'any' } as Record<string, string>)}
>
  <div class="flex items-center justify-between border-b-2 border-[var(--line-strong)] bg-[var(--elevated)] px-5 py-4">
    <span class="font-pixel text-xs text-[var(--inti)]">BLOOD ES · MENÚ</span>
    <button
      type="button"
      onclick={closeMenu}
      aria-label="Cerrar menú"
      class="inline-flex h-10 w-10 items-center justify-center border-2 border-[var(--line-strong)] bg-[var(--surface)] text-[var(--ink)] hover:border-[var(--blood)] cursor-pointer"
    >
      <X size={18} />
    </button>
  </div>

  <nav aria-label="Navegación móvil" class="flex flex-col divide-y divide-[var(--line)] p-3">
    {#each links as link}
      {@const active = link.match(currentPath)}
      <a
        href={link.href}
        onclick={closeMenu}
        aria-current={active ? 'page' : undefined}
        class={`flex min-h-12 items-center justify-between px-4 py-3 font-mono text-sm font-semibold transition-colors ${
          active
            ? 'bg-[var(--elevated)] text-[var(--inti)] border-l-4 border-[var(--inti)]'
            : 'text-[var(--ink)] hover:bg-[var(--elevated)] hover:text-[var(--inti)]'
        }`}
      >
        <span>{link.label}</span>
        <span class="font-pixel text-[10px] text-[var(--muted)]">{active ? 'ACTIVO' : '→'}</span>
      </a>
    {/each}
  </nav>
</dialog>

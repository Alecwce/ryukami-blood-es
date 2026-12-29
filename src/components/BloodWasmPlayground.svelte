<script lang="ts">
import { Play, RotateCcw, Sparkles } from '@lucide/svelte';

interface SkillDiagItem {
  id: string;
  copias: number;
  extra: number;
  severidad: 'ok' | 'revisar' | 'critico';
}

interface DiagReport {
  total_ids: number;
  conflictos: number;
  motor: string;
  items: SkillDiagItem[];
}

interface BloodWasmExports {
  memory: WebAssembly.Memory;
  __wasm_call_ctors?: () => void;
  blood_alloc: (size: number, align: number) => number;
  blood_free: (ptr: number, size: number) => void;
  extra_definitions: (copies: bigint) => bigint;
  analizar_csv: (inPtr: number, inLen: number, outPtr: number, outCap: number) => number;
  diagnosticar_json?: (inPtr: number, inLen: number, outPtr: number, outCap: number) => number;
}

const PRESETS = [
  {
    id: 'base',
    label: 'Inventario base',
    csv: 'id,origen\nreview,global\ndeploy,proyecto\nreview,proyecto\nformat,global\ndeploy,equipo\nreview,equipo\n',
  },
  {
    id: 'clean',
    label: 'Sin conflictos',
    csv: 'id,origen\nlint,global\ntest,proyecto\ndeploy,equipo\n',
  },
  {
    id: 'multi',
    label: 'Multi-agente',
    csv: 'id,origen\nreview,opencode\nreview,claude\nreview,codex\nsearch,opencode\nsearch,antigravity\nfmt,equipo\n',
  },
];

let csvText = $state(PRESETS[0].csv);
let cliOutput = $state('Cargando módulo WebAssembly…');
let rawJson = $state('');
let report = $state<DiagReport | null>(null);
let viewMode = $state<'cards' | 'cli' | 'json'>('cards');
let engine = $state<'loading' | 'wasm' | 'js'>('loading');
let wasmBytes = $state(0);
let elapsedMs = $state(0);
let wasmExports: BloodWasmExports | null = null;

function fallbackAnalyze(texto: string): { cli: string; rep: DiagReport } {
  const counts = new Map<string, number>();
  const lines = texto.split(/\r?\n/);
  for (let i = 1; i < lines.length; i++) {
    const parts = lines[i].split(',');
    if (parts.length !== 2) continue;
    const id = parts[0].trim();
    const origen = parts[1].trim();
    if (!id || !origen) continue;
    counts.set(id, (counts.get(id) ?? 0) + 1);
  }
  const ids = [...counts.keys()].sort();
  let cli = '';
  let conflictos = 0;
  const items: SkillDiagItem[] = [];
  for (const id of ids) {
    const copias = counts.get(id) ?? 0;
    const extra = copias > 1 ? copias - 1 : 0;
    if (extra > 0) {
      cli += `${id}: ${extra}\n`;
      conflictos += 1;
    }
    items.push({
      id,
      copias,
      extra,
      severidad: extra === 0 ? 'ok' : extra === 1 ? 'revisar' : 'critico',
    });
  }
  return {
    cli,
    rep: {
      total_ids: items.length,
      conflictos,
      motor: 'js-fallback',
      items,
    },
  };
}

function runAnalysis(input: string): void {
  const t0 = performance.now();
  if (wasmExports) {
    const enc = new TextEncoder();
    const raw = enc.encode(input);
    const inLen = raw.length;
    const outCap = Math.max(8192, inLen * 4);
    const inPtr = wasmExports.blood_alloc(Math.max(1, inLen), 16) >>> 0;
    const outPtr = wasmExports.blood_alloc(outCap, 16) >>> 0;
    if (inPtr === 0 || outPtr === 0) {
      cliOutput = 'Error: blood_alloc devolvió 0.';
      report = null;
      return;
    }
    try {
      if (inLen > 0) {
        new Uint8Array(wasmExports.memory.buffer, inPtr, inLen).set(raw);
      }
      const wCli = wasmExports.analizar_csv(inPtr, inLen, outPtr, outCap);
      if (wCli === -1) {
        cliOutput = 'Error (-1): entrada UTF-8 inválida.';
        rawJson = '';
        report = null;
      } else if (wCli === -2) {
        cliOutput = 'Error (-2): buffer de salida insuficiente.';
        rawJson = '';
        report = null;
      } else {
        const decoded = new TextDecoder().decode(
          new Uint8Array(wasmExports.memory.buffer, outPtr, wCli),
        );
        cliOutput = decoded.length > 0 ? decoded : '(sin conflictos detectados)';
        if (wasmExports.diagnosticar_json) {
          const wJson = wasmExports.diagnosticar_json(inPtr, inLen, outPtr, outCap);
          if (wJson > 0) {
            const jText = new TextDecoder().decode(
              new Uint8Array(wasmExports.memory.buffer, outPtr, wJson),
            );
            const parsed = JSON.parse(jText) as DiagReport;
            report = parsed;
            rawJson = JSON.stringify(parsed, null, 2);
          }
        }
      }
    } catch {
      const fb = fallbackAnalyze(input);
      cliOutput = fb.cli || '(sin conflictos detectados)';
      report = fb.rep;
      rawJson = JSON.stringify(fb.rep, null, 2);
    } finally {
      wasmExports.blood_free(inPtr, Math.max(1, inLen));
      wasmExports.blood_free(outPtr, outCap);
    }
    engine = 'wasm';
  } else {
    const fb = fallbackAnalyze(input);
    cliOutput = fb.cli.length > 0 ? fb.cli : '(sin conflictos detectados)';
    report = fb.rep;
    rawJson = JSON.stringify(fb.rep, null, 2);
    engine = 'js';
  }
  elapsedMs = Math.max(0.01, performance.now() - t0);
}

$effect(() => {
  let cancelled = false;
  (async () => {
    try {
      const res = await fetch('/wasm/blood_radar.wasm');
      if (!res.ok) throw new Error(`HTTP ${res.status}`);
      const buf = await res.arrayBuffer();
      wasmBytes = buf.byteLength;
      const { instance } = await WebAssembly.instantiate(buf, {});
      if (cancelled) return;
      const ex = instance.exports as unknown as BloodWasmExports;
      ex.__wasm_call_ctors?.();
      wasmExports = ex;
      runAnalysis(csvText);
    } catch {
      if (cancelled) return;
      wasmExports = null;
      runAnalysis(csvText);
    }
  })();
  return () => {
    cancelled = true;
  };
});

function loadPreset(csv: string): void {
  csvText = csv;
  runAnalysis(csv);
}

function sevBadge(sev: SkillDiagItem['severidad']): string {
  if (sev === 'critico') return 'badge-blood';
  if (sev === 'revisar') return 'badge-inti';
  return 'badge-ok';
}
</script>

<div class="pixel-panel overflow-hidden" data-playground>
  <div class="flex flex-wrap items-center justify-between gap-3 border-b-2 border-[var(--line-strong)] bg-[var(--elevated)] px-4 py-3">
    <div class="flex flex-wrap items-center gap-2">
      <Sparkles size={15} class="text-[var(--inti)]" />
      <span class="font-pixel text-xs text-[var(--ink)]">Playground Blood WASM</span>
      {#if engine === 'wasm'}
        <span class="badge-pixel badge-ok">
          WASM REAL · Blood 0.0.25 ({Math.round(wasmBytes / 1024)} KB)
        </span>
      {:else if engine === 'js'}
        <span class="badge-pixel badge-inti">Modo espejo JS</span>
      {:else}
        <span class="badge-pixel">Inicializando…</span>
      {/if}
    </div>

    <div class="flex flex-wrap gap-1.5">
      {#each PRESETS as preset}
        <button
          type="button"
          onclick={() => loadPreset(preset.csv)}
          class="cursor-pointer min-h-8 border border-[var(--line-strong)] bg-[var(--surface)] px-2.5 font-mono text-[11px] font-semibold text-[var(--sub)] transition-colors hover:border-[var(--inti)] hover:text-[var(--inti)]"
        >
          {preset.label}
        </button>
      {/each}
    </div>
  </div>

  <div class="grid grid-cols-1 lg:grid-cols-2 divide-y-2 lg:divide-y-0 lg:divide-x-2 divide-[var(--line-strong)]">
    <div class="p-4 sm:p-5 bg-[var(--surface)] space-y-3">
      <label for="wasm-csv-input" class="flex items-center justify-between font-mono text-xs text-[var(--inti)]">
        <span>Entrada CSV (<code>id,origen</code>)</span>
        <button
          type="button"
          onclick={() => loadPreset(PRESETS[0].csv)}
          class="inline-flex cursor-pointer items-center gap-1 text-[var(--sub)] hover:text-[var(--ink)]"
        >
          <RotateCcw size={12} /> Restaurar
        </button>
      </label>
      <textarea
        id="wasm-csv-input"
        bind:value={csvText}
        rows={8}
        spellcheck="false"
        class="w-full border-2 border-[var(--line-strong)] bg-[#0d1117] p-3 font-mono text-xs leading-relaxed text-[#f5f1e6] focus:border-[var(--laguna)] focus:outline-none"
      ></textarea>
      <button
        type="button"
        onclick={() => runAnalysis(csvText)}
        class="btn-blood min-h-10 w-full justify-center"
      >
        <Play size={14} />
        <span>Ejecutar en {engine === 'wasm' ? 'Blood WASM' : 'analizador'}</span>
      </button>
    </div>

    <div class="p-4 sm:p-5 bg-[#0d1117] flex flex-col justify-between gap-4">
      <div class="space-y-3">
        <div class="flex flex-wrap items-center justify-between gap-2">
          <div class="flex flex-wrap gap-1" role="group" aria-label="Formato de salida WASM">
            {#each [
              ['cards', 'Tarjetas WASM'],
              ['cli', 'Texto CLI'],
              ['json', 'JSON real'],
            ] as [mode, label]}
              <button
                type="button"
                aria-pressed={viewMode === mode}
                onclick={() => (viewMode = mode as 'cards' | 'cli' | 'json')}
                class={`cursor-pointer min-h-8 border px-2.5 font-mono text-[11px] font-semibold transition-colors ${
                  viewMode === mode
                    ? 'border-[#f4c430] bg-[#f4c430]/15 text-[#f4c430]'
                    : 'border-white/20 bg-white/5 text-[#c5beb0] hover:text-white'
                }`}
              >
                {label}
              </button>
            {/each}
          </div>
          <span class="font-mono text-xs text-[#c5beb0]">{elapsedMs.toFixed(2)} ms</span>
        </div>

        {#if viewMode === 'cards'}
          <div data-playground-cards class="min-h-[168px] space-y-2 border border-white/15 bg-[#070a0f] p-3">
            {#if report && report.items.length > 0}
              {#each report.items as item}
                <div class="flex flex-wrap items-center justify-between gap-2 border border-white/15 bg-[#13111e] px-3 py-2">
                  <div class="font-mono text-xs text-[#f5f1e6]">
                    <strong>{item.id}</strong>
                    <span class="ml-2 text-[#9d9689]">{item.copias} copia(s) · {item.extra} extra</span>
                  </div>
                  <span class={`badge-pixel ${sevBadge(item.severidad)} uppercase`}>
                    {item.severidad}
                  </span>
                </div>
              {/each}
            {:else}
              <p class="font-mono text-xs text-[#9d9689] p-2">Sin filas válidas todavía.</p>
            {/if}
          </div>
        {:else if viewMode === 'cli'}
          <pre
            data-playground-output
            class="min-h-[168px] overflow-x-auto border border-white/15 bg-[#070a0f] p-4 font-mono text-xs sm:text-sm leading-relaxed text-[#f5f1e6]"
          ><code>{cliOutput}</code></pre>
        {:else}
          <pre
            data-playground-json
            class="max-h-[210px] min-h-[168px] overflow-auto border border-white/15 bg-[#070a0f] p-3 font-mono text-[11px] leading-relaxed text-[#22d3ee]"
          ><code>{rawJson}</code></pre>
        {/if}
      </div>

      <div class="flex flex-wrap items-center justify-between gap-2 border-t border-white/15 pt-3 font-mono text-[11px] text-[#c5beb0]">
        <span>
          IDs: <strong class="text-[#22d3ee]">{report?.total_ids ?? 0}</strong> ·
          Conflictos: <strong class="text-[#f4c430]">{report?.conflictos ?? 0}</strong>
        </span>
        <span>0 servidor · 0 imports · <code>diagnosticar_json</code></span>
      </div>
    </div>
  </div>
</div>

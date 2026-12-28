# Blood desde Cero ES · Taller Andino

Web educativa gratuita y **comunitaria independiente** de **Ryukami Academy** creada por **Alex II Lazo** (Chupaca & Huancayo, Junín, Perú) para aprender **Blood (`anomalyco/blood`, v0.0.25 pre-alfa)** en español: **15 clases** verificadas en nativo (`clang 18.1.3` + `lld 18.1.3`), comparadas con **Rust 1.100.1**, con **Playground WebAssembly real (`blood_radar.wasm`, 75 KB, 0 imports)**.

> Proyecto comunitario independiente · no afiliado oficialmente a Anomaly ni a `blood-lang.org`.

## Qué incluye

- **Temporada 1 (Clases 01–08):** funciones, pruebas en VM, comparativa Rust, CSV, `Map`/`Vec`, `Fs` y `MemFs` (3/3 nativo), CLI de solo lectura (`deploy: 1` / `review: 2`).
- **Temporada 2 (Clases 09–15):** `struct`/`enum`/`match`, `view_escapes`, `CsvError` con `try/catch` calificado, `@derive(std.Json)`, **WebAssembly `wasm32` en vivo**, motor diagnóstico completo y guía `lint`/`profile`/`bench`.
- **Diseño *Andean Cyber-Loom*:** `Geist Pixel` + `Geist Mono` (`OFL-1.1`), `IBM Plex Sans` (`latin`/`latin-ext`), Chakana interactiva de 15 peldaños, comparador Shiki, buscador Pagefind ES y menú móvil accesible.

## Comandos locales

```bash
pnpm install
pnpm dev       # Desarrollo en http://127.0.0.1:4321
pnpm check     # astro check
pnpm lint      # biome check src
pnpm build     # Astro + Pagefind + sitemap
```

## Compilar Blood nativo y WebAssembly

```bash
# Pruebas nativas (requiere clang 16+ y lld)
cd public/radar && blood test && blood run -- inventario.csv
cd ../laboratorio && blood check && blood test

# Recompilar el módulo WASM del Playground (75 KB, 0 imports)
./scripts/build-wasm.sh
```

## Despliegue

| Ajuste | Valor |
| :--- | :--- |
| Build command | `pnpm build` |
| Output directory | `dist` |
| Cloudflare Pages | `ryukami-blood-es.pages.dev` |
| Dominio objetivo | `blood.ryukamilabs.com` |

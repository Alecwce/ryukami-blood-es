export interface LessonMeta {
  slug: string;
  num: number;
  season: 1 | 2;
  title: string;
  shortTitle: string;
  summary: string;
  status: 'verificada' | 'vm-parcial' | 'laboratorio';
  statusLabel: string;
  duration: string;
}

export const COURSE_META = {
  title: 'Blood desde Cero ES',
  author: 'Alex II Lazo',
  brand: 'Ryukami Labs · Ryukami Academy',
  location: 'Chupaca & Huancayo, Junín, Perú',
  bloodVersion: '0.0.25',
  bloodVintage: '#e480e909',
  rustVersion: '1.100.1',
  siteOrigin: 'https://blood.ryukamilabs.com',
  repoUrl: 'https://github.com/Alecwce/ryukami-blood-es',
  siteUrl: 'https://ryukamilabs.com/',
  bloodRepo: 'https://github.com/anomalyco/blood',
  bloodDocs: 'https://blood-lang.org/',
  bloodReleases: 'https://github.com/anomalyco/blood/releases',
  opencodeSkillsDocs: 'https://opencode.ai/docs/skills/',
  rustBookTests: 'https://doc.rust-lang.org/book/ch11-01-writing-tests.html',
  leketembeCourse: 'https://leketembe.com/cursos/programacion/blood/',
} as const;

export const LESSONS_META: LessonMeta[] = [
  {
    slug: 'clase-01',
    num: 1,
    season: 1,
    title: '¿Cuántas instrucciones encontré dos veces?',
    shortTitle: 'Funciones y tests',
    summary: 'Escribe extra_definitions y mayor (view str) y comprueba 7 tests reales en la VM.',
    status: 'verificada',
    statusLabel: 'Verificada en VM',
    duration: '12 min',
  },
  {
    slug: 'clase-02',
    num: 2,
    season: 1,
    title: 'La misma idea en Rust',
    shortTitle: 'Blood vs. Rust',
    summary: 'Compara saturating_sub en Rust 1.100.1 y descubre por qué agrupar antes de contar.',
    status: 'verificada',
    statusLabel: 'Verificada en rustc',
    duration: '10 min',
  },
  {
    slug: 'clase-03',
    num: 3,
    season: 1,
    title: 'Texto y registros',
    shortTitle: 'Parseo CSV',
    summary:
      'Convierte filas en tuplas (id, origen) y rechaza líneas sin identificador usando Option.',
    status: 'verificada',
    statusLabel: 'Verificada en VM',
    duration: '14 min',
  },
  {
    slug: 'clase-04',
    num: 4,
    season: 1,
    title: 'Colecciones y agrupación',
    shortTitle: 'Map y Vec',
    summary:
      'Agrupa filas por ID con Map<str, Vec<str>> y verifica que el orden de entrada no altera el informe.',
    status: 'verificada',
    statusLabel: 'Verificada en VM',
    duration: '15 min',
  },
  {
    slug: 'clase-05',
    num: 5,
    season: 1,
    title: 'Archivos y errores explícitos',
    shortTitle: 'Fs y fails',
    summary:
      'Declara needs { std.sys.Fs } fails { std.sys.IoError, std.Malformed } tras el tipo de retorno.',
    status: 'verificada',
    statusLabel: 'Verificada en Nativo',
    duration: '14 min',
  },
  {
    slug: 'clase-06',
    num: 6,
    season: 1,
    title: 'Dependencias y pruebas en memoria',
    shortTitle: 'MemFs y efectos',
    summary:
      'Sustituye disco real por std.sys.MemFs con provide { ... } y comprueba 3/3 en nativo con Clang.',
    status: 'verificada',
    statusLabel: 'Verificada en Nativo',
    duration: '15 min',
  },
  {
    slug: 'clase-07',
    num: 7,
    season: 1,
    title: 'Herramienta de terminal (CLI)',
    shortTitle: 'CLI solo lectura',
    summary:
      'Lee argumentos con std.os.args(), ordena IDs e imprime conflictos sin modificar archivos.',
    status: 'verificada',
    statusLabel: 'Verificada en Nativo',
    duration: '16 min',
  },
  {
    slug: 'clase-08',
    num: 8,
    season: 1,
    title: 'Comparación reproducible para Chopux',
    shortTitle: 'Blood vs. Rust CLI',
    summary:
      'Ejecuta el mismo inventario en Blood nativo y Rust 1.100.1 y decide qué llevar a producción.',
    status: 'verificada',
    statusLabel: 'Verificada en Nativo',
    duration: '18 min',
  },
  {
    slug: 'clase-09',
    num: 9,
    season: 2,
    title: 'Structs, enums y pattern matching',
    shortTitle: 'Tipos de dominio',
    summary: 'Modela cada skill con struct Skill y clasifica riesgo con enum Severidad y match.',
    status: 'verificada',
    statusLabel: 'Verificada en Nativo',
    duration: '14 min',
  },
  {
    slug: 'clase-10',
    num: 10,
    season: 2,
    title: 'Propiedad, vistas (view) y cero copias',
    shortTitle: 'view_escapes',
    summary:
      'Reproduce el error real view_escapes del borrow checker y usa view str frente a .clone().',
    status: 'verificada',
    statusLabel: 'Verificada en Nativo',
    duration: '15 min',
  },
  {
    slug: 'clase-11',
    num: 11,
    season: 2,
    title: 'Errores con try, catch y operador ??',
    shortTitle: 'CsvError y catch',
    summary: 'Define CsvError, propaga con fail y captura errores calificados sin ocultar fallos.',
    status: 'verificada',
    statusLabel: 'Verificada en Nativo',
    duration: '14 min',
  },
  {
    slug: 'clase-12',
    num: 12,
    season: 2,
    title: 'Bytes, UTF-8 seguro y std.json',
    shortTitle: 'JSON y UTF-8',
    summary: 'Valida fronteras UTF-8 y serializa informes estructurados con @derive(std.Json).',
    status: 'verificada',
    statusLabel: 'Verificada en Nativo',
    duration: '15 min',
  },
  {
    slug: 'clase-13',
    num: 13,
    season: 2,
    title: 'WebAssembly (wasm32) en el navegador',
    shortTitle: 'Playground WASM',
    summary: 'Compila Blood 0.0.25 a un binario wasm32 de 98 KB (CLI + JSON) y pruébalo en vivo.',
    status: 'verificada',
    statusLabel: 'WASM Real · 98 KB',
    duration: '18 min',
  },
  {
    slug: 'clase-14',
    num: 14,
    season: 2,
    title: 'Motor completo para agentes IA',
    shortTitle: 'Diagnóstico final',
    summary: 'Une validación, Map, orden estable y conteo de conflictos para agentes modernos.',
    status: 'verificada',
    statusLabel: 'Verificada en Nativo',
    duration: '17 min',
  },
  {
    slug: 'clase-15',
    num: 15,
    season: 2,
    title: 'Perfilado, lint y publicación',
    shortTitle: 'Lint y release',
    summary: 'Usa blood lint, profile, bench, gestión pre-alfa y checklist open source.',
    status: 'verificada',
    statusLabel: 'Guía operativa v0.0.25',
    duration: '14 min',
  },
];

export interface CompareTab {
  id: string;
  label: string;
  bloodTitle: string;
  bloodCode: string;
  rustTitle: string;
  rustCode: string;
  note: string;
  verified: string;
}

export const COMPARE_TABS: CompareTab[] = [
  {
    id: 'view-str',
    label: "view str vs <'a>",
    bloodTitle: 'Blood 0.0.25 (sin lifetimes)',
    bloodCode: `fn mayor(a: str, b: str) -> view str {
    if a.len() >= b.len() { a } else { b }
}

test "mayor view str" {
    assert mayor("rust", "blood") == "blood"
}`,
    rustTitle: 'Rust 1.100.1 (lifetime explícito)',
    rustCode: `fn mayor<'a>(a: &'a str, b: &'a str) -> &'a str {
    if a.len() >= b.len() { a } else { b }
}

#[test]
fn mayor_slice() {
    assert_eq!(mayor("rust", "blood"), "blood");
}`,
    note: "Ambas devuelven una vista sin copiar la cadena. Blood infiere el origen de view str en compilación sin exigir anotaciones <'a>.",
    verified: 'blood test --engine vm · passed',
  },
  {
    id: 'extra-defs',
    label: 'extra_definitions + test',
    bloodTitle: 'Blood 0.0.25 (public/inicio/main.blood)',
    bloodCode: `fn extra_definitions(copies: u64) -> u64 {
    if copies > 1 { copies - 1 } else { 0 }
}

test "empty inventory" {
    assert extra_definitions(0) == 0
}

test "three sources" {
    assert extra_definitions(3) == 2
}`,
    rustTitle: 'Rust 1.100.1 (public/inicio/extra.rs)',
    rustCode: `fn extra_definitions(copies: u64) -> u64 {
    copies.saturating_sub(1)
}

#[test]
fn counts() {
    for (copies, expected) in [(0, 0), (1, 0), (2, 1), (3, 2), (5, 4)] {
        assert_eq!(extra_definitions(copies), expected);
    }
}`,
    note: 'Bloques test integrados en la misma sintaxis del lenguaje. En Blood la condición evita underflow en u64; en Rust usamos saturating_sub.',
    verified: '7/7 VM · 1/1 rustc',
  },
  {
    id: 'effects',
    label: 'Efectos tipados (MemFs)',
    bloodTitle: 'Blood 0.0.25 (public/radar/main.blood)',
    bloodCode: `fn leer(ruta: str) -> str
    needs { std.sys.Fs }
    fails { std.sys.IoError, std.Malformed } {
    std.sys.Fs.read_text(ruta)?
}

test "disco en memoria" {
    provide { std.sys.MemFs } {
        std.sys.write_text("demo.csv", "id,origen\\na,x\\na,y\\n")?
        assert informe(leer("demo.csv")?) == "a: 1\\n"
    }
}`,
    rustTitle: 'Rust 1.100.1 (trait o fs directo)',
    rustCode: `use std::{fs, io};

fn leer(ruta: &str) -> io::Result<String> {
    fs::read_to_string(ruta)
}
// Para simular disco en tests en Rust necesitas
// definir un trait propio o usar un directorio temporal.`,
    note: 'En Blood los efectos (needs / fails) van DESPUÉS del tipo de retorno. MemFs reemplaza el disco en pruebas nativas verificadas con Clang 18.',
    verified: 'blood test nativo · 3/3 passed',
  },
];

export const LANG_COMPARISON = [
  ['Dificultad', 'Alta', 'Media-alta', 'Alta', 'Media'],
  ['Rendimiento potencial', 'Muy alto', 'Muy alto', 'Muy alto', 'Alto'],
  ['Memoria', 'Ownership explícito', 'Ownership inferido (view)', 'Manual', 'Automática (GC)'],
  ['Ecosistema', 'Maduro', 'Pre-alfa experimental', 'En desarrollo', 'Enorme'],
  ['Oportunidades laborales', 'Buenas en nichos', 'Inciertas', 'De nicho', 'Muy amplias'],
  ['Desarrollo con IA', 'Muy bueno', 'SKILL.md nativo (limitado aún)', 'Bueno', 'Excelente'],
  ['Prioridad 2027', '9.5 / 10', '7 / 10', '6 / 10', '10 / 10'],
] as const;

export const WRITE_THIS_ROWS = [
  ['pub / priv en ítems', 'Ítems nuevos sin visibilidad'],
  ['let i: u64 = 0', 'let mut i = 0'],
  ['s.len(), v.len(), m.len()', 's.len (como propiedad)'],
  ['fn f(x: T) -> U needs { S } fails { E }', 'needs/fails antes de -> U'],
  ['.Some(x), .None, .Ok(x), .Err(e)', 'Option.Some { value: x }'],
  ['if x is .Some(v)', 'match de 2 brazos hacia bool'],
  ['catch { CsvError.Vacio => .None }', 'catch { .Vacio => .None }'],
  ['let r: Option<str> = try { ... }', 'try { .Some(v) } sin tipo'],
  ['"hola $nombre (\x24{n + 1})"', 'Concatenación con + sobre str'],
  ['xs.filter { x => x.ok }', 'xs.filter(|x| x.ok)'],
  ['std.sys.Stdio.write_out(s)?', 'std.os.print sin FFI'],
  ['Sin punto y coma final', 'Punto y coma obligatorio'],
] as const;

/* Structural check of a Prisma schema: block shape, enum values, type and
   relation references. Not a substitute for `prisma validate`, but it catches
   the mistakes that stop `prisma generate` dead. */
import fs from 'node:fs';
const text = fs.readFileSync(process.argv[2], 'utf8');
const lines = text.split('\n');
const errs = [];
const strip = (l) => l.replace(/\/\/.*$/, '').trimEnd();

// 1. blocks must be multi-line
lines.forEach((l, i) => {
  const s = strip(l);
  if (/^\s*(generator|datasource|model|enum|type)\s+\w+\s*\{.*\}/.test(s))
    errs.push(`${i + 1}: single-line block — Prisma needs one declaration per line: ${s.trim()}`);
});

// 2. parse blocks
const blocks = [];
let cur = null, depth = 0;
lines.forEach((raw, i) => {
  const s = strip(raw);
  const open = /^\s*(generator|datasource|model|enum|type)\s+(\w+)\s*\{\s*$/.exec(s);
  if (open && !cur) { cur = { kind: open[1], name: open[2], start: i + 1, body: [] }; depth = 1; return; }
  if (cur) {
    depth += (s.match(/\{/g) || []).length - (s.match(/\}/g) || []).length;
    if (depth <= 0) { cur.end = i + 1; blocks.push(cur); cur = null; return; }
    if (s.trim()) cur.body.push({ n: i + 1, s: s.trim() });
  }
});
if (cur) errs.push(`block "${cur.name}" opened at line ${cur.start} is never closed`);

const models = new Set(blocks.filter(b => b.kind === 'model').map(b => b.name));
const enums = new Set(blocks.filter(b => b.kind === 'enum').map(b => b.name));
const SCALARS = new Set(['String','Int','BigInt','Float','Decimal','Boolean','DateTime','Json','Bytes','Unsupported']);

// 3. generator + datasource required fields
const gen = blocks.find(b => b.kind === 'generator');
const ds = blocks.find(b => b.kind === 'datasource');
if (!gen) errs.push('no generator block');
else if (!gen.body.some(l => /^provider\s*=/.test(l.s))) errs.push(`generator "${gen.name}" has no provider`);
if (!ds) errs.push('no datasource block');
else {
  if (!ds.body.some(l => /^provider\s*=/.test(l.s))) errs.push(`datasource "${ds.name}" has no provider`);
  if (!ds.body.some(l => /^url\s*=/.test(l.s))) errs.push(`datasource "${ds.name}" has no url`);
}

// 4. enum values: one bare identifier per line
for (const b of blocks.filter(b => b.kind === 'enum')) {
  for (const { n, s } of b.body) {
    if (s.startsWith('@@')) continue;
    if (!/^[A-Za-z_]\w*$/.test(s)) errs.push(`${n}: enum ${b.name} — "${s}" is not a bare value`);
  }
}

// 5. model fields: known type, and relations that pair up
const relations = [];
const fieldsOf = new Map();
for (const b of blocks.filter(b => b.kind === 'model')) {
  const names = new Set();
  for (const { n, s } of b.body) {
    if (s.startsWith('@@') || s.startsWith('//')) continue;
    const m = /^(\w+)\s+(\w+)(\[\])?(\?)?(.*)$/.exec(s);
    if (!m) { errs.push(`${n}: ${b.name} — cannot read field: ${s}`); continue; }
    const [, field, type, list, opt, rest] = m;
    names.add(field);
    if (!SCALARS.has(type) && !models.has(type) && !enums.has(type))
      errs.push(`${n}: ${b.name}.${field} has unknown type ${type}`);
    if (list && opt) errs.push(`${n}: ${b.name}.${field} is both a list and optional`);
    const rel = /@relation\(\s*(?:"([^"]*)"\s*,?\s*)?(.*)\)/.exec(rest);
    if (models.has(type)) {
      relations.push({ line: n, model: b.name, field, target: type, list: !!list,
        name: rel?.[1] ?? '', args: rel?.[2] ?? '', hasFields: /fields\s*:/.test(rest) });
    }
  }
  fieldsOf.set(b.name, names);
}

// every relation needs its mirror on the other model, with a matching name
for (const r of relations) {
  const back = relations.filter(x => x.model === r.target && x.target === r.model && (x.name ?? '') === (r.name ?? ''));
  if (!back.length)
    errs.push(`${r.line}: ${r.model}.${r.field} -> ${r.target} has no matching field back on ${r.target}${r.name ? ` (relation "${r.name}")` : ''}`);
  else if (back.length > 1 && !r.name)
    errs.push(`${r.line}: ${r.model}.${r.field} -> ${r.target} is ambiguous; name the relation`);
  if (r.hasFields) {
    const fieldsArg = /fields\s*:\s*\[([^\]]*)\]/.exec(r.args);
    for (const f of (fieldsArg?.[1] ?? '').split(',').map(x => x.trim()).filter(Boolean)) {
      if (!fieldsOf.get(r.model)?.has(f))
        errs.push(`${r.line}: ${r.model}.${r.field} references field "${f}" which ${r.model} does not have`);
    }
  }
}

// 6. @@index / @@unique must name real fields
for (const b of blocks.filter(b => b.kind === 'model')) {
  for (const { n, s } of b.body) {
    const m = /^@@(index|unique|id)\(\s*\[([^\]]*)\]/.exec(s);
    if (!m) continue;
    for (const f of m[2].split(',').map(x => x.trim()).filter(Boolean)) {
      if (!fieldsOf.get(b.name)?.has(f)) errs.push(`${n}: ${b.name} @@${m[1]} names "${f}" which is not a field`);
    }
  }
}

console.log(`blocks: ${blocks.length} (${models.size} models, ${enums.size} enums)`);
console.log(`relations checked: ${relations.length}`);
if (errs.length) { console.log('\nPROBLEMS:'); errs.forEach(e => console.log('  ' + e)); process.exit(1); }
console.log('\nschema is structurally sound');

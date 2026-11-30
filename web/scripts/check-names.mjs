/* Every identifier the browser bundle uses must resolve, or the page dies at
   runtime with "x is not defined" — which a bundler happily ships, because it
   only checks syntax. Runs over src/ before the build. */
import ts from 'typescript';
import fs from 'node:fs';
import path from 'node:path';

const root = path.resolve(process.argv[2] ?? 'src');
const files = [];
(function walk(d) {
  for (const e of fs.readdirSync(d, { withFileTypes: true })) {
    const p = path.join(d, e.name);
    if (e.isDirectory()) walk(p);
    else if (/\.jsx?$/.test(e.name)) files.push(p);
  }
}(root));

const program = ts.createProgram(files, {
  allowJs: true, checkJs: true, noEmit: true, skipLibCheck: true,
  jsx: ts.JsxEmit.Preserve, target: ts.ScriptTarget.ESNext,
  module: ts.ModuleKind.ESNext, moduleResolution: ts.ModuleResolutionKind.Bundler,
});

// 2304 unresolved name · 2448/2454 used before it exists · 2451 declared twice
const FATAL = new Set([2304, 2448, 2454, 2451, 2552]);
const found = ts.getPreEmitDiagnostics(program).filter((d) => FATAL.has(d.code));

for (const d of found) {
  const where = d.file ? (() => {
    const { line, character } = d.file.getLineAndCharacterOfPosition(d.start);
    return `${path.relative(process.cwd(), d.file.fileName)}:${line + 1}:${character + 1}`;
  })() : '';
  console.log(`  ${where}  ${ts.flattenDiagnosticMessageText(d.messageText, ' ')}`);
}

console.log(`checked ${files.length} files`);
if (found.length) { console.log(`\n${found.length} name(s) will not resolve at runtime`); process.exit(1); }
console.log('every name resolves');

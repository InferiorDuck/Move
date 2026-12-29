import { execFileSync } from 'node:child_process';
import { mkdirSync } from 'node:fs';
import { createRequire } from 'node:module';
import { pathToFileURL } from 'node:url';
import { resolve } from 'node:path';
import * as esbuild from 'esbuild';

const root = import.meta.dirname;
const require = createRequire(import.meta.url);
const tscBin = require.resolve('typescript/bin/tsc');

execFileSync(process.execPath, [tscBin, '-p', '.'], { cwd: root, stdio: 'inherit' });
console.log('TypeScript OK');

mkdirSync(resolve(root, 'dist'), { recursive: true });
await esbuild.build({
  entryPoints: [resolve(root, 'src/index.ts')],
  bundle: true,
  platform: 'node',
  format: 'esm',
  target: 'es2022',
  outfile: resolve(root, 'dist/bundle.js'),
});

await import(pathToFileURL(resolve(root, 'dist/bundle.js')).href);
console.log('Built & verified dist/bundle.js');

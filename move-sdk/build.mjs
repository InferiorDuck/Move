import { spawnSync } from 'node:child_process';
import { join, resolve } from 'node:path';

const mac = process.platform === 'darwin';
const thirdParty = resolve(import.meta.dirname, mac ? '../../chromium/src/third_party' : '../chromium/src/third_party');
function run(program, args) {
  const result = spawnSync(program, args, { cwd: import.meta.dirname, stdio: 'inherit' });
  if (result.error) throw result.error;
  if (result.status !== 0) process.exit(result.status ?? 1);
}

run(process.execPath, [join(thirdParty, 'node/node_modules/typescript/bin/tsc'), '-p', '.']);
console.log('TypeScript OK');
run(mac ? resolve(import.meta.dirname, '../../tools/esbuild') : join(thirdParty, 'devtools-frontend/src/third_party/esbuild/esbuild.exe'), [
  'src/index.ts', '--bundle', '--platform=node', '--format=esm', '--target=es2022',
  '--outfile=dist/bundle.js',
]);
await import('./dist/bundle.js');
console.log('Loaded dist/bundle.js');

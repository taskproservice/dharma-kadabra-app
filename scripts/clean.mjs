import { rmSync } from 'node:fs';

const paths = ['.next', '.vercel', 'tsconfig.tsbuildinfo', 'node_modules/.cache', 'out'];
for (const path of paths) {
  rmSync(path, { recursive: true, force: true });
}
console.log(`Cleaned ${paths.join(', ')}`);

import { existsSync, copyFileSync } from 'node:fs';
import { spawnSync } from 'node:child_process';
import { fileURLToPath } from 'node:url';
import { dirname, resolve } from 'node:path';

const root = resolve(dirname(fileURLToPath(import.meta.url)), '..');
const major = Number(process.versions.node.split('.')[0]);

if (major < 22) {
  console.error(`Node.js 22 or newer is required. Current version: ${process.version}`);
  process.exit(1);
}

const envPath = resolve(root, '.env');
if (!existsSync(envPath)) {
  copyFileSync(resolve(root, '.env.example'), envPath);
  console.log('Created .env from .env.example. Review its values before starting the app.');
} else {
  console.log('.env already exists; leaving it unchanged.');
}

const npmCommand = process.platform === 'win32' ? 'npm.cmd' : 'npm';
const steps = [
  ['Install workspace dependencies', ['install']],
  ['Generate the custom SVG icon sprite', ['run', 'icons:build']],
  ['Build shared types and schemas', ['run', 'build', '--workspace', '@am/shared']],
];

for (const [label, args] of steps) {
  console.log(`\n=== ${label} ===`);
  const result = spawnSync(npmCommand, args, {
    cwd: root,
    stdio: 'inherit',
    shell: process.platform === 'win32',
    env: process.env,
  });
  if (result.error) {
    console.error(result.error.message);
    process.exit(1);
  }
  if (result.status !== 0) {
    console.error(`${label} failed. Fix the error above, then run npm run setup again.`);
    process.exit(result.status ?? 1);
  }
}

console.log('\nSetup complete. Start MongoDB, then run: npm run dev');

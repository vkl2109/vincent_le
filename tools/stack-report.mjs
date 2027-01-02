import { readFileSync, writeFileSync } from 'node:fs';
const read = (name) => JSON.parse(readFileSync(name, 'utf8'));
const { packages } = read('package-lock.json');
const { scripts, dependencies, devDependencies } = read('package.json');
const direct = { ...dependencies, ...devDependencies };
const versions = {};
for (const name of [
  'react',
  'react-dom',
  'vite',
  'ts-compiler',
  '@tanstack/react-router',
  '@tanstack/react-query',
  'openapi-fetch',
  'eslint',
  'playwright',
  'vitest',
  'prettier',
  'lucide-react',
]) {
  if (!Object.hasOwn(direct, name)) continue;
  const version = packages['node_modules/' + name]?.version;
  if (!/^\d+\.\d+\.\d+$/.test(version)) throw Error('Invalid version for ' + name);
  versions[name === 'ts-compiler' ? 'typescript' : name] = version;
}
const checks = Object.fromEntries(
  ['lint', 'format:check', 'typecheck', 'test:client', 'test:coverage', 'check'].map((k) => [
    k,
    !!scripts[k],
  ]),
);
writeFileSync('dist/stack-health.json', JSON.stringify({ versions, checks }));

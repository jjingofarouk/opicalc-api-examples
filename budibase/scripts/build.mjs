import { build } from 'esbuild';
import { mkdir, readFile, writeFile, copyFile } from 'node:fs/promises';
import { createHash } from 'node:crypto';
import { execFileSync } from 'node:child_process';

await mkdir('dist', { recursive: true });
await build({
  entryPoints: ['src/index.ts'], bundle: true, platform: 'node',
  target: 'node20', format: 'cjs', outfile: 'dist/plugin.min.js',
});
const bundle = await readFile('dist/plugin.min.js');
await writeFile('dist/plugin.min.js', Buffer.concat([bundle, Buffer.from('\nmodule.exports = module.exports.default;\n')]));
const hash = createHash('sha1').update(await readFile('dist/plugin.min.js')).digest('hex');
const schema = JSON.parse(await readFile('schema.json', 'utf8'));
const pkg = JSON.parse(await readFile('package.json', 'utf8'));
await writeFile('dist/schema.json', JSON.stringify({ ...schema, hash, version: pkg.version }, null, 2));
await copyFile('package.json', 'dist/package.json');
await copyFile('icon.svg', 'dist/icon.svg');
await copyFile('LICENSE', 'dist/LICENSE');
execFileSync('tar', ['-czf', pkg.name + '-' + pkg.version + '.tar.gz', 'schema.json', 'package.json', 'plugin.min.js', 'icon.svg', 'LICENSE'], { cwd: 'dist' });

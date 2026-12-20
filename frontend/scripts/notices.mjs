import { readFile, writeFile } from 'node:fs/promises';
import { createRequire } from 'node:module';
import { dirname, join } from 'node:path';
import process from 'node:process';
const require = createRequire(import.meta.url);
const packages = ['lit', 'lit-html', 'lit-element', '@lit/reactive-element', '@mdi/js'];
const notices = await Promise.all(
  packages.map(async (name) => {
    let folder = dirname(require.resolve(name));
    while (true) {
      try {
        if (JSON.parse(await readFile(join(folder, 'package.json'), 'utf8')).name === name) break;
      } catch {
        /* A package may resolve through a nested entry point. */
      }
      const parent = dirname(folder);
      if (parent === folder) throw new Error(`Cannot locate license for ${name}`);
      folder = parent;
    }
    return `${name}\n${await readFile(join(folder, 'LICENSE'), 'utf8')}`;
  }),
);
await writeFile(
  process.argv[2] || 'custom_components/hello_fairy/frontend/THIRD_PARTY_NOTICES.txt',
  notices.join('\n\n'),
);

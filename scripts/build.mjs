import { readFile, writeFile, mkdir, copyFile } from 'node:fs/promises';
import { resolve } from 'node:path';
import { renderSite } from '../src/render.mjs';
import { mediaFiles } from '../src/media.mjs';

const readJson = async (path) => JSON.parse(await readFile(path, 'utf8'));
const site = await readJson('content/site.json');
const projects = await readJson('content/projects.json');
const media = mediaFiles(projects);
const output = resolve('dist');
const files = renderSite(site, projects);

for (const [file, html] of files) {
  const folder = resolve(output, file, '..');
  await mkdir(folder, { recursive: true });
  await writeFile(resolve(output, file), html);
}
await mkdir(resolve(output, 'assets'), { recursive: true });
await copyFile('src/style.css', resolve(output, 'assets/style.css'));
await copyFile('src/mark.svg', resolve(output, 'assets/mark.svg'));
await copyFile('src/gallery.mjs', resolve(output, 'assets/gallery.mjs'));
await writeFile(resolve(output, '.nojekyll'), '');

if (media.size) await mkdir(resolve(output, 'assets/projects'), { recursive: true });
for (const file of media) {
  await copyFile(file, resolve(output, file));
}
console.log('已建置四頁靜態網站。');

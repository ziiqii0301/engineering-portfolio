import { readdir, readFile } from 'node:fs/promises';
import { execFileSync } from 'node:child_process';
import { extname } from 'node:path';
import { mediaFiles, youtubeWatchUrl } from '../src/media.mjs';

const routes = ['index.html', 'projects/robotic-arm/index.html', 'projects/solar-demo/index.html', 'about-site/index.html'];
const origin = 'https://example.invalid/portfolio/';
const gallery = /^assets\/(?:projects\/[a-z0-9][a-z0-9-]*\.(?:jpe?g|png|webp|mp4|webm|vtt)|profile\/[a-z0-9][a-z0-9-]*\.(?:jpe?g|png|webp))$/;
const sourceFile = /^(?:AGENTS\.md|README\.md|\.gitignore|package(?:-lock)?\.json|playwright\.config\.mjs|src\/mark\.svg|(?:docs|src|scripts|tests|content|\.github\/workflows)\/[a-z0-9_.-]+\.(?:md|mjs|css|json|yml))$/;
const disallowedText = [
  ['疑似信箱', /[a-z0-9._%+-]+@[a-z0-9.-]+\.[a-z]{2,}/i],
  ['疑似電話', /(?<![\d.])(?:\+886[- .]?(?:\(?0\)?[- .]?)?|0)(?:9\d{2}[- .]?\d{3}[- .]?\d{3}|[2-8](?:[- .]?\d){7,8})(?![\d.])/],
  ['疑似憑證', /(?:-----BEGIN (?:[A-Z ]+ )?PRIVATE KEY-----|gh[pousr]_[A-Za-z0-9]{20,}|github_pat_[A-Za-z0-9_]{20,}|(?:AKIA|ASIA)[A-Z0-9]{16}|sk-(?:proj-)?[A-Za-z0-9_-]{24,}|(?:api[_-]?key|token|password|secret)\s*[:=]\s*["'][A-Za-z0-9+/_.-]{20,}["'])/i]
];

const failures = new Set();
const flag = (message) => failures.add(message);
const projectData = JSON.parse(await readFile('content/projects.json', 'utf8'));
const siteData = JSON.parse(await readFile('content/site.json', 'utf8'));
const media = mediaFiles(siteData, projectData);
const youtubeLinks = new Map(projectData.map((project) => [
  'projects/' + project.slug + '/index.html',
  youtubeWatchUrl(project.media.find((item) => item.kind === 'video')?.youtubeUrl)
]));
const output = new Set(['.nojekyll', 'assets/style.css', 'assets/mark.svg', 'assets/gallery.mjs', ...routes, ...media]);

function scanText(buffer, location) {
  for (const [rule, pattern] of disallowedText) {
    if (pattern.test(buffer.toString('utf8'))) flag(rule + '｜' + location);
  }
}

function scanMedia(buffer, file) {
  const location = '網站素材';
  const suffix = extname(file);
  if (suffix === '.vtt') return scanText(buffer, location);
  const signature = buffer.subarray(0, 12).toString('hex');
  const valid = {
    '.jpg': signature.startsWith('ffd8ff'),
    '.jpeg': signature.startsWith('ffd8ff'),
    '.png': signature.startsWith('89504e470d0a1a0a'),
    '.webp': signature.startsWith('52494646') && signature.endsWith('57454250'),
    '.webm': signature.startsWith('1a45dfa3'),
    '.mp4': buffer.subarray(4, 8).toString() === 'ftyp'
  };
  if (!valid[suffix]) flag('媒體格式不符｜' + location);

  if (suffix === '.webp' && valid[suffix]) {
    for (let offset = 12; offset + 8 <= buffer.length;) {
      const name = buffer.toString('ascii', offset, offset + 4);
      if (['EXIF', 'XMP '].includes(name)) flag('WebP 含附加中繼資料｜' + location);
      const size = buffer.readUInt32LE(offset + 4);
      offset += 8 + size + (size % 2);
      if (offset > buffer.length) flag('WebP 資料區塊不完整｜' + location);
    }
    return;
  }
  // Reject common embedded metadata containers without printing their contents.
  if (/\b(?:Exif|eXIf|EXIF|XMP |GPSLatitude|GPSLongitude|CopyrightNotice)\b|(?:eXIf|XMP |<x:xmpmeta|ns\.adobe\.com\/xap|com\.apple\.quicktime\.(?:location|make|model)|©xyz|iTXt|tEXt|zTXt|Photoshop 3\.0)/.test(buffer.toString('latin1'))) {
    flag('媒體含疑似附加中繼資料｜' + location);
  }
}

const repoFiles = execFileSync('git', ['ls-files', '-z', '--cached', '--others', '--exclude-standard'], { encoding: 'utf8' }).split('\0').filter(Boolean);
for (const file of new Set(repoFiles)) {
  if (gallery.test(file)) {
    if (!media.has(file)) flag('有未引用的網站素材。');
    scanMedia(await readFile(file), file);
  } else if (sourceFile.test(file) && file !== 'scripts/check.mjs') {
    const buffer = await readFile(file).catch((error) => {
      if (error.code === 'ENOENT') return null;
      throw error;
    });
    if (buffer) scanText(buffer, '版本庫文字檔');
  } else if (!sourceFile.test(file)) {
    flag('版本庫有超出公開檔案許可範圍的檔案。');
  }
}

for (const file of await readdir('dist', { recursive: true, withFileTypes: true })) {
  const folder = file.parentPath.replaceAll('\\', '/').replace(/^dist\/?/, '');
  const path = (folder ? folder + '/' : '') + file.name;
  if (!file.isDirectory() && (!file.isFile() || !output.has(path))) flag('建置目錄有未列入許可範圍的檔案。');
}

const htmlFiles = new Map(await Promise.all(routes.map(async (route) => [route, await readFile('dist/' + route, 'utf8')])));
for (const [route, html] of htmlFiles) {
  scanText(Buffer.from(html), route);
  if (!html.includes('<meta name="robots" content="noindex,nofollow">')) flag('缺少索引限制｜' + route);
  const markup = html.replace('<script src="../../assets/gallery.mjs" type="module"></script>', '');
  if (/<(?:form|script|iframe|object|embed)\b|\son[a-z]+="/i.test(markup)) flag('發現不允許的頁面元件｜' + route);
  for (const [, attribute, value] of html.matchAll(/\b(href|src|poster|action)="([^"]+)"/g)) {
    let url;
    try {
      url = new URL(value, origin + route.replace(/index\.html$/, ''));
    } catch {
      flag('無效網址｜' + route);
      continue;
    }
    if (attribute === 'href' && url.href === youtubeLinks.get(route)) continue;
    if (url.origin !== new URL(origin).origin || !url.href.startsWith(origin)) {
      flag('偵測到非站內網址｜' + route);
      continue;
    }
    const file = url.pathname.slice(new URL(origin).pathname.length).replace(/(^|\/)$/, '$1index.html');
    if (!output.has(file) || !await readFile('dist/' + file).catch(() => null)) flag('站內連結或資源遺失｜' + route);
    const fragment = decodeURIComponent(url.hash.slice(1));
    if (fragment && !htmlFiles.get(file)?.includes('id="' + fragment + '"')) flag('站內定位遺失｜' + route);
  }
}

if (failures.size) {
  for (const failure of failures) console.error(failure);
  process.exitCode = 1;
} else {
  console.log('四頁站內連結、素材、索引限制及隱私掃描通過。');
}

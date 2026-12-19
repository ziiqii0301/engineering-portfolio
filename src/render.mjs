import { artwork, icon } from './visuals.mjs';
import { youtubeWatchUrl } from './media.mjs';

const escape = (value) => String(value).replace(/[&<>"']/g, (char) => ({
  '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;', "'": '&#39;'
})[char]);
const e = escape;
const arrow = icon('arrow');
const back = icon('back');
const up = icon('up');
const chips = (items) => '<ul class="chips">' + items.map((item) => '<li>' + e(item) + '</li>').join('') + '</ul>';
const section = (id, english, title, body) => `
<section class="section" id="${id}">
  <div class="section-label"><span></span>${english}</div>
  <h2>${e(title)}</h2>
  ${body}
</section>`;

function layout(site, title, description, base, page, body, gallery = false) {
  const home = base || './';
  const about = home + 'about-site/';
  return `<!doctype html>
<html lang="zh-Hant-TW" id="top">
<head>
  <meta charset="utf-8">
  <meta name="viewport" content="width=device-width, initial-scale=1">
  <meta name="robots" content="noindex,nofollow">
  <meta name="description" content="${e(description)}">
  <title>${e(title)}｜${e(site.name)}${page === 'home' ? '' : '・工程作品集'}</title>
  <link rel="stylesheet" href="${home}assets/style.css?v=20261219">
  <link rel="icon" href="${home}assets/mark.svg" type="image/svg+xml">
  ${gallery ? '<script src="../../assets/gallery.mjs" type="module"></script>' : ''}
</head>
<body>
<a class="skip" href="#main">跳至主要內容</a>
<header class="header">
  <div class="wrap header-inner">
    <a class="brand" href="${home}"${page === 'home' ? ' aria-current="page"' : ''}>
      <span class="brand-icon">${icon('mark')}</span>
      <span><strong>${e(site.name)}</strong><small>${e(site.identity)}</small></span>
    </a>
    <nav aria-label="主要導覽">
      <a href="${home}#experience">工程經歷</a>
      <a href="${home}#projects">精選作品</a>
      <a href="${home}#growth">技師規劃</a>
      <a href="${about}"${page === 'about' ? ' aria-current="page"' : ''}>關於本站</a>
    </nav>
  </div>
</header>
<main class="wrap" id="main" tabindex="-1">${body}</main>
<footer class="footer">
  <div class="wrap footer-inner">
    <div><strong>${e(site.name)}</strong><small>${e(site.identity)}</small></div>
    <div class="footer-links">
      ${page === 'home' ? `<a href="${about}">關於本站 ${arrow}</a>` : `<a href="${home}">返回首頁 ${back}</a>`}
      <a href="#top">回到頁首 ${up}</a>
    </div>
  </div>
</footer>
</body>
</html>
`;
}

function projectCard(project) {
  const visual = project.cover ? imageMarkup(project.cover, './') : artwork(project.visual);
  return `<a class="project-card" href="./projects/${e(project.slug)}/">
    <div class="project-art grid-art">${visual}</div>
    <div class="project-card-body">
      <div class="project-meta"><span>${e(project.status)}</span><span>${e(project.year)}</span></div>
      <h3>${e(project.title)}</h3>
      <p>${e(project.summary)}</p>
      ${chips(project.tags)}
      <span class="card-action">查看作品 ${arrow}</span>
    </div>
  </a>`;
}

function home(site, projects) {
  const experience = site.experience.map((entry) => `
        <li class="experience-entry">
          <div class="period">${e(entry.period)}</div>
          <div><h3>${e(entry.title)}${entry.organization ? `<span class="organization">｜${e(entry.organization)}</span>` : ''}</h3>
          <p>${e(entry.body)}</p>
          ${entry.details ? `<ul class="work-list">${entry.details.map(([name, detail]) =>
            `<li><strong>${e(name)}</strong><span>${e(detail)}</span></li>`).join('')}</ul>` : ''}
          </div>
        </li>`).join('');
  return `
<section class="hero" aria-labelledby="hero-title">
  <div class="hero-copy">
    <div class="eyebrow"><i></i> CIVIL ENGINEERING PORTFOLIO</div>
    <h1 id="hero-title">${e(site.headline[0])}<br><em>${e(site.headline[1])}</em></h1>
    <p class="motto">${e(site.motto)}</p>
    <div class="actions">
      <a class="button primary" href="#experience">瀏覽工程經歷 ${arrow}</a>
      <a class="button secondary" href="#projects">查看作品 ${arrow}</a>
    </div>
  </div>
  <div class="hero-art grid-art" aria-hidden="true">
    <div class="drawing-label"><span></span> STRUCTURAL STUDY</div>
    ${artwork('bridge')}
    <div class="drawing-footer"><span>桁架結構示意</span><span>TRUSS ELEVATION</span></div>
  </div>
</section>
<ul class="values">${site.values.map(([title, body], index) => `
  <li><span class="value-icon">${icon(['layers', 'network', 'people'][index])}</span><div><strong>${e(title)}</strong><p>${e(body)}</p></div></li>`).join('')}
</ul>
${section('profile', 'PROFILE', '個人簡介', `<div class="profile-copy"><p>${e(site.intro)}</p>${chips(site.traits)}</div>${profileTimeline(site.profileTimeline)}`)}
${section('experience', 'EXPERIENCE', '工程與研究經歷', `<ol class="experience">${experience}</ol>`)}
${section('projects', 'SELECTED PROJECTS', '精選作品', `<div class="project-grid">${projects.map(projectCard).join('')}</div>`)}
${section('growth', 'PROFESSIONAL DEVELOPMENT', site.growth.title, `<div class="growth-panel">
  <div><h3>${e(site.growth.goal)}</h3><p>${e(site.growth.body)}</p></div>
  <ol class="roadmap">${site.growth.timeline.map(([year, text, status]) =>
    `<li><strong>${e(year)}</strong><span>${e(text)}</span><small>${e(status)}</small></li>`).join('')}</ol>
</div>`)}
<div class="closing">
  ${section('career', 'CAREER DIRECTION', '職涯選擇', `<p>${e(site.career)}</p>`)}
  ${section('idea', 'ENGINEERING PERSPECTIVE', '工程理念', `<div class="idea"><span class="status">${e(site.idea.status)}</span><h3>${e(site.idea.title)}</h3><p>${e(site.idea.body)}</p></div>`)}
</div>`;
}

function articleSection([title, body]) {
  return `<section class="article-section"><h2>${e(title)}</h2><p>${e(body)}</p></section>`;
}

function imageMarkup(item, base) {
  if (!item.alt || !Number.isInteger(item.width) || !Number.isInteger(item.height) || item.width < 1 || item.height < 1) {
    throw new Error('已上傳的圖片需要替代文字與有效尺寸。');
  }
  return `<img src="${base}${e(item.file)}" alt="${e(item.alt)}" loading="lazy" decoding="async" width="${item.width}" height="${item.height}">`;
}

function profileTimeline(timeline) {
  return `<figure class="profile-timeline">
    <div class="timeline-heading">
      <h3>畢業後的工作與學習歷程</h3>
      <span>${e(timeline.caption)}</span>
    </div>
    <a class="timeline-image" href="./${e(timeline.file)}" target="_blank" rel="noopener noreferrer">
      ${imageMarkup(timeline, './')}
      <span class="zoom-icon">${icon('zoom')} 放大時程圖<span class="timeline-new-tab">（新分頁）</span></span>
    </a>
    <figcaption>
      <ol class="timeline-stages">${timeline.stages.map(([period, title, body]) =>
        `<li><span class="period">${e(period)}</span><strong>${e(title)}</strong><p>${e(body)}</p></li>`).join('')}</ol>
    </figcaption>
  </figure>`;
}

function photoItem(item, base) {
  const content = item.file
    ? `<a class="media-zoom" href="${base}${e(item.file)}" aria-label="放大瀏覽：${e(item.caption)}">
      ${imageMarkup(item, base)}<span class="zoom-icon">${icon('zoom')}</span>
    </a>`
    : `<div class="media-empty grid-art">${icon('image')}<span>素材待補</span></div>`;
  return `<figure class="media-item">${content}<figcaption>${e(item.caption)}</figcaption></figure>`;
}

function demoVideo(item, base) {
  const youtube = youtubeWatchUrl(item.youtubeUrl);
  const href = youtube || (item.file && base + item.file);
  const label = youtube ? '在 YouTube 觀看' : '觀看操作影片';
  if (!href) return '';

  return `<section class="article-section video-section" id="demo-video">
    <h2>實機操作影片</h2>
    <div class="video-link-card">
      <span class="value-icon">${icon('video')}</span>
      <div><h3>${e(item.caption)}</h3><p>${e(item.description)}</p></div>
      <a class="button secondary" data-demo-video href="${e(href)}" target="_blank" rel="noopener noreferrer" aria-label="${label}（在新分頁開啟）">${label} ${arrow}</a>
    </div>
  </section>`;
}

function projectPage(project, gallery) {
  const base = '../../';
  const diagram = project.diagram;
  const photos = project.media.filter((item) => item.kind === 'image');
  const video = project.media.find((item) => item.kind === 'video');
  return `
<div class="detail">
  <a class="back-link" href="${base}#projects">${back} 返回首頁・精選作品</a>
  <div class="detail-hero">
    <div>
      <div class="eyebrow"><i></i> SELECTED PROJECT</div>
      <h1>${e(project.title)}</h1>
      <div class="project-meta detail-meta"><span>${e(project.status)}</span><span>${e(project.year)}</span></div>
      <p>${e(project.summary)}</p>
      ${chips(project.tags)}
    </div>
    <div class="detail-art grid-art">${artwork(project.visual)}</div>
  </div>
  <article class="article">
    <div class="article-pair">${project.sections.slice(0, 2).map(articleSection).join('')}</div>
    <section class="diagram">
      <h2>${e(diagram.title)}</h2>
      <p>${e(diagram.caption)}</p>
      <ol>${diagram.steps.map(([label, title, note]) => `
        <li><span>${e(label)}</span><strong>${e(title)}</strong>${note ? `<small>${e(note)}</small>` : ''}</li>`).join('')}</ol>
    </section>
    <div class="article-pair">${project.sections.slice(2).map(articleSection).join('')}</div>
    <section class="article-section media-section" id="media">
      <h2>作品素材${project.source ? '與來源' : ''}</h2>
      ${project.source ? `<p>${e(project.source)}</p>` : ''}
      ${photos.length ? `<div class="media-grid">${photos.map((item) => photoItem(item, base)).join('')}</div>` : ''}
    </section>
    ${video ? demoVideo(video, base) : ''}
  </article>
  ${gallery ? `<dialog id="photo-viewer" aria-labelledby="viewer-caption">
    <div class="viewer-inner">
      <button class="button secondary viewer-close" type="button" autofocus>關閉</button>
      <figure><img alt=""><figcaption id="viewer-caption"></figcaption></figure>
    </div>
  </dialog>` : ''}
</div>`;
}

function aboutPage(site) {
  return `<div class="detail about">
  <a class="back-link" href="../">${back} 返回首頁</a>
  <div class="about-hero">
    <div class="eyebrow"><i></i> ABOUT THIS SITE</div>
    <h1>${e(site.about.title)}</h1>
    <p>${e(site.about.intro)}</p>
  </div>
  <article class="article article-pair">${site.about.sections.map(articleSection).join('')}</article>
</div>`;
}

export function renderSite(site, projects) {
  return new Map([
    ['index.html', layout(site, '個人工程作品集', site.motto, '', 'home', home(site, projects))],
    ['about-site/index.html', layout(site, site.about.title, site.about.intro, '../', 'about', aboutPage(site))],
    ...projects.map((project) => {
      const gallery = project.media.some((item) => item.kind === 'image' && item.file);
      return [
        `projects/${project.slug}/index.html`,
        layout(site, project.title, project.summary, '../../', project.slug, projectPage(project, gallery), gallery)
      ];
    })
  ]);
}

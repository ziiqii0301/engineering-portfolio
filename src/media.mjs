const mediaPath = /^assets\/projects\/[a-z0-9][a-z0-9-]*\.(jpg|jpeg|png|webp|mp4|webm|vtt)$/;
const profileImagePath = /^assets\/profile\/[a-z0-9][a-z0-9-]*\.(jpg|jpeg|png|webp)$/;

export function youtubeWatchUrl(value) {
  if (!value) return null;
  const url = new URL(value);
  let id;
  if (url.protocol === 'https:' && !url.username && !url.password && !url.port) {
    if (['youtube.com', 'www.youtube.com'].includes(url.hostname) && url.pathname === '/watch') {
      id = url.searchParams.get('v');
    }
    if (url.hostname === 'youtu.be') id = url.pathname.slice(1);
  }
  if (!id || !/^[a-zA-Z0-9_-]{11}$/.test(id)) throw new Error('請填寫有效的 YouTube 觀看連結。');
  return 'https://www.youtube.com/watch?v=' + id;
}

export function mediaFiles(site, projects) {
  const files = new Set();
  const timeline = site.profileTimeline;
  if (timeline) {
    if (!profileImagePath.test(timeline.file)) throw new Error('個人簡介圖片檔名或路徑無效。');
    files.add(timeline.file);
  }
  for (const project of projects) {
    const items = [project.cover, ...project.media].filter(Boolean);
    for (const item of items) {
      if (!item.file) continue;
      if (!mediaPath.test(item.file)) throw new Error('媒體檔名或路徑無效。');
      files.add(item.file);
    }
  }
  return files;
}

const dialog = document.querySelector('#photo-viewer');
const photo = dialog.querySelector('img');
const caption = dialog.querySelector('figcaption');
let opener;

if (typeof dialog.showModal === 'function') {
  for (const link of document.querySelectorAll('.media-zoom')) {
    link.setAttribute('aria-haspopup', 'dialog');
    link.addEventListener('click', (event) => {
      if (event.ctrlKey || event.metaKey || event.shiftKey || event.altKey) return;
      event.preventDefault();
      opener = link;
      const thumbnail = link.querySelector('img');
      photo.alt = thumbnail.alt;
      photo.src = link.href;
      caption.textContent = link.closest('figure').querySelector('figcaption').textContent;
      dialog.showModal();
    });
  }
}

dialog.querySelector('button').addEventListener('click', () => dialog.close());
dialog.addEventListener('click', (event) => {
  if (event.target === dialog) dialog.close();
});
dialog.addEventListener('close', () => {
  photo.removeAttribute('src');
  opener?.focus({ preventScroll: true });
});

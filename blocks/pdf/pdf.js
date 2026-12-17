/**
 * Embeds a PDF with the browser's built-in viewer.
 * Content: a link to the PDF in the first row; an optional second row is the title.
 * Variants: "tall" for a taller viewer.
 */
export default function decorate(block) {
  const link = block.querySelector('a[href]');
  if (!link) return;

  let url;
  try {
    url = new URL(link.href, window.location.href);
  } catch {
    return;
  }

  const rows = [...block.children];
  const title = rows.length > 1 ? rows[1].textContent.trim() : '';
  const label = title || link.textContent.trim() || 'PDF document';

  const frame = document.createElement('iframe');
  frame.src = `${url.href}${url.hash ? '' : '#view=FitH'}`;
  frame.title = label;
  frame.loading = 'lazy';

  const fallback = document.createElement('p');
  fallback.className = 'pdf-fallback';
  const download = document.createElement('a');
  download.href = url.href;
  download.textContent = `Open ${label} in a new tab`;
  download.target = '_blank';
  download.rel = 'noopener noreferrer';
  fallback.append(download);

  block.replaceChildren(frame, fallback);
}

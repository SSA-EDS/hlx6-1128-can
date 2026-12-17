function getYouTubeId(url) {
  if (url.hostname === 'youtu.be') return url.pathname.slice(1);
  if (url.pathname.startsWith('/embed/') || url.pathname.startsWith('/shorts/')) {
    return url.pathname.split('/')[2];
  }
  return url.searchParams.get('v');
}

function embedYouTube(url, autoplay) {
  const id = getYouTubeId(url);
  const params = new URLSearchParams({ rel: '0', ...(autoplay && { autoplay: '1', mute: '1' }) });
  const iframe = document.createElement('iframe');
  iframe.src = `https://www.youtube-nocookie.com/embed/${id}?${params}`;
  iframe.title = 'YouTube video';
  iframe.allow = 'autoplay; fullscreen; picture-in-picture; encrypted-media';
  iframe.allowFullscreen = true;
  iframe.loading = 'lazy';
  return iframe;
}

function embedVimeo(url, autoplay) {
  const id = url.pathname.split('/').filter(Boolean).pop();
  const iframe = document.createElement('iframe');
  iframe.src = `https://player.vimeo.com/video/${id}${autoplay ? '?autoplay=1&muted=1' : ''}`;
  iframe.title = 'Vimeo video';
  iframe.allow = 'autoplay; fullscreen; picture-in-picture';
  iframe.allowFullscreen = true;
  iframe.loading = 'lazy';
  return iframe;
}

function embedFile(url, autoplay) {
  const video = document.createElement('video');
  video.controls = true;
  video.playsInline = true;
  if (autoplay) {
    video.autoplay = true;
    video.muted = true;
  }
  const source = document.createElement('source');
  source.src = url.href;
  source.type = `video/${url.pathname.split('.').pop()}`;
  video.append(source);
  return video;
}

function loadVideo(block, url, autoplay) {
  const isYouTube = /(^|\.)youtube\.com$|^youtu\.be$/.test(url.hostname);
  const isVimeo = /(^|\.)vimeo\.com$/.test(url.hostname);
  let player;
  if (isYouTube) player = embedYouTube(url, autoplay);
  else if (isVimeo) player = embedVimeo(url, autoplay);
  else player = embedFile(url, autoplay);
  block.replaceChildren(player);
  block.dataset.embedLoaded = 'true';
}

export default function decorate(block) {
  const placeholder = block.querySelector('picture');
  const link = block.querySelector('a')?.href;
  if (!link) return;

  let url;
  try {
    url = new URL(link);
  } catch {
    return;
  }

  block.textContent = '';
  block.dataset.embedLoaded = 'false';

  if (placeholder) {
    // With a poster image, load the player only when the user asks for it.
    const wrapper = document.createElement('div');
    wrapper.className = 'video-placeholder';
    wrapper.append(placeholder);
    const button = document.createElement('button');
    button.type = 'button';
    button.className = 'video-play';
    button.setAttribute('aria-label', 'Play video');
    button.addEventListener('click', () => loadVideo(block, url, true));
    wrapper.append(button);
    block.append(wrapper);
    return;
  }

  const observer = new IntersectionObserver((entries) => {
    if (entries.some((entry) => entry.isIntersecting)) {
      observer.disconnect();
      loadVideo(block, url, false);
    }
  });
  observer.observe(block);
}

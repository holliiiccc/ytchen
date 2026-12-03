const prefersReducedMotion = matchMedia("(prefers-reduced-motion: reduce)");
const silentAutoplayVideos = document.querySelectorAll(
  'figure[data-media="video"] video[data-autoplay-silent]'
);

silentAutoplayVideos.forEach(video => {
  video.controls = true;
  video.playsInline = true;

  const audioTracks = video.audioTracks;
  if (!audioTracks || audioTracks.length !== 0) return;

  video.muted = true;
  video.loop = true;

  let inView = false;
  let userPaused = false;

  video.addEventListener("pause", () => {
    if (inView) userPaused = true;
  });

  const startWhenAllowed = async () => {
    if (!inView || userPaused || prefersReducedMotion.matches) return;
    try {
      await video.play();
    } catch {
      // Native controls remain available when the browser blocks autoplay.
    }
  };

  const observer = new IntersectionObserver(([entry]) => {
    inView = entry.isIntersecting;
    if (!inView) video.pause();
    else startWhenAllowed();
  }, { threshold: 0.35 });

  observer.observe(video);
  prefersReducedMotion.addEventListener("change", event => {
    if (event.matches) video.pause();
    else startWhenAllowed();
  });
});

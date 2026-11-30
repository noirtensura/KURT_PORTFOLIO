function playPortfolioIntro() {
  const intro = document.querySelector("#site-intro");
  const reducedMotion = window.matchMedia("(prefers-reduced-motion: reduce)");
  if (window.location.hash || reducedMotion.matches || typeof intro.showModal !== "function") return;

  const seenKey = "kurt.portfolio.intro-seen";
  try {
    if (sessionStorage.getItem(seenKey)) return;
  } catch {
    // Storage can be disabled even when video playback is available.
  }

  const video = intro.querySelector("video");
  const progress = intro.querySelector("progress");
  let playbackTimeout;

  function revealPortfolio() {
    if (!intro.open) return;

    window.clearTimeout(playbackTimeout);
    intro.close();
    video.pause();
    video.removeAttribute("src");
    video.load();
  }

  function watchPlayback() {
    window.clearTimeout(playbackTimeout);
    playbackTimeout = window.setTimeout(revealPortfolio, 4000);
  }

  intro.querySelector("button").addEventListener("click", revealPortfolio);
  intro.addEventListener("cancel", (event) => {
    event.preventDefault();
    revealPortfolio();
  });
  video.addEventListener("ended", revealPortfolio);
  video.addEventListener("error", revealPortfolio);
  video.addEventListener("timeupdate", () => {
    if (!intro.open || !Number.isFinite(video.duration)) return;

    progress.value = video.currentTime / video.duration;
    watchPlayback();
  });

  intro.showModal();
  try {
    sessionStorage.setItem(seenKey, "1");
  } catch {
    // The skip control and playback still work without storage.
  }

  watchPlayback();
  video.muted = true;
  video.src = video.dataset.src;
  video.play().catch(revealPortfolio);
}

playPortfolioIntro();

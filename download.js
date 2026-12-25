// Points every download button at the ZIP file of the latest release.
{
  const API = "https://api.github.com/repos/Dizzle-code/Islet-Website/releases/latest";
  const FILES = "https://github.com/Dizzle-code/Islet-Website/releases/download/";
  const KEY = "islet.demo";
  // GitHub answers only 60 requests per hour and address without a login.
  const MAX_AGE = 10 * 60 * 1000;

  const spots = [...document.querySelectorAll("[data-get]")].map(spot => ({
    link: spot.querySelector("[data-link]"),
    retry: spot.querySelector("[data-retry]"),
    meta: spot.querySelector("[data-meta]"),
  }));
  /// Folded until someone downloads or asks for them.
  const steps = document.getElementById("steps");
  const say = document.getElementById("say");
  let release = null;
  let isLoading = false;
  /// A button clicked before the answer was there.
  let waiting = null;

  class Problem extends Error {}

  function cached() {
    try {
      const saved = JSON.parse(sessionStorage.getItem(KEY));
      const age = Date.now() - saved.at;
      return age >= 0 && age < MAX_AGE && saved.url.startsWith(FILES) ? saved : null;
    } catch { return null; }
  }

  async function fetchRelease() {
    let answer;
    try {
      answer = await fetch(API, {
        headers: { Accept: "application/vnd.github+json" }, cache: "no-store", signal: AbortSignal.timeout(10000),
      });
    } catch {
      throw new Problem("GitHub could not be reached. Check your internet connection.");
    }
    if (answer.status === 429 || answer.headers.get("x-ratelimit-remaining") === "0" && !answer.ok) {
      const left = Number(answer.headers.get("x-ratelimit-reset")) * 1000 - Date.now();
      const minutes = Math.ceil(left / 60000);
      throw new Problem("GitHub has had too many requests from your network. "
        + (minutes > 0 ? `It answers again in ${minutes} ${minutes === 1 ? "minute" : "minutes"}.` : "Wait a few minutes."));
    }
    if (!answer.ok) throw new Problem("GitHub did not tell us the latest version. This is usually over soon.");

    const data = await answer.json().catch(() => ({}));
    const zip = (data.assets ?? []).find(file => /\.zip$/i.test(file.name) && file.state === "uploaded");
    if (!zip?.browser_download_url?.startsWith(FILES)) {
      throw new Problem("The latest release has no ZIP file at the moment.");
    }
    return {
      at: Date.now(),
      url: zip.browser_download_url,
      name: zip.name,
      version: String(data.tag_name).replace(/^v/, ""),
      size: zip.size,
      sha: /^sha256:[0-9a-f]{64}$/.test(zip.digest) ? zip.digest.slice(7) : "",
    };
  }

  function show(state, text) {
    for (const { link, retry, meta } of spots) {
      link.hidden = state === "failed";
      retry.hidden = state !== "failed";
      meta.textContent = text;
      meta.classList.toggle("failed", state === "failed");
      if (state === "ready") {
        link.href = release.url;
        link.removeAttribute("aria-disabled");
      }
    }
  }

  async function load() {
    if (isLoading) return;
    isLoading = true;
    const hadFocus = spots.find(spot => spot.retry === document.activeElement);
    if (!release) show("loading", "Looking up the latest version…");
    try {
      release = cached() ?? await fetchRelease();
      try { sessionStorage.setItem(KEY, JSON.stringify(release)); } catch { /* works without */ }
      show("ready", `Version ${release.version}, ${(release.size / 1e6).toFixed(1)} MB`);
      const sum = document.getElementById("sum");
      sum.hidden = !release.sha;
      sum.querySelector("code").textContent = release.sha;
      hadFocus?.link.focus();
      waiting?.click();
    } catch (error) {
      // An older link still works, so a failed refresh changes nothing.
      if (!release) {
        const text = error instanceof Problem ? error.message : "Something went wrong while looking up the latest version.";
        show("failed", text);
        say.textContent = text;
        hadFocus?.retry.focus();
      }
    }
    waiting = null;
    isLoading = false;
  }

  for (const { link, retry } of spots) {
    retry.addEventListener("click", load);
    link.addEventListener("click", () => {
      if (!release) { waiting = link; return; }
      // The browser follows the link itself. GitHub sends the file as an attachment, so this page stays.
      const started = document.getElementById("started");
      started.textContent = `${release.name} is downloading. Before you open it:`;
      started.hidden = false;
      steps.open = true;
      const title = document.getElementById("install-title");
      title.focus({ preventScroll: true });
      document.getElementById("install").scrollIntoView();
    });
  }

  for (const link of document.querySelectorAll('a[href="#install"]')) {
    link.addEventListener("click", () => { steps.open = true; });
  }
  if (location.hash === "#install") steps.open = true;

  // A page left open for long asks again when someone comes back to it.
  document.addEventListener("visibilitychange", () => {
    if (!document.hidden && release && !cached()) load();
  });
  load();
}

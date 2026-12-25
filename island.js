// The island, the day it goes through on the way down the page, and the pictures of the add-ons.
// All data is made up.
{
  const island = document.getElementById("island");
  const pill = document.getElementById("pill");
  const panel = document.getElementById("open");
  const isWideScreen = matchMedia("(min-width: 720px)");

  const icon = name => `<svg class="icon" viewBox="0 0 24 24" aria-hidden="true"><use href="#i-${name}"/></svg>`;
  const heading = (title, detail) => `<div class="heading"><b>${title}</b><span>${detail}</span></div>`;
  const ring = (share, size, inner = "", color = "var(--accent)") => {
    const width = size > 40 ? 10 : 14, r = 50 - width / 2 - 3;
    return `<span class="ring" style="width:${size}px;height:${size}px;color:${color}">
      <svg viewBox="0 0 100 100" aria-hidden="true"><circle cx="50" cy="50" r="${r}" stroke-width="${width}" opacity=".25"/>
      <circle cx="50" cy="50" r="${r}" stroke-width="${width}" pathLength="100" stroke-dasharray="${share * 100} 100" transform="rotate(-90 50 50)"/></svg>
      <b style="font-size:${size * 0.22}px">${inner}</b></span>`;
  };
  const meter = (label, value, share, color) => `<div class="meter"><span>${label}<b>${value}</b></span>
    <i><i style="width:${share * 100}%;background:${color}"></i></i></div>`;
  const round = (name, size, strong) =>
    `<span class="round${strong ? " strong" : ""}" style="width:${size}px;height:${size}px">${icon(name)}</span>`;

  // MARK: Sample data

  const green = "#30d158", yellow = "#ffd60a", red = "#ff453a", heat = "#ff9f0a";
  const servers = [
    { name: "media", times: [4, 5, 4, 6, 5, 4, 9, 5, 4, 5, 6, 4, 5, 7, 5, 4, 5, 4, 6, 5] },
    { name: "backup", times: [11, 12, 10, 11, 18, 12, 11, 10, 11, 13, 12, 11, 24, 12, 11, 10, 12, 11, 12, 11] },
    { name: "garage", times: [22, 25, 21, 24, 23, 30, 22, 21, 26, 24, 22, 23, 21, 28, 24, 22, 23, 25, 22, 24] },
  ];
  const sessions = {
    claude: [["website", "Working"], ["parser", "Working"], ["notes", "Idle"], ["firmware", "Working"], ["dotfiles", "Idle"], ["blog", "Idle"]],
    codex: [["tests", "Working"], ["backend", "Idle"]],
  };
  const tracks = [
    { title: "Low Tide", artist: "Sample Artist", length: 214 },
    { title: "Harbour Lights", artist: "Sample Artist", length: 187 },
    { title: "Paper Boats", artist: "Sample Artist", length: 241 },
  ];
  const music = { index: 0, position: 78, isPlaying: true };
  const load = [18, 22, 20, 31, 28, 24, 35, 52, 47, 38, 30, 33, 29, 41, 58, 63, 49, 36, 31, 27, 34, 30, 26, 34];
  const print = { share: 0.64, minutes: 132, layers: 284 };
  let isServerDown = false;

  const time = seconds => `${Math.floor(seconds / 60)}:${String(Math.floor(seconds % 60)).padStart(2, "0")}`;
  const day = (offset, options) => {
    const date = new Date();
    date.setDate(date.getDate() + offset);
    return date.toLocaleDateString("en-GB", options);
  };

  // MARK: Widgets, after the ones in the app. `wide` is the page of an add-on, otherwise a column.

  const server = ({ name, times }, height, isDown) => {
    const values = isDown ? [...times.slice(0, -3), null, null, null] : times;
    const slowest = Math.max(...times);
    return `<div class="server"><span><i style="background:${isDown ? red : green}"></i><b>${name}</b>
      <em style="${isDown ? `color:${red}` : ""}">${isDown ? "Down" : `${times.at(-1)} ms`}</em></span>
      <div class="bars" style="height:${height}px">${values.map(value =>
        `<i style="height:${value ? value / slowest * 85 : 100}%;background:${value ? green : red}"></i>`).join("")}</div></div>`;
  };

  const agent = (id, title, wide) => {
    const rows = sessions[id].slice(0, wide ? 6 : 3).map(([name, state]) => {
      const isWorking = state === "Working";
      const badge = `<span class="badge${isWorking ? " working" : ""}">${icon(isWorking ? "dots" : "moon")}</span>`;
      return `<div class="session">${badge}<span><b>${name}</b>${wide ? `<em>${state}</em>` : ""}</span></div>`;
    }).join("");
    const busy = sessions[id].filter(session => session[1] === "Working").length;
    return wide ? `<div class="grid3">${rows}</div>` : heading(title, `${busy} working`) + rows;
  };

  const sky = (kind, size) => `<svg class="sky" width="${size}" height="${size}" viewBox="0 0 24 24" aria-hidden="true">${
    kind === "rain" ? "" : `<circle cx="${kind === "sun" ? 12 : 9}" cy="${kind === "sun" ? 12 : 9}" r="${kind === "sun" ? 6 : 5}" fill="${yellow}"/>`}${
    kind === "sun" ? "" : `<path d="M8 19h10a4 4 0 0 0 .4-8 6 6 0 0 0-11.3 1.2A3.5 3.5 0 0 0 8 19z" fill="#fff"/>`}${
    kind === "rain" ? `<path d="m9 20.5-1 2.5m5-2.5L12 23m5-2.5L16 23" stroke="#64d2ff" stroke-width="1.6" stroke-linecap="round"/>` : ""}</svg>`;

  const percent = () => `${Math.round(print.share * 100)}%`;
  const left = () => {
    const minutes = Math.round((1 - print.share) * print.minutes);
    if (minutes === 0) return "Print finished";
    return minutes < 60 ? `${minutes}m` : `${Math.floor(minutes / 60)}h ${String(minutes % 60).padStart(2, "0")}m`;
  };

  /// How the app draws community add-ons: something large and a few rows.
  const extra = (title, detail, picture, rows, wide) => {
    const list = `<div class="rows">${rows.map(([label, value]) =>
      `<span>${label}<b style="${value === "failure" ? `color:${red}` : ""}">${value}</b></span>`).join("")}</div>`;
    return wide ? `<div class="row extra"><div class="grow">${heading(title, detail)}<div class="picture">${picture}</div></div>${list}</div>`
      : `${heading(title, detail)}<div class="row extra">${picture}${list}</div>`;
  };

  const widgets = {
    printer: wide => {
      const heats = meter("Nozzle", "220°", 0.73, heat) + meter("Bed", "60°", 0.55, heat);
      return wide
        ? `<div class="row printer">${ring(print.share, 112, percent())}<div class="grow">${heading("Desk hook", left())}${
          meter("Layer", `${Math.round(print.share * print.layers)} / ${print.layers}`, print.share, "var(--accent)")}</div><div class="heats">${heats}</div></div>`
        : `${heading("Desk hook", left())}<div class="row push">${ring(print.share, 78, percent())}<div class="grow heats">${heats}</div></div>`;
    },
    server: (wide, isDown = false) => {
      const list = servers.map((entry, index) => server(entry, wide ? 44 : 16, isDown && index === 0));
      return wide ? `<div class="grid3">${list.join("")}</div>`
        : heading(`${isDown ? 2 : 3} of 3 online`, "1 more in Home Server") + list.slice(0, 2).join("");
    },
    /// The free demo watches two services.
    demoServer: wide => {
      const list = servers.slice(0, 2).map(entry => server(entry, wide ? 44 : 16, false)).join("");
      return wide ? `<div class="grid3" style="grid-template-columns: repeat(2, 1fr)">${list}</div>`
        : heading("2 of 2 online", "Home Server") + list;
    },
    claude: wide => agent("claude", "Claude Code", wide),
    codex: wide => agent("codex", "Codex", wide),
    music: (wide, isLive) => {
      const track = tracks[music.index];
      const names = ["Previous", music.isPlaying ? "Pause" : "Play", "Next"];
      const buttons = ["next", music.isPlaying ? "pause" : "play", "next"].map((name, index) => {
        const size = (index === 1 ? 38 : 30) * (wide ? 1.15 : 1);
        return isLive
          ? `<button class="round${index === 1 ? " strong" : ""}${index ? "" : " flip"}" style="width:${size}px;height:${size}px"
              data-music="${index - 1}" aria-label="${names[index]}">${icon(name)}</button>`
          : round(name, size, index === 1).replace("round", index ? "round" : "round flip");
      }).join("");
      const cover = `<svg class="cover" viewBox="0 0 100 100" aria-hidden="true"><path fill="#3a3d41" d="M0 0h100v100H0z"/>
        <circle cx="${[50, 30, 68][music.index]}" cy="46" r="21" fill="var(--accent)"/>
        <path fill="#1f2124" d="M0 56c18-8 32-8 50 0s32 8 50 0v44H0z"/><path fill="#101113" d="M0 76c18-8 32-8 50 0s32 8 50 0v24H0z"/></svg>`;
      const bar = `<div class="position"><i><i style="width:${music.position / track.length * 100}%"></i></i>
        <span><em>${time(music.position)}</em><em>${time(track.length)}</em></span></div>`;
      const title = heading(track.title, track.artist);
      return wide
        ? `<div class="row music">${cover}<div class="grow stack">${title}<div class="controls">${buttons}</div>${bar}</div></div>`
        : `${title}<div class="row push small-cover">${cover}<div class="controls grow">${buttons}</div></div>${bar}`;
    },
    weather: wide => {
      const now = size => `${heading("Sample Bay", "Partly cloudy")}
        <div class="now" style="font-size:${size}px">${sky("part", size * 1.1)}<b>14°</b></div>`;
      const days = [["Today", "part", 16, 8], [1, "sun", 18, 9], [2, "rain", 13, 7], [3, "part", 15, 6], [4, "sun", 19, 10]];
      return wide
        ? `<div class="row weather"><div class="grow">${now(46)}</div>${days.map(([name, kind, high, low]) =>
          `<div class="day"><span>${name === "Today" ? name : day(name, { weekday: "short" })}</span>${sky(kind, 28)}<b>${high}°</b><span>${low}°</span></div>`).join("")}</div>`
        : `${now(32)}<div class="push highlow"><b>↑ 16°</b><span>↓ 8°</span></div>`;
    },
    calendar: () => heading(day(0, { weekday: "short", day: "numeric", month: "short" }), "2 events coming up")
      + [["Team call", "15:00 – 15:30", "#64a8ff"], ["Pick up filament", "17:15 – 17:45", heat]].map(([title, when, color]) =>
        `<div class="event"><i style="background:${color}"></i><span><b>${title}</b><em>${when}</em></span></div>`).join(""),
    system: () => {
      const points = load.map((value, index) => `${index / (load.length - 1) * 100},${100 - value}`).join(" ");
      return `${heading("Processor", "34 %")}<svg class="curve" viewBox="0 0 100 100" preserveAspectRatio="none">
        <polygon points="0,100 ${points} 100,100"/><polyline points="${points}"/></svg>
        <div class="row">${meter("Memory", "61 %", 0.61, green)}${meter("Disk", "78 %", 0.78, yellow)}</div>`;
    },
    pomodoro: () => `<div class="row center">${ring(0.42, 80, "14:30")}<div class="grow">${heading("Focus", "Running")}
      <div class="rounds"><i class="on"></i><i class="on"></i><i></i><i></i></div>
      <div class="controls start">${round("pause", 28, true)}${round("skip", 28)}${round("reset", 28)}</div></div></div>`,
    timer: () => `${heading("Timer", "Ready")}<div class="presets">${[5, 15, 45].map(minutes =>
      `<span class="round"><b>${minutes}</b><em>min</em></span>`).join("")}</div>`,
    launch: wide => extra("Sample Mission", "Sample Rocket", `<b class="large">27h 40m</b>`,
      [["Sample Mission", "27h 40m"], ["Weather Satellite", "3 days"], ["Crew Flight", "6 days"]], wide),
    actions: wide => extra("website", "Tests #812 success", ring(0.8, 78, "8/10"),
      [["Tests", "success"], ["Build", "success"], ["Lint", "failure"]], wide),
    shelf: () => `<div class="shelf"><div>${["case.3mf", "photo.png", "notes.txt"].map(name =>
      `<span><svg viewBox="0 0 38 38" aria-hidden="true"><path fill="#e8e9ea" d="M8 3h15l8 8v24H8z"/><path fill="#b4b8bb" d="M23 3v8h8z"/>
        <path stroke="#8b9094" stroke-width="2" d="M13 18h13M13 23h13M13 28h8"/></svg>${name}</span>`).join("")}</div>
      <em>3 files</em></div>`,
  };

  function drawTiles() {
    const current = print.share;
    print.share = 0.64;
    for (const tile of document.querySelectorAll("[data-widget]")) {
      const isWide = isWideScreen.matches && "wide" in tile.dataset;
      tile.innerHTML = widgets[tile.dataset.widget](isWide);
    }
    print.share = current;
  }

  // MARK: The closed island

  const faces = {
    idle: () => ({ phase: "idle", label: "idle", html: "" }),
    running: () => ({ phase: "running", label: `print running, ${left()} left`, html: `${icon("printer")}<span>${left()}</span>${ring(print.share, 14)}` }),
    finished: () => ({ phase: "done", label: "print finished", html: `${icon("printer")}<span>Print finished</span>${icon("check")}` }),
    agent: () => ({ phase: "done", label: "website is done", html: `${icon("agent")}<span>website is done</span>${icon("check")}` }),
    down: () => ({ phase: "error", label: "media is down", html: `${icon("server")}<span>media is down</span>${icon("alert")}` }),
  };

  function setFace(name) {
    const { phase, label, html } = faces[name]();
    island.dataset.phase = phase;
    pill.innerHTML = html;
    pill.setAttribute("aria-label", `Open the island: ${label}`);
  }

  // MARK: The open island

  const tabs = [
    ["home", "home", "Home"], ["printer", "printer", "3D Printer"], ["server", "server", "Home Server"],
    ["claude", "agent", "Claude Code"], ["music", "music", "Now Playing"], ["weather", "weather", "Weather"],
  ];
  let page = "home";
  let isOpen = false;
  /// After a click it stays open until a click elsewhere.
  let isPinned = false;
  /// The current scene shows the island open, so moving the pointer away changes nothing.
  let isHeld = false;
  let hoverTimer;

  /// Installed in the store further down the page.
  const extras = [["launch", "rocket", "Next Launch"], ["actions", "hammer", "GitHub Actions"]];
  const installed = new Set();

  panel.innerHTML = `<div class="tabs"></div><div class="page"></div>`;
  const tabBar = panel.querySelector(".tabs");
  function drawTabs() {
    tabBar.innerHTML = [...tabs, ...extras.filter(([id]) => installed.has(id))].map(([id, symbol, title]) =>
      `<button data-page="${id}" aria-label="${title}">${icon(symbol)}<span>${title}</span></button>`).join("");
  }
  drawTabs();
  const content = panel.querySelector(".page");

  function drawPage() {
    const isWide = isWideScreen.matches;
    content.innerHTML = page === "home"
      ? `<div class="columns" ${isWide ? "" : 'tabindex="0" role="group" aria-label="Widgets on Home"'}>${["printer", "server", "music"].map(id =>
        `<div>${widgets[id](false, id === "server" ? isServerDown : true)}</div>`).join("")}</div>`
      : widgets[page](isWide, page === "server" ? isServerDown : true);
  }

  function showPage(id) {
    page = id;
    for (const button of panel.querySelectorAll("[data-page]")) {
      if (button.dataset.page === id) button.setAttribute("aria-current", "page");
      else button.removeAttribute("aria-current");
    }
    // On a phone not every tab fits.
    const current = tabBar.querySelector("[aria-current]");
    tabBar.scrollLeft = current.offsetLeft + current.offsetWidth - tabBar.clientWidth;
    drawPage();
  }

  function open(id = "home") {
    clearTimeout(hoverTimer);
    if (isOpen) return;
    isOpen = true;
    showPage(id);
    island.classList.add("is-open");
    pill.setAttribute("aria-expanded", "true");
    panel.inert = false;
  }

  function close() {
    clearTimeout(hoverTimer);
    if (!isOpen) return;
    const hadFocus = panel.contains(document.activeElement);
    isOpen = isPinned = false;
    island.classList.remove("is-open");
    pill.inert = false;
    panel.inert = true;
    pill.setAttribute("aria-expanded", "false");
    if (hadFocus) pill.focus({ preventScroll: true });
  }

  island.addEventListener("pointerenter", event => {
    if (event.pointerType !== "mouse") return;
    clearTimeout(hoverTimer);
    hoverTimer = setTimeout(() => open(), 120);
  });
  island.addEventListener("pointerleave", event => {
    if (event.pointerType !== "mouse") return;
    clearTimeout(hoverTimer);
    if (!isPinned && !isHeld) hoverTimer = setTimeout(close, 150);
  });
  island.addEventListener("click", event => {
    const wasOpen = isOpen;
    open();
    isPinned = true;
    // Enter and Space report no click count: go on with the keyboard inside.
    if (!wasOpen && event.detail === 0) panel.querySelector("button").focus({ preventScroll: true });
    pill.inert = true;

    const tab = event.target.closest("[data-page]");
    if (tab) showPage(tab.dataset.page);
    const button = event.target.closest("[data-music]");
    if (button) control(Number(button.dataset.music));
  });
  document.addEventListener("pointerdown", event => {
    if (!island.contains(event.target) && (isPinned || !isHeld)) close();
  });
  document.addEventListener("keydown", event => {
    if (event.key === "Escape") close();
    const tab = event.target.closest?.("[data-page]");
    const step = { ArrowRight: 1, ArrowLeft: -1 }[event.key];
    if (tab && step) {
      const all = [...panel.querySelectorAll("[data-page]")];
      const next = all[(all.indexOf(tab) + step + all.length) % all.length];
      next.focus();
      showPage(next.dataset.page);
      event.preventDefault();
    }
  });
  panel.addEventListener("focusout", event => {
    if (event.relatedTarget && !island.contains(event.relatedTarget)) close();
  });

  // MARK: Player

  function control(step) {
    if (step === 0) music.isPlaying = !music.isPlaying;
    else {
      music.index = (music.index + step + tracks.length) % tracks.length;
      music.position = 0;
    }
    drawPage();
    content.querySelector(`[data-music="${step}"]`)?.focus({ preventScroll: true });
  }

  setInterval(() => {
    if (!isOpen || !music.isPlaying) return;
    const track = tracks[music.index];
    music.position = (music.position + 1) % track.length;
    const bar = content.querySelector(".position");
    if (!bar) return;
    bar.querySelector("i i").style.width = `${music.position / track.length * 100}%`;
    bar.querySelector("em").textContent = time(music.position);
  }, 1000);

  // MARK: The day

  const root = document.documentElement;
  const story = document.getElementById("story");
  const stage = document.getElementById("stage");
  const isStill = matchMedia("(prefers-reduced-motion: reduce)");
  const parts = [...story.querySelectorAll(".part")].map(part => ({
    part, words: part.querySelector(".words"), name: part.dataset.scene,
  }));
  /// `opens`: how far into the scene the island opens, from 0 to 1.
  const scenes = {
    start: { face: "finished", page: "home", opens: 0, print: () => 1 },
    print: { face: "running", page: "printer", opens: 0.3, print: progress => 0.06 + progress * 0.9 },
    agent: { face: "agent", page: "claude", opens: 0.35, print: () => 1 },
    server: { face: "down", page: "server", opens: 0.35, print: () => 1 },
    quiet: { face: "idle", page: "home", opens: Infinity, print: () => 1 },
    // Below the story the island sits in the menu bar, as it does on a Mac.
    docked: { face: "running", page: "home", opens: Infinity, print: () => 0.64 },
  };
  let textTop = 0;
  let shown = "";
  /// The finished print stays closed for a moment before the island opens by itself.
  let hasGreeted = isStill.matches;

  function measure() {
    const width = root.clientWidth, height = stage.offsetHeight;
    const scale = Math.min(1.7, (width - 16) / Math.min(680, width - 16), height * 0.42 / 250);
    textTop = Math.round(62 + 250 * scale + 58);
    root.style.setProperty("--open-scale", scale.toFixed(3));
    root.style.setProperty("--closed-scale", Math.min(2.4, (width - 40) / 180).toFixed(3));
    root.style.setProperty("--text-top", `${textTop}px`);
    follow();
  }

  function follow() {
    let current = parts[0], progress = 0;
    for (const entry of parts) {
      const box = entry.words.getBoundingClientRect();
      const offset = box.top - textTop;
      const isNear = offset < innerHeight * 0.12;
      if (isNear) {
        current = entry;
        const area = entry.part.getBoundingClientRect();
        progress = Math.min(1, Math.max(0, (textTop - area.top) / (area.height - box.height)));
      }
      const distance = offset < 0 ? -offset / 80 : offset / 200;
      entry.words.style.opacity = isStill.matches ? 1 : Math.max(0, 1 - distance).toFixed(2);
    }
    const isDocked = story.getBoundingClientRect().bottom < stage.offsetHeight * 0.92;
    play(isDocked ? "docked" : current.name, isStill.matches ? 0.64 : progress);
  }

  function play(name, progress) {
    const scene = scenes[name];
    const share = Math.round(scene.print(progress) * 100) / 100;
    const opens = progress >= scene.opens && hasGreeted;
    const key = name + opens;
    if (key === shown && share === print.share) return;
    const hasNewShare = share !== print.share;
    print.share = share;
    isServerDown = name === "server";
    sessions.claude[0][1] = name === "agent" ? "Idle" : "Working";
    setFace(scene.face);

    if (key !== shown) {
      const isDocked = name === "docked";
      root.classList.toggle("on-stage", !isDocked);
      root.dataset.scene = stage.dataset.scene = isDocked ? "quiet" : name;
      shown = key;
      isHeld = opens;
      if (!opens) close();
      else if (isOpen) showPage(scene.page);
      else open(scene.page);
    } else if (isOpen && hasNewShare && page === "printer") drawPage();
  }

  let isWaiting = false;
  addEventListener("scroll", () => {
    if (isWaiting) return;
    isWaiting = true;
    requestAnimationFrame(() => { isWaiting = false; follow(); });
  }, { passive: true });
  addEventListener("resize", measure);
  isStill.addEventListener("change", follow);
  // The keyboard can reach the download button after its words have faded out. The browser scrolls
  // it into view only after this event, so wait for that.
  story.addEventListener("focusin", () => setTimeout(() => {
    if (story.contains(document.activeElement) && parts[0].words.style.opacity < 1) scrollTo({ top: 0 });
  }));

  // MARK: Store

  for (const button of document.querySelectorAll("[data-install]")) {
    button.addEventListener("click", () => {
      const { install: id, name } = button.dataset;
      const isNew = !installed.has(id);
      if (isNew) installed.add(id); else installed.delete(id);
      button.textContent = isNew ? "Uninstall" : "Install";
      button.classList.toggle("is-installed", isNew);
      button.setAttribute("aria-label", `${button.textContent} ${name}`);
      document.getElementById("say").textContent = `${name} ${isNew ? "is now in the island at the top" : "was uninstalled"}`;
      drawTabs();
      if (!isNew) {
        close();
        showPage("home");
        return;
      }
      if (isOpen) showPage(id); else open(id);
      // Stays open until a click elsewhere, as after a click on the island.
      isPinned = true;
      pill.inert = true;
    });
  }

  // MARK: Rest of the page

  const clock = document.getElementById("clock");
  const tick = () => {
    clock.textContent = new Date().toLocaleString("en-GB", {
      weekday: "short", day: "numeric", month: "short", hour: "2-digit", minute: "2-digit",
    }).replace(",", "").replace(",", "");
  };
  tick();
  setInterval(tick, 5000);

  isWideScreen.addEventListener("change", () => { drawTiles(); drawPage(); });
  drawTiles();
  showPage("home");
  measure();
  // Without this the island would grow into place while the page loads.
  requestAnimationFrame(() => requestAnimationFrame(() => root.classList.add("is-ready")));
  setTimeout(() => { hasGreeted = true; follow(); }, 1400);
}

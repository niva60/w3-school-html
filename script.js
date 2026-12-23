/*
  Selected works → project page transition.
  The incoming page is laid over the current one (position: fixed) and revealed
  with a soft diagonal mask that sweeps from the top-right corner. While the mask
  moves, the title letters rise out of a clip line and the meta / copy blur in.
*/

const PROJECTS = [
  {
    slug: "tidewell",
    title: "Tidewell",
    discipline: "Installation",
    client: "Nordkyst Museum",
    year: "2026",
    kind: "rings",
    colors: ["#0f3b44", "#cfe3df", "#f4efe6"],
    lead: "A listening room built around one recorded tide. Twelve hours of the North Sea, slowed into a single breathing chord that fills the hall as visitors walk in.",
    brief: "The museum wanted a space that made the coastline audible for people who had never stood on it.",
    approach: "We placed forty hydrophones along the harbour wall and let the water write the score. The room answers footsteps with low swells, so every visit sounds slightly different.",
    stats: [["40", "Hydrophones"], ["12h", "Of tide, one chord"], ["86k", "Visitors in year one"]],
  },
  {
    slug: "low-orchard",
    title: "Low Orchard",
    discipline: "Album identity",
    client: "Field Records",
    year: "2025",
    kind: "dots",
    colors: ["#c9822f", "#3a2412", "#f3e3c6"],
    lead: "Cover system, typography and motion for an ambient record made entirely from orchard recordings — wind in branches, ladders, falling fruit.",
    brief: "Field Records needed one visual language that could stretch from a 12-inch sleeve to a nine-second story loop.",
    approach: "Each track became a planting plan: dots sized by loudness, rows set by tempo. The covers are literally the songs, drawn from the stems.",
    stats: [["9", "Tracks, 9 plans"], ["3", "Vinyl pressings"], ["1.2M", "Streams in a month"]],
  },
  {
    slug: "quiet-engine",
    title: "Quiet Engine",
    discipline: "Product sound",
    client: "Vela Mobility",
    year: "2025",
    kind: "bars",
    colors: ["#16171b", "#c8ff5a", "#3a3d45"],
    lead: "The voice of an electric city scooter: start-up, lock, low battery and the pedestrian warning tone that has to be heard without being hated.",
    brief: "Regulation asks for an audible vehicle. Riders and neighbours ask for silence. We had to satisfy both.",
    approach: "We tuned the warning tone to the gaps in typical street noise, so it cuts through at half the volume. Every other sound is built from the same three notes.",
    stats: [["−48%", "Warning volume"], ["3", "Notes, whole system"], ["22", "Cities on launch"]],
  },
  {
    slug: "saltmarsh",
    title: "Saltmarsh",
    discipline: "Exhibition",
    client: "Kunsthal Øst",
    year: "2024",
    kind: "waves",
    colors: ["#ead6c8", "#a4462b", "#f7efe8"],
    lead: "Spatial sound and wayfinding for a show about disappearing wetlands — a route you follow by ear from the first room to the last.",
    brief: "Five rooms, no wall text allowed by the curators, and a story that had to be understood in order.",
    approach: "Each room carries a layer of the marsh soundscape. Walk forward and the layers stack; walk back and they thin out, so the route explains itself.",
    stats: [["5", "Rooms, 5 layers"], ["0", "Wall labels"], ["14 min", "Average stay per room"]],
  },
];

/* ---------- generative artwork (deterministic SVG per project) ---------- */

function rng(seed) {
  let s = seed >>> 0;
  return () => {
    s = (s * 1664525 + 1013904223) >>> 0;
    return s / 4294967296;
  };
}

let artId = 0;
function art(p, variant = 0) {
  const [a, b, c] = p.colors;
  const gid = `g${artId++}`;
  const r = rng(p.slug.length * 997 + variant * 131);
  const W = 400;
  const H = 300;
  let body = "";

  if (p.kind === "rings") {
    const cx = 250 - variant * 60;
    const cy = 230 + variant * 20;
    body += `<rect width="${W}" height="${H}" fill="url(#${gid})"/>`;
    for (let i = 1; i < 26; i++) {
      const rr = i * 14 + r() * 4;
      body += `<ellipse cx="${cx}" cy="${cy}" rx="${rr * 1.6}" ry="${rr * 0.55}" fill="none" stroke="${c}" stroke-opacity="${(0.55 - i * 0.018).toFixed(2)}" stroke-width="${i % 4 === 0 ? 1.4 : 0.6}"/>`;
    }
    body += `<circle cx="${cx}" cy="${cy - 70}" r="${22 + variant * 6}" fill="${c}" opacity=".9"/>`;
  }

  if (p.kind === "dots") {
    body += `<rect width="${W}" height="${H}" fill="url(#${gid})"/>`;
    const step = 22;
    for (let y = step; y < H; y += step) {
      for (let x = step / 2 + ((y / step) % 2) * (step / 2); x < W; x += step) {
        const n = Math.sin(x * 0.03 + variant) * Math.cos(y * 0.04) * 0.5 + 0.5;
        const rad = 1 + n * 8 * r();
        body += `<circle cx="${x}" cy="${y}" r="${rad.toFixed(1)}" fill="${n > 0.6 ? c : b}" opacity="${(0.35 + n * 0.6).toFixed(2)}"/>`;
      }
    }
  }

  if (p.kind === "bars") {
    body += `<rect width="${W}" height="${H}" fill="${a}"/>`;
    const n = 64;
    for (let i = 0; i < n; i++) {
      const x = (i / n) * W + 2;
      const env = Math.sin((i / n) * Math.PI) ** 1.5;
      const h = 8 + env * (120 + r() * 100) * (0.6 + 0.4 * Math.sin(i * 0.5 + variant * 2));
      body += `<rect x="${x.toFixed(1)}" y="${(H / 2 - h / 2).toFixed(1)}" width="3" height="${h.toFixed(1)}" rx="1.5" fill="${i % 9 === 0 ? b : c}"/>`;
    }
    body += `<line x1="0" x2="${W}" y1="${H / 2}" y2="${H / 2}" stroke="${b}" stroke-opacity=".5" stroke-width=".6"/>`;
  }

  if (p.kind === "waves") {
    body += `<rect width="${W}" height="${H}" fill="url(#${gid})"/>`;
    for (let i = 0; i < 34; i++) {
      const y0 = 20 + i * 8.4;
      let d = `M0 ${y0}`;
      for (let x = 0; x <= W; x += 10) {
        const y = y0 + Math.sin(x * 0.018 + i * 0.35 + variant) * (6 + i * 0.5) + Math.sin(x * 0.05 + i) * 2;
        d += ` L${x} ${y.toFixed(1)}`;
      }
      body += `<path d="${d}" fill="none" stroke="${b}" stroke-opacity="${(0.25 + (i % 5 === 0 ? 0.6 : 0.2)).toFixed(2)}" stroke-width="${i % 5 === 0 ? 1.3 : 0.7}"/>`;
    }
  }

  return `<svg viewBox="0 0 ${W} ${H}" preserveAspectRatio="xMidYMid slice" aria-hidden="true">
    <defs><linearGradient id="${gid}" x1="0" y1="0" x2="1" y2="1"><stop offset="0" stop-color="${c}"/><stop offset="1" stop-color="${a}"/></linearGradient></defs>
    ${body}
  </svg>`;
}

/* ---------- text helpers ---------- */

// Big titles: one span per letter, inside a clipped line.
function splitChars(text, offset = 0) {
  let i = offset;
  const chars = [...text]
    .map((ch) => (ch === " " ? " " : `<span class="char" style="--i:${i++}">${ch}</span>`))
    .join("");
  return `<span class="split-line" aria-label="${text}">${chars}</span>`;
}

// Paragraphs: one span per word, blurred in one after another.
function splitWords(text, delay = 0) {
  return text
    .split(" ")
    .map((w, i) => `<span class="word" style="--i:${i};--d:${delay}">${w}</span>`)
    .join(" ");
}

const pad = (n) => String(n).padStart(2, "0");

/* ---------- views ---------- */

function nav(current) {
  return `
  <header class="nav">
    <a class="nav__logo" href="#/" data-link>Halden<sup>®</sup></a>
    <nav class="nav__links">
      <a href="#/" data-link class="${current === "work" ? "is-current" : ""}">Work<sup>01</sup></a>
      <a href="#/">Studio<sup>02</sup></a>
      <a href="#/">Listening<sup>03</sup></a>
      <a href="#/">Contact<sup>04</sup></a>
    </nav>
    <a class="nav__cta" href="#/">Book a session</a>
  </header>`;
}

function footer() {
  return `
  <footer class="foot">
    <div class="foot__big">Make it <span class="serif">heard.</span></div>
    <span class="label">© Halden sound studio 2026</span>
    <span class="label">Copenhagen — Remote</span>
    <span class="label">hello@halden.studio</span>
  </footer>`;
}

function homeView() {
  const cards = PROJECTS.map(
    (p, i) => `
    <a class="card" href="#/work/${p.slug}" data-link data-cursor>
      <div class="card__media">
        <div class="card__parallax"><div class="card__art">${art(p)}</div></div>
        <div class="card__shade"></div>
        <span class="card__tag">${pad(i + 1)} / ${pad(PROJECTS.length)}</span>
      </div>
      <div class="card__info">
        <div class="card__name"><span>${p.title}</span><span>${p.title}</span></div>
        <div class="card__meta"><span>${p.discipline}</span><span>${p.year}</span></div>
      </div>
    </a>`
  ).join("");

  return `
  <main class="view view--dark" data-view="home">
    <div class="view__inner">
      ${nav("work")}
      <section class="hero">
        <span class="label" data-a><b>(Halden®)</b>Sound — Space — Identity</span>
        <h1 class="hero__title">${splitChars("We design how")} ${splitChars("things", 13)} <span class="serif">${splitChars("sound.", 19)}</span></h1>
        <div class="hero__foot">
          <p class="hero__lead">${splitWords("An independent studio for sonic identity, spatial audio and the small noises products make. We work with museums, labels and makers of quiet machines.", 200)}</p>
          <span class="label" data-a style="--d:400">Scroll ↓</span>
        </div>
      </section>

      <section class="works" id="works">
        <div class="works__head">
          <div>
            <span class="label"><b>(02)</b>Selected work</span>
            <h2 class="works__title">Selected <span class="serif">works</span></h2>
          </div>
          <div>
            <p class="works__intro">Four recent projects — rooms, records and machines — each built around one sound worth keeping.</p>
            <div class="works__ctrl">
              <span class="works__count"><span data-current>01</span> / ${pad(PROJECTS.length)}</span>
              <span class="works__bar"><i data-bar></i></span>
              <span class="works__arrows">
                <button type="button" data-prev aria-label="Previous project">←</button>
                <button type="button" data-next aria-label="Next project">→</button>
              </span>
            </div>
          </div>
        </div>
        <div class="track" data-track>${cards}</div>
      </section>

      <section class="services">
        <span class="label"><b>(03)</b>What we do</span>
        <ul class="services__list">
          <li><span>01</span>Sonic identity<span>Brands</span></li>
          <li><span>02</span>Spatial audio<span>Museums</span></li>
          <li><span>03</span>Product sound<span>Hardware</span></li>
          <li><span>04</span>Records &amp; artwork<span>Labels</span></li>
        </ul>
      </section>
      ${footer()}
    </div>
  </main>`;
}

function projectView(p) {
  const idx = PROJECTS.indexOf(p);
  const next = PROJECTS[(idx + 1) % PROJECTS.length];
  const meta = [
    ["Client", p.client],
    ["Discipline", p.discipline],
    ["Year", p.year],
    ["Case", `${pad(idx + 1)} / ${pad(PROJECTS.length)}`],
  ]
    .map(([k, v], i) => `<div data-a style="--d:${350 + i * 90}"><dt class="label">${k}</dt><dd>${v}</dd></div>`)
    .join("");

  return `
  <main class="view view--light" data-view="project">
    <div class="view__inner">
      ${nav("work")}
      <div class="crumbs" data-a style="--d:0">
        <a class="crumbs__back" href="#/" data-link aria-label="Back to work">←</a>
        <span class="label"><a href="#/" data-link>Work</a> &nbsp;/&nbsp; <em>${p.title}</em></span>
      </div>

      <h1 class="p-title">${splitChars(p.title)}</h1>

      <dl class="p-meta">
        ${meta}
        <div data-a style="--d:700"><p>${splitWords(p.lead, 650)}</p></div>
      </dl>

      <div class="p-hero" data-a style="--d:800"><div class="art">${art(p, 1)}</div></div>

      <section class="p-body">
        <div>
          <span class="label"><b>(01)</b>Brief</span>
          <h3>${p.brief}</h3>
        </div>
        <div>
          <span class="label"><b>(02)</b>Approach</span>
          <p style="margin-top:18px">${p.approach}</p>
          <p>Delivered with the ${p.client} team over ${4 + idx * 2} months, from field recording to final install.</p>
        </div>
      </section>

      <div class="p-pair">
        <div class="art">${art(p, 2)}</div>
        <div class="art">${art(p, 3)}</div>
      </div>

      <section class="p-stats">
        ${p.stats.map(([v, l]) => `<div><strong>${v}</strong><span class="label">${l}</span></div>`).join("")}
      </section>

      <a class="next" href="#/work/${next.slug}" data-link data-cursor>
        <div>
          <span class="label"><b>(Next)</b>${next.discipline}</span>
          <span class="next__name">${next.title}</span>
        </div>
        <div class="next__thumb">${art(next)}</div>
      </a>
      ${footer()}
    </div>
  </main>`;
}

/* ---------- router + transition ---------- */

const app = document.getElementById("app");
let currentView = null;
let busy = false;
let homeState = null; // remembers page + carousel scroll so "back" lands on the same card

function parse(hash = location.hash) {
  const m = hash.match(/^#\/work\/([\w-]+)/);
  const p = m && PROJECTS.find((x) => x.slug === m[1]);
  return p ? { name: "project", project: p } : { name: "home" };
}

const routeKey = (route) => (route.name === "project" ? route.project.slug : "home");

function build(route) {
  const tpl = document.createElement("template");
  tpl.innerHTML = (route.name === "project" ? projectView(route.project) : homeView()).trim();
  const view = tpl.content.firstElementChild;
  view.dataset.key = routeKey(route);
  view._ac = new AbortController(); // window listeners of this view die with it
  return view;
}

function mount(route) {
  const view = build(route);
  app.appendChild(view);
  currentView = view;
  document.documentElement.style.background = getComputedStyle(view).backgroundColor;
  bindView(view);
  requestAnimationFrame(() => requestAnimationFrame(() => view.classList.add("is-in")));
}

const easeInOut = (t) => (t < 0.5 ? 4 * t ** 3 : 1 - (-2 * t + 2) ** 3 / 2);
const reduceMotion = matchMedia("(prefers-reduced-motion: reduce)").matches;

function transitionTo(route) {
  if (busy) return;
  busy = true;

  const old = currentView;
  if (old.dataset.view === "home") {
    const track = old.querySelector("[data-track]");
    homeState = { y: scrollY, x: track.scrollLeft };
  }

  const next = build(route);
  const inner = next.querySelector(".view__inner");
  const targetY = route.name === "home" && homeState ? homeState.y : 0;

  // Lay the new page over the old one, already scrolled to where it will land.
  next.classList.add("is-stage");
  inner.style.transform = `translateY(${-targetY}px)`;
  setMask(next, 0);
  app.appendChild(next);
  document.documentElement.style.overflow = "hidden";
  bindView(next);
  if (route.name === "home" && homeState) next.querySelector("[data-track]").scrollLeft = homeState.x;

  next.offsetHeight; // commit the hidden state first, so the enter transitions actually run
  next.classList.add("is-in");

  const duration = reduceMotion ? 250 : 850;
  const start = performance.now();

  const tick = (now) => {
    const t = Math.min((now - start) / duration, 1);
    setMask(next, easeInOut(t));
    if (t < 1) return requestAnimationFrame(tick);

    // Done: drop the old page and let the new one flow normally.
    old._ac.abort();
    old.remove();
    next.classList.remove("is-stage");
    next.style.maskImage = next.style.webkitMaskImage = "";
    inner.style.transform = "";
    document.documentElement.style.overflow = "";
    document.documentElement.style.background = getComputedStyle(next).backgroundColor;
    window.scrollTo(0, targetY);
    currentView = next;
    busy = false;
    // the URL may have changed (back/forward) while we were animating
    if (routeKey(parse()) !== next.dataset.key) transitionTo(parse());
  };
  requestAnimationFrame(tick);
}

// Soft-edged diagonal mask: opaque behind the front, fading over a wide band,
// travelling from the top-right corner to the bottom-left one.
function setMask(el, p) {
  const feather = 38;
  const front = p * (100 + feather); // 0 → first pixel shows, 100+feather → fully opaque
  const g = `linear-gradient(225deg, #000 ${front - feather}%, rgba(0,0,0,.55) ${front - feather / 2}%, transparent ${front}%)`;
  el.style.maskImage = g;
  el.style.webkitMaskImage = g;
}

function go(hash) {
  if (busy || hash === location.hash || (hash === "#/" && !location.hash)) return;
  history.pushState(null, "", hash);
  transitionTo(parse(hash));
}

window.addEventListener("popstate", () => {
  if (!busy && routeKey(parse()) !== currentView.dataset.key) transitionTo(parse());
});

/* ---------- per-view behaviour ---------- */

function bindView(view) {
  view.querySelectorAll("[data-link]").forEach((a) =>
    a.addEventListener("click", (e) => {
      e.preventDefault();
      if (a.dataset.dragged) return;
      go(a.getAttribute("href"));
    })
  );

  view.querySelectorAll("[data-cursor]").forEach((el) => {
    el.addEventListener("pointerenter", () => cursor.classList.add("is-big"));
    el.addEventListener("pointerleave", () => cursor.classList.remove("is-big"));
  });
  cursor.classList.remove("is-big");

  const track = view.querySelector("[data-track]");
  if (track) bindCarousel(view, track);
}

function bindCarousel(view, track) {
  const { signal } = view._ac;
  const cards = [...track.children];
  const current = view.querySelector("[data-current]");
  const bar = view.querySelector("[data-bar]");
  const step = () => cards[0].offsetWidth + 28;

  const update = () => {
    const max = track.scrollWidth - track.clientWidth;
    const progress = max > 0 ? track.scrollLeft / max : 0;
    const index = Math.min(cards.length - 1, Math.round(progress * (cards.length - 1)));
    current.textContent = pad(index + 1);
    bar.style.transform = `scaleX(${(index + 1) / cards.length})`;

    // inner parallax: the art drifts against the card as it moves across the viewport
    const mid = innerWidth / 2;
    cards.forEach((card) => {
      const r = card.getBoundingClientRect();
      const offset = (r.left + r.width / 2 - mid) / innerWidth;
      card.querySelector(".card__parallax").style.transform = `translateX(${(-offset * 8).toFixed(2)}%)`;
    });
  };

  track.addEventListener("scroll", update, { passive: true });
  window.addEventListener("resize", update, { signal });
  view.querySelector("[data-prev]").addEventListener("click", () => track.scrollBy({ left: -step(), behavior: "smooth" }));
  view.querySelector("[data-next]").addEventListener("click", () => track.scrollBy({ left: step(), behavior: "smooth" }));

  // drag to scroll (mouse); touch uses native scrolling
  let downX = 0;
  let startLeft = 0;
  let dragging = false;
  track.addEventListener("pointerdown", (e) => {
    if (e.pointerType !== "mouse") return;
    // cards are links: stop the browser's native link drag, which would
    // swallow the pointerup and leave the track stuck in drag mode
    e.preventDefault();
    downX = e.clientX;
    startLeft = track.scrollLeft;
    dragging = true;
    cards.forEach((c) => delete c.dataset.dragged);
  });
  window.addEventListener("pointermove", (e) => {
    if (!dragging) return;
    const dx = e.clientX - downX;
    if (Math.abs(dx) > 6) {
      track.classList.add("is-dragging");
      cards.forEach((c) => (c.dataset.dragged = "1"));
    }
    track.scrollLeft = startLeft - dx;
  }, { signal });
  const endDrag = () => {
    if (!dragging) return;
    dragging = false;
    track.classList.remove("is-dragging");
    // keep the flag until after the click that follows this pointerup
    setTimeout(() => cards.forEach((c) => delete c.dataset.dragged), 0);
  };
  track.addEventListener("dragstart", (e) => e.preventDefault(), { signal });
  window.addEventListener("pointerup", endDrag, { signal });
  window.addEventListener("pointercancel", endDrag, { signal });

  requestAnimationFrame(update);
}

/* ---------- cursor ---------- */

const cursor = document.querySelector(".cursor");
let cx = innerWidth / 2;
let cy = innerHeight / 2;
let tx = cx;
let ty = cy;
window.addEventListener("pointermove", (e) => {
  tx = e.clientX;
  ty = e.clientY;
  cursor.classList.add("is-visible");
});
document.addEventListener("pointerleave", () => cursor.classList.remove("is-visible"));
(function loop() {
  cx += (tx - cx) * 0.2;
  cy += (ty - cy) * 0.2;
  cursor.style.transform = `translate(${cx}px, ${cy}px)`;
  requestAnimationFrame(loop);
})();

mount(parse());

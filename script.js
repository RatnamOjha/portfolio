const PROFILE = {
  email: "ratnamojha71@gmail.com",
  social: [
    { label: "GitHub", handle: "github.com/RatnamOjha", url: "https://github.com/RatnamOjha" },
    { label: "LinkedIn", handle: "linkedin.com/in/ratnam-ojha", url: "https://linkedin.com/in/ratnam-ojha" },
    { label: "Email", handle: "ratnamojha71@gmail.com", url: "mailto:ratnamojha71@gmail.com" },
  ],
};

const $ = (selector, root = document) => root.querySelector(selector);
const $$ = (selector, root = document) => [...root.querySelectorAll(selector)];
const docEl = document.documentElement;
const reducedMotion = window.matchMedia("(prefers-reduced-motion: reduce)").matches;
const finePointer = window.matchMedia("(pointer: fine)").matches;
const hasMotionLib = typeof window.gsap !== "undefined" && typeof window.ScrollTrigger !== "undefined";
const wait = (ms) => new Promise((resolve) => setTimeout(resolve, ms));
const debounce = (fn, ms) => {
  let timer;
  return (...args) => {
    clearTimeout(timer);
    timer = setTimeout(() => fn(...args), ms);
  };
};

const motion = {};
let lenis = null;

/* ─── Content ────────────────────────────────────────────── */
$$("[data-year]").forEach((element) => { element.textContent = new Date().getFullYear(); });

const emailLink = $("#email-link");
emailLink.href = `mailto:${PROFILE.email}`;
emailLink.setAttribute("aria-label", `Email ${PROFILE.email}`);
$(".signal-email-text").textContent = PROFILE.email;

$("#social-links").innerHTML = PROFILE.social.map(({ label, handle, url }) => `
  <a class="social-link" href="${url}"${url.startsWith("http") ? ' target="_blank" rel="noreferrer"' : ""} aria-label="${label}: ${handle}">
    <strong>${label}</strong><small>${handle}</small><span class="arrow" aria-hidden="true">↗</span>
  </a>
`).join("");

const github = PROFILE.social.find(({ label }) => label === "GitHub");
if (github) $("#lab-link").href = github.url;

/* ─── Soundtrack ─────────────────────────────────────────── */
const soundtrack = $("#soundtrack");
const soundToggle = $("#sound-toggle");

const sound = (() => {
  const disableListeners = [];
  let available = true;
  let resumeOnReturn = false;
  let announceTimer;

  const isPlaying = () => soundToggle.classList.contains("playing");
  const setPlaying = (playing) => {
    soundToggle.classList.toggle("playing", playing);
    soundToggle.setAttribute("aria-pressed", String(playing));
    soundToggle.title = playing ? "Pause music" : "Play music";
  };
  const fade = (volume, duration, onComplete) => {
    if (hasMotionLib) {
      gsap.to(soundtrack, { volume, duration, ease: "sine.inOut", overwrite: true, onComplete });
    } else {
      soundtrack.volume = volume;
      onComplete?.();
    }
  };
  const announce = () => {
    soundToggle.classList.add("is-announcing");
    clearTimeout(announceTimer);
    announceTimer = setTimeout(() => soundToggle.classList.remove("is-announcing"), 3800);
  };
  const disable = () => {
    if (!available) return;
    available = false;
    soundToggle.hidden = true;
    disableListeners.forEach((listener) => listener());
  };
  const play = () => {
    if (!available) return;
    if (soundtrack.paused) soundtrack.volume = 0;
    setPlaying(true);
    soundtrack.play()
      .then(() => {
        fade(0.7, 2.4);
        announce();
      })
      .catch((error) => {
        if (error.name === "NotSupportedError") disable();
        setPlaying(false);
      });
  };
  const pause = () => {
    setPlaying(false);
    fade(0, 0.45, () => soundtrack.pause());
  };

  soundToggle.addEventListener("click", () => (isPlaying() ? pause() : play()));
  soundtrack.addEventListener("error", disable);
  if (soundtrack.error) disable();

  // Stop the music while the tab is in the background, and pick it back up on return.
  document.addEventListener("visibilitychange", () => {
    if (document.hidden && isPlaying()) {
      soundtrack.pause();
      resumeOnReturn = true;
    } else if (!document.hidden && resumeOnReturn) {
      resumeOnReturn = false;
      soundtrack.play().catch(() => setPlaying(false));
    }
  });

  return {
    play,
    get available() { return available; },
    onDisable: (listener) => disableListeners.push(listener),
  };
})();

/* ─── Text splitting ─────────────────────────────────────── */
function splitChars(element) {
  const text = element.textContent.trim();
  element.textContent = "";
  for (const char of text) {
    const span = document.createElement("span");
    span.className = "ch";
    span.dataset.ch = char;
    span.textContent = char;
    element.append(span);
  }
}

function splitWords(element) {
  const appendWords = (parent, text) => {
    text.split(/(\s+)/).forEach((part) => {
      if (!part) return;
      if (/^\s+$/.test(part)) {
        parent.append(" ");
        return;
      }
      const word = document.createElement("span");
      const inner = document.createElement("span");
      word.className = "w";
      inner.textContent = part;
      word.append(inner);
      parent.append(word);
    });
  };
  const nodes = [...element.childNodes];
  element.textContent = "";
  nodes.forEach((node) => {
    if (node.nodeType === Node.TEXT_NODE) {
      appendWords(element, node.textContent);
    } else if (node.nodeName === "BR") {
      element.append(node);
    } else {
      const clone = node.cloneNode(false);
      appendWords(clone, node.textContent);
      element.append(clone);
    }
  });
}

/* ─── Scene building ─────────────────────────────────────── */
function cloneEmblemIntoSignal() {
  const core = $(".cover .emblem-core");
  const placeholder = $(".beam-emblem");
  if (core && placeholder) placeholder.replaceWith(core.cloneNode(true));
}

function buildSkylines() {
  const draw = () => {
    $$(".skyline").forEach((svg) => {
      const width = svg.clientWidth;
      const height = svg.clientHeight;
      if (!width || !height) return;
      const near = svg.classList.contains("skyline--near");
      let seed = near ? 91 : 17;
      const random = () => (seed = (seed * 16807) % 2147483647) / 2147483647;
      let shapes = "";
      let x = -10;
      while (x < width) {
        const w = (near ? 50 : 36) + random() * (near ? 110 : 70);
        const h = height * ((near ? 0.35 : 0.4) + random() * 0.6);
        const top = height - h;
        shapes += `<rect x="${x.toFixed(1)}" y="${top.toFixed(1)}" width="${(w + 0.5).toFixed(1)}" height="${h.toFixed(1)}"/>`;
        if (random() > 0.72) shapes += `<rect x="${(x + w / 2).toFixed(1)}" y="${(top - 16).toFixed(1)}" width="2" height="16"/>`;
        for (let wy = top + 10; wy < height - (near ? 52 : 10); wy += near ? 15 : 12) {
          for (let wx = x + 8; wx < x + w - 10; wx += near ? 13 : 10) {
            if (random() > 0.8) shapes += `<rect class="win" x="${wx.toFixed(1)}" y="${wy.toFixed(1)}" width="${near ? 4 : 3}" height="${near ? 6 : 4}"/>`;
          }
        }
        x += w + (random() > 0.75 ? 4 + random() * 10 : 0);
      }
      svg.setAttribute("viewBox", `0 0 ${width} ${height}`);
      svg.innerHTML = shapes;
    });
  };
  draw();
  window.addEventListener("resize", debounce(draw, 250));
}

/* ─── Smooth scroll + anchors ────────────────────────────── */
function setupSmoothScroll() {
  if (reducedMotion || typeof window.Lenis === "undefined") return;
  lenis = new Lenis({ duration: 1.2, easing: (t) => Math.min(1, 1.001 - 2 ** (-10 * t)) });
  lenis.on("scroll", ScrollTrigger.update);
  gsap.ticker.add((time) => lenis.raf(time * 1000));
  gsap.ticker.lagSmoothing(0);
}

function setupAnchors() {
  document.addEventListener("click", (event) => {
    const link = event.target.closest('a[href^="#"]');
    if (!link || link.classList.contains("skip-link")) return;
    const id = link.getAttribute("href");
    if (id.length < 2) return;
    const target = id === "#top" ? 0 : $(id);
    if (target === null) return;
    event.preventDefault();
    if (lenis) {
      lenis.scrollTo(target, { duration: 1.8 });
    } else if (target === 0) {
      window.scrollTo({ top: 0, behavior: reducedMotion ? "auto" : "smooth" });
    } else {
      target.scrollIntoView({ behavior: reducedMotion ? "auto" : "smooth" });
    }
  });
}

/* ─── Header, tapes, and scroll velocity ─────────────────── */
function setupScrollChrome() {
  const header = $(".site-header");
  const tapeTweens = [];

  if (!reducedMotion) {
    $$(".tape-track").forEach((track, index) => {
      track.append(track.firstElementChild.cloneNode(true));
      const reverse = index % 2 === 1;
      tapeTweens.push(gsap.fromTo(track, { xPercent: reverse ? -50 : 0 }, { xPercent: reverse ? 0 : -50, duration: 34, ease: "none", repeat: -1 }));
    });
  }

  // Fast scrolling briefly speeds up everything that loops, then eases back.
  const speed = { value: 1 };
  const applySpeed = () => {
    tapeTweens.forEach((tween) => tween.timeScale(speed.value));
    motion.ring?.timeScale(speed.value);
    motion.speedlines?.timeScale(speed.value);
  };

  ScrollTrigger.create({
    start: 0,
    end: "max",
    onUpdate(self) {
      const y = self.scroll();
      header.classList.toggle("is-scrolled", y > 40);
      header.classList.toggle("is-hidden", self.direction === 1 && y > window.innerHeight * 0.5);
      if (reducedMotion) return;
      const boost = 1 + Math.min(Math.abs(self.getVelocity()) / 350, 6);
      if (boost > speed.value) {
        speed.value = boost;
        applySpeed();
        gsap.to(speed, { value: 1, duration: 1.4, ease: "power3.out", overwrite: true, onUpdate: applySpeed });
      }
    },
  });
}

function setupPageCounter() {
  const counter = $(".page-counter");
  const number = $(".page-counter-num");
  let current = "01";

  const show = (page, direction) => {
    counter.classList.toggle("is-visible", page !== "01");
    if (page === current) return;
    current = page;
    const offset = direction > 0 ? -100 : 100;
    gsap.killTweensOf(number);
    gsap.timeline()
      .to(number, { yPercent: offset, duration: 0.2, ease: "power2.in" })
      .add(() => { number.textContent = page; })
      .fromTo(number, { yPercent: -offset }, { yPercent: 0, duration: 0.5, ease: "expo.out" });
  };

  $$("[data-page]").forEach((section) => {
    ScrollTrigger.create({
      trigger: section,
      start: "top 55%",
      end: "bottom 55%",
      onToggle: (self) => self.isActive && show(section.dataset.page, self.direction),
    });
  });
}

/* ─── Cover ──────────────────────────────────────────────── */
function setupCover() {
  const cover = $(".cover");
  const emblem = $(".cover .emblem");

  // Speed lines radiate from the emblem, wherever the layout puts it.
  const setFocus = () => {
    cover.style.setProperty("--fx", `${emblem.offsetLeft + emblem.offsetWidth / 2}px`);
    cover.style.setProperty("--fy", `${emblem.offsetTop + emblem.offsetHeight / 2}px`);
  };
  setFocus();
  window.addEventListener("resize", debounce(setFocus, 150));

  if (reducedMotion) return;

  motion.speedlines = gsap.to(".speedlines", { rotation: 360, duration: 220, ease: "none", repeat: -1 });

  gsap.timeline({ scrollTrigger: { trigger: cover, start: "top top", end: "bottom top", scrub: true } })
    .to(".masthead-line--first", { xPercent: -5, ease: "none" }, 0)
    .to(".masthead-line--last", { xPercent: 7, ease: "none" }, 0)
    .to(emblem, { yPercent: 28, rotation: 25, ease: "none" }, 0)
    .to(".starburst", { yPercent: -70, ease: "none" }, 0)
    .to(".caption-box", { yPercent: -25, ease: "none" }, 0)
    .to(".cover-bg", { yPercent: 18, ease: "none" }, 0);

  if (finePointer) motion.measureChars = setupMastheadProximity(cover);
}

// Letters in the name stretch wider as the pointer passes near them.
function setupMastheadProximity(cover) {
  const chars = $$(".masthead .ch");
  const rest = 62;
  const state = chars.map(() => ({ value: rest, drawn: rest }));
  let centers = [];
  let pointer = null;
  let running = false;

  const measure = () => {
    chars.forEach((char) => { char.style.fontStretch = ""; });
    state.forEach((entry) => { entry.value = rest; entry.drawn = rest; });
    centers = chars.map((char) => {
      const rect = char.getBoundingClientRect();
      return { x: rect.left + rect.width / 2, y: rect.top + rect.height / 2 + window.scrollY };
    });
  };

  const tick = () => {
    let moving = false;
    chars.forEach((char, index) => {
      const entry = state[index];
      let target = rest;
      if (pointer && centers[index]) {
        const distance = Math.hypot(pointer.x - centers[index].x, pointer.y - centers[index].y);
        target = rest + 26 * Math.max(0, 1 - distance / 280) ** 1.6;
      }
      entry.value += (target - entry.value) * 0.14;
      if (Math.abs(target - entry.value) > 0.05) moving = true;
      if (Math.abs(entry.value - entry.drawn) > 0.1) {
        entry.drawn = entry.value;
        char.style.fontStretch = `${entry.value.toFixed(1)}%`;
      }
    });
    if (!moving) {
      gsap.ticker.remove(tick);
      running = false;
    }
  };
  const start = () => {
    if (running || !centers.length) return;
    running = true;
    gsap.ticker.add(tick);
  };

  cover.addEventListener("pointermove", (event) => {
    pointer = { x: event.clientX, y: event.clientY + window.scrollY };
    start();
  });
  cover.addEventListener("pointerleave", () => {
    pointer = null;
    start();
  });
  window.addEventListener("resize", debounce(measure, 200));
  return measure;
}

function startIdle() {
  if (reducedMotion) return;
  motion.ring = gsap.to(".cover .emblem-ring", { rotation: "+=360", duration: 38, ease: "none", repeat: -1 });

  // Every few seconds the print "slips" out of register, then snaps back.
  gsap.timeline({ repeat: -1, repeatDelay: 4.5, delay: 1.5 })
    .to(".masthead", { "--mis": "12px", duration: 0.07, ease: "steps(1)" })
    .to(".masthead", { "--mis": "-7px", duration: 0.07, ease: "steps(1)" })
    .to(".masthead", { "--mis": "6px", duration: 0.07, ease: "steps(1)" })
    .to(".masthead", { "--mis": "3px", duration: 0.2, ease: "steps(2)" });

  motion.measureChars?.();
}

function buildIntro() {
  const intro = gsap.timeline({ paused: true, defaults: { ease: "expo.out" }, onComplete: startIdle });
  if (reducedMotion) return intro;

  intro
    .from(".speedlines", { scale: 1.8, autoAlpha: 0, duration: 2.2 }, 0)
    .from(".cover-glow", { scale: 0.3, autoAlpha: 0, duration: 1.8 }, 0)
    .from(".masthead .ch", { yPercent: 120, duration: 1.25, stagger: 0.045 }, 0.1)
    .fromTo(".masthead", { "--mis": "24px" }, { "--mis": "3px", duration: 1.2, ease: "steps(8)" }, 0.35)
    .from(".cover .emblem-ring", { scale: 0.3, rotation: -160, autoAlpha: 0, transformOrigin: "50% 50%", duration: 1.8 }, 0.25)
    .from(".cover .emblem-core", { scale: 0, rotation: 90, transformOrigin: "50% 50%", duration: 1.4, ease: "back.out(1.6)" }, 0.45)
    .fromTo(".cover .emblem-web path", { strokeDashoffset: 1 }, { strokeDashoffset: 0, duration: 1.3, stagger: 0.09, ease: "power2.inOut" }, 0.7)
    .from(".cover .emblem-mono", { scale: 0, transformOrigin: "50% 50%", duration: 0.9, ease: "back.out(3)" }, 1.1)
    .from(".starburst", { scale: 0, rotation: -70, duration: 1.1, ease: "back.out(2.2)" }, 1.15)
    .from(".caption-box", { y: 50, rotation: -9, autoAlpha: 0, duration: 1.1, ease: "back.out(1.5)" }, 1)
    .from(".cover-meta > *", { y: -20, autoAlpha: 0, duration: 1, stagger: 0.08 }, 0.6)
    .from(".cover-foot > *", { y: 30, autoAlpha: 0, duration: 1, stagger: 0.1 }, 1.25)
    .from(".site-header > *", { y: -30, autoAlpha: 0, duration: 1.1, stagger: 0.08 }, 0.9)
    .from(".sound-toggle", { scale: 0, autoAlpha: 0, duration: 0.9, ease: "back.out(2)" }, 1.4)
    .from(".tape", { xPercent: (index) => (index ? -25 : 25), autoAlpha: 0, duration: 1.6 }, 1);

  return intro;
}

/* ─── Scroll reveals ─────────────────────────────────────── */
function setupReveals() {
  if (reducedMotion) return;

  $$("[data-split='words']").forEach((heading) => {
    gsap.from($$(".w > span", heading), {
      yPercent: 120,
      rotation: 3,
      duration: 1.3,
      ease: "expo.out",
      stagger: 0.07,
      scrollTrigger: { trigger: heading, start: "top 88%", once: true },
    });
  });

  const items = $$(".chapter-label, .chapter-note, .powers li, .unmasked-copy, .unmasked .panel-caption, .social-link, .signal-copy, .signal-email, .signal-footer > *");
  gsap.set(items, { y: 36, autoAlpha: 0 });
  ScrollTrigger.batch(items, {
    start: "top 90%",
    once: true,
    onEnter: (batch) => gsap.to(batch, { y: 0, autoAlpha: 1, duration: 1.1, ease: "expo.out", stagger: 0.07, overwrite: true }),
  });
}

function setupPanels() {
  if (reducedMotion) return;

  $$(".panel").forEach((panel, index) => {
    const hidden = index % 2 ? "inset(0% 0% 0% 100%)" : "inset(0% 100% 0% 0%)";
    gsap.fromTo(panel, { clipPath: hidden }, {
      clipPath: "inset(0% 0% 0% 0%)",
      duration: 1.4,
      ease: "expo.inOut",
      scrollTrigger: { trigger: panel, start: "top 85%", once: true },
    });
    const art = $(".panel-art", panel);
    if (art) {
      gsap.fromTo(art, { yPercent: -6 }, { yPercent: 6, ease: "none", scrollTrigger: { trigger: panel, start: "top bottom", end: "bottom top", scrub: true } });
    }
  });

  gsap.from(".bubble", {
    scale: 0.5,
    rotation: -8,
    autoAlpha: 0,
    duration: 1.4,
    ease: "elastic.out(1, .55)",
    scrollTrigger: { trigger: ".panel--quote", start: "top 70%", once: true },
  });
}

function setupMissions() {
  if (reducedMotion) return;

  $$(".mission").forEach((row) => {
    const parts = [...row.children].filter((child) => !child.classList.contains("mission-log"));
    parts.push(...$$(".mission-log li", row));
    gsap.timeline({ scrollTrigger: { trigger: row, start: "top 88%", once: true } })
      .fromTo(row, { "--rule": 0 }, { "--rule": 1, duration: 1.4, ease: "expo.inOut" }, 0)
      .from(parts, { y: 40, autoAlpha: 0, duration: 1.1, ease: "expo.out", stagger: 0.06 }, 0.15);
  });
}

// Project stats count up from zero the first time their card comes into view.
function formatStat(element, value) {
  const { decimals = 0, prefix = "", suffix = "", format } = element.dataset;
  const number = format === "thousands" ? Math.round(value).toLocaleString("en-US") : value.toFixed(+decimals);
  element.textContent = `${prefix}${number}${suffix}`;
}

function countUp(card) {
  $$("[data-count]", card).forEach((element) => {
    const state = { value: 0 };
    gsap.to(state, { value: +element.dataset.count, duration: 1.8, ease: "power3.out", onUpdate: () => formatStat(element, state.value) });
  });
}

function setupArsenal() {
  const section = $(".arsenal");
  const inner = $(".arsenal-inner");
  const bar = $(".arsenal-progress span");
  const gadgets = $$(".gadget");

  if (!reducedMotion) {
    gsap.from(gadgets, { y: 80, autoAlpha: 0, duration: 1.2, ease: "expo.out", stagger: 0.1, scrollTrigger: { trigger: section, start: "top 70%", once: true } });
    $$("[data-count]").forEach((element) => formatStat(element, 0));
  }

  gsap.matchMedia().add("(max-width: 899px) and (prefers-reduced-motion: no-preference)", () => {
    gadgets.forEach((card) => ScrollTrigger.create({ trigger: card, start: "top 80%", once: true, onEnter: () => countUp(card) }));
  });

  gsap.matchMedia().add("(min-width: 900px) and (prefers-reduced-motion: no-preference)", () => {
    section.classList.add("is-pinned");
    gadgets.forEach((gadget) => {
      if (!gadget.classList.contains("gadget--more")) gadget.dataset.cursor = "Scroll";
    });

    const distance = () => Math.max(0, inner.scrollWidth - window.innerWidth);
    const skew = gsap.quickTo(gadgets, "skewX", { duration: 0.6, ease: "power3.out" });
    const track = gsap.to(inner, {
      x: () => -distance(),
      ease: "none",
      scrollTrigger: {
        trigger: section,
        start: "top top",
        end: () => `+=${distance()}`,
        pin: true,
        scrub: 1,
        invalidateOnRefresh: true,
        anticipatePin: 1,
        onUpdate(self) {
          bar.style.transform = `scaleX(${self.progress})`;
          skew(gsap.utils.clamp(-5, 5, self.getVelocity() / -450));
        },
        onScrubComplete: () => skew(0),
      },
    });

    // Cards already on screen count as the section arrives; the rest count as they slide in.
    const counted = new Set();
    const count = (card) => {
      if (counted.has(card)) return;
      counted.add(card);
      countUp(card);
    };
    ScrollTrigger.create({
      trigger: section,
      start: "top 60%",
      once: true,
      onEnter: () => gadgets.forEach((card) => card.getBoundingClientRect().left < window.innerWidth * 0.9 && count(card)),
    });
    gadgets.forEach((card) => {
      ScrollTrigger.create({ trigger: card, containerAnimation: track, start: "left 85%", once: true, onEnter: () => count(card) });
    });

    $$(".gadget-layer").forEach((layer) => {
      gsap.fromTo(layer, { xPercent: -7 }, {
        xPercent: 7,
        ease: "none",
        scrollTrigger: { trigger: layer.closest(".gadget"), containerAnimation: track, start: "left right", end: "right left", scrub: true },
      });
    });

    return () => {
      section.classList.remove("is-pinned");
      gadgets.forEach((gadget) => { delete gadget.dataset.cursor; });
    };
  });

  if (!finePointer || reducedMotion) return;
  gsap.set(gadgets, { transformPerspective: 1200 });
  gadgets.forEach((card) => {
    const rotateX = gsap.quickTo(card, "rotationX", { duration: 0.7, ease: "power3.out" });
    const rotateY = gsap.quickTo(card, "rotationY", { duration: 0.7, ease: "power3.out" });
    card.addEventListener("pointermove", (event) => {
      const rect = card.getBoundingClientRect();
      rotateY(((event.clientX - rect.left) / rect.width - 0.5) * 10);
      rotateX(((event.clientY - rect.top) / rect.height - 0.5) * -10);
    });
    card.addEventListener("pointerleave", () => {
      rotateX(0);
      rotateY(0);
    });
  });
}

function setupUnmasked() {
  if (reducedMotion) return;
  gsap.from(".mask-art", { scale: 0.4, rotation: -25, autoAlpha: 0, duration: 1.5, ease: "elastic.out(1, .6)", scrollTrigger: { trigger: ".unmasked", start: "top 70%", once: true } });
  gsap.to(".mask-art", { yPercent: -35, ease: "none", scrollTrigger: { trigger: ".unmasked", start: "top bottom", end: "bottom top", scrub: true } });
}

/* ─── The signal ─────────────────────────────────────────── */
function scramble(element, text) {
  const glyphs = "ABCDEFGHJKLMNPQRSTUVWXYZ0123456789#%&*+=?";
  let frame = 0;
  cancelAnimationFrame(element.scrambleFrame);
  const step = () => {
    const revealed = Math.floor(frame / 1.6);
    element.textContent = [...text].map((char, index) => (
      index < revealed || /[@.\s]/.test(char) ? char : glyphs[Math.floor(Math.random() * glyphs.length)]
    )).join("");
    frame += 1;
    if (revealed < text.length) element.scrambleFrame = requestAnimationFrame(step);
  };
  step();
}

function setupSignal() {
  const emailText = $(".signal-email-text");
  emailLink.addEventListener("pointerenter", () => scramble(emailText, PROFILE.email));

  if (reducedMotion) return;

  gsap.set([".beam", ".beam-spot"], { opacity: 0 });
  gsap.set(".beam-rig", { rotation: -9 });
  gsap.set(".beam-spot", { rotation: 9 });

  gsap.timeline({ scrollTrigger: { trigger: ".signal", start: "top 55%", once: true } })
    .to(".beam", { keyframes: { opacity: [0, 0.9, 0.15, 1, 0.35, 1] }, duration: 1 })
    .fromTo(".beam-spot", { opacity: 0, scale: 0.5 }, { opacity: 1, scale: 1, duration: 1.4, ease: "expo.out" }, 0.55)
    .add(() => {
      gsap.to(".beam-rig", { rotation: 9, duration: 6, ease: "sine.inOut", yoyo: true, repeat: -1 });
      gsap.to(".beam-spot", { rotation: -9, duration: 6, ease: "sine.inOut", yoyo: true, repeat: -1 });
    }, 0.8);

  gsap.fromTo(".skyline--far", { yPercent: 18 }, { yPercent: 0, ease: "none", scrollTrigger: { trigger: ".signal", start: "top bottom", end: "bottom bottom", scrub: true } });
  gsap.fromTo(".skyline--near", { yPercent: 30 }, { yPercent: 0, ease: "none", scrollTrigger: { trigger: ".signal", start: "top bottom", end: "bottom bottom", scrub: true } });

  // City windows flicker on and off while the section is on screen.
  let flicker;
  ScrollTrigger.create({
    trigger: ".signal",
    start: "top bottom",
    end: "bottom top",
    onToggle(self) {
      clearInterval(flicker);
      if (!self.isActive) return;
      flicker = setInterval(() => {
        const windows = $$(".skyline--near .win");
        const pick = windows[Math.floor(Math.random() * windows.length)];
        if (pick) gsap.to(pick, { opacity: Math.random() > 0.5 ? 1 : 0.12, duration: 0.12 });
      }, 380);
    },
  });
}

/* ─── Pointer niceties ───────────────────────────────────── */
function setupCursor() {
  if (!finePointer || reducedMotion) return;
  docEl.classList.add("has-cursor");
  const cursor = $(".cursor");
  const dot = $(".cursor-dot");
  const ring = $(".cursor-ring");
  const label = $(".cursor-label");
  const dotX = gsap.quickTo(dot, "x", { duration: 0.12, ease: "power3.out" });
  const dotY = gsap.quickTo(dot, "y", { duration: 0.12, ease: "power3.out" });
  const ringX = gsap.quickTo(ring, "x", { duration: 0.5, ease: "power3.out" });
  const ringY = gsap.quickTo(ring, "y", { duration: 0.5, ease: "power3.out" });

  cursor.classList.add("is-hidden");
  window.addEventListener("pointermove", (event) => {
    dotX(event.clientX);
    dotY(event.clientY);
    ringX(event.clientX);
    ringY(event.clientY);
    cursor.classList.remove("is-hidden");
  }, { passive: true });
  docEl.addEventListener("mouseleave", () => cursor.classList.add("is-hidden"));
  document.addEventListener("pointerover", (event) => {
    const interactive = event.target.closest("a, button");
    const labelled = event.target.closest("[data-cursor]");
    const showLabel = Boolean(labelled) && !interactive;
    cursor.classList.toggle("is-link", Boolean(interactive));
    cursor.classList.toggle("is-label", showLabel);
    label.textContent = showLabel ? labelled.dataset.cursor : "";
  });
  window.addEventListener("pointerdown", () => gsap.to(ring, { scale: 0.8, duration: 0.2 }));
  window.addEventListener("pointerup", () => gsap.to(ring, { scale: 1, duration: 0.6, ease: "elastic.out(1, .4)" }));
}

function setupMagnetic() {
  if (!finePointer || reducedMotion) return;
  $$(".btn-comic, .header-status, .signal-email, .gate-button").forEach((element) => {
    const moveX = gsap.quickTo(element, "x", { duration: 0.8, ease: "elastic.out(1, .5)" });
    const moveY = gsap.quickTo(element, "y", { duration: 0.8, ease: "elastic.out(1, .5)" });
    element.addEventListener("pointermove", (event) => {
      const rect = element.getBoundingClientRect();
      moveX((event.clientX - rect.left - rect.width / 2) * 0.22);
      moveY((event.clientY - rect.top - rect.height / 2) * 0.3);
    });
    element.addEventListener("pointerleave", () => {
      moveX(0);
      moveY(0);
    });
  });
}

/* ─── Intro gate ─────────────────────────────────────────── */
// Entering doubles as the click browsers require before audio can play.
function runGate(intro) {
  const gate = $("#gate");
  if (!gate) {
    intro.play();
    return;
  }

  if ("scrollRestoration" in history) history.scrollRestoration = "manual";
  window.scrollTo(0, 0);
  docEl.classList.add("is-gated");
  lenis?.stop();

  const loader = $(".gate-loader", gate);
  const actions = $(".gate-actions", gate);
  const count = $(".gate-count", gate);
  const bar = $(".gate-bar span", gate);
  const soundButton = $('[data-enter="sound"]', gate);
  const silentButton = $('[data-enter="silent"]', gate);
  const progress = { value: 0 };
  const render = () => {
    count.textContent = String(Math.round(progress.value)).padStart(3, "0");
    bar.style.transform = `scaleX(${progress.value / 100})`;
  };
  const withoutSound = () => {
    soundButton.hidden = true;
    silentButton.textContent = "Enter";
    silentButton.classList.add("gate-button--primary");
    $(".gate-note", gate).hidden = true;
  };
  if (!sound.available) withoutSound();
  sound.onDisable(withoutSound);

  if (!reducedMotion) {
    gsap.from(".gate-issue span", { y: 20, autoAlpha: 0, duration: 1, ease: "expo.out", stagger: 0.08 });
    gsap.from(".gate-title span", { yPercent: 60, autoAlpha: 0, duration: 1.3, ease: "expo.out", stagger: 0.1, delay: 0.1 });
    gsap.from(".gate-note", { autoAlpha: 0, duration: 1, delay: 0.5 });
  }
  gsap.to(progress, { value: 88, duration: 1.8, ease: "power2.out", onUpdate: render });

  const audioReady = new Promise((resolve) => {
    if (soundtrack.readyState >= 3 || soundtrack.error) {
      resolve();
      return;
    }
    soundtrack.addEventListener("canplaythrough", resolve, { once: true });
    soundtrack.addEventListener("error", resolve, { once: true });
  });
  const fontsReady = document.fonts ? document.fonts.ready : Promise.resolve();
  const loaded = Promise.race([Promise.all([fontsReady, audioReady]), wait(4500)]);

  const showActions = () => {
    gsap.to(loader, {
      autoAlpha: 0,
      duration: 0.3,
      onComplete: () => {
        loader.hidden = true;
        actions.hidden = false;
        gsap.from(actions.children, { y: 18, autoAlpha: 0, duration: 0.8, ease: "expo.out", stagger: 0.08 });
        $("button:not([hidden])", actions).focus({ preventScroll: true });
      },
    });
  };
  Promise.all([loaded, wait(1400)]).then(() => {
    gsap.to(progress, { value: 100, duration: 0.5, ease: "power2.inOut", overwrite: true, onUpdate: render, onComplete: showActions });
  });

  let entered = false;
  const enter = (withSound) => {
    if (entered) return;
    entered = true;
    if (withSound) sound.play();
    ScrollTrigger.refresh();

    const exit = gsap.timeline({
      onComplete: () => {
        gate.remove();
        docEl.classList.remove("is-gated");
        lenis?.start();
        ScrollTrigger.refresh();
      },
    });
    if (reducedMotion) {
      exit.to(gate, { autoAlpha: 0, duration: 0.5 }).add(() => intro.play(), 0);
      return;
    }
    exit
      .to(".gate-inner", { y: -30, autoAlpha: 0, duration: 0.55, ease: "power3.in" })
      .to(".gate-shutters span", { yPercent: (index) => (index % 2 ? 100 : -100), duration: 1.15, ease: "expo.inOut", stagger: 0.07 }, "-=.1")
      .add(() => intro.play(), "-=.8");
  };

  actions.addEventListener("click", (event) => {
    const button = event.target.closest("[data-enter]");
    if (button) enter(button.dataset.enter === "sound");
  });
  gate.addEventListener("keydown", (event) => {
    if (event.key === "Escape" && !actions.hidden) enter(false);
  });
}

/* ─── Boot ───────────────────────────────────────────────── */
if (hasMotionLib) {
  gsap.registerPlugin(ScrollTrigger);
  $$("[data-split='chars']").forEach(splitChars);
  $$("[data-split='words']").forEach(splitWords);
  cloneEmblemIntoSignal();
  buildSkylines();
  setupSmoothScroll();
  setupAnchors();
  setupCover();
  const intro = buildIntro();
  setupScrollChrome();
  setupPageCounter();
  setupReveals();
  setupPanels();
  setupMissions();
  setupArsenal();
  setupUnmasked();
  setupSignal();
  setupCursor();
  setupMagnetic();
  runGate(intro);
} else {
  // Without the animation library the page stays fully readable; music starts from the toggle.
  $("#gate")?.remove();
  cloneEmblemIntoSignal();
  buildSkylines();
}

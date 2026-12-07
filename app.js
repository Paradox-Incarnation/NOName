/* ============================================================
   LINK-OPENER™ — one countdown. one destination. no controls.
   the target lives here, not on the page.
   ============================================================ */
(() => {
  "use strict";

  const TARGET = "https://chat.whatsapp.com/IoUqXHPmrrc9OV5MKvelFe?s=cl&p=a&iam=2";   // ← the destination
  const AUTO_START_DELAY = 700;                // ms after load before the timer arms itself

  const $ = (id) => document.getElementById(id);
  const body = document.body;
  const word = $("word");
  const counterEyebrow = $("counterEyebrow");
  const digitsWrap = $("digitsWrap");
  const reel0 = $("reel0");
  const reel1 = $("reel1");
  const progressBar = $("progressBar");
  const flash = $("flash");
  const live = $("live");

  const WORDS   = { idle: "OPEN", running: "HOLD", zero: "GO" };
  const EYEBROW = { idle: "STANDBY //", running: "DISPATCH IN //", zero: "DISPATCHING //" };

  /* ---------- odometer ---------- */
  for (const reel of [reel0, reel1]) {
    for (let i = 0; i <= 9; i++) {
      const cell = document.createElement("span");
      cell.className = "cell";
      cell.textContent = i;
      reel.appendChild(cell);
    }
  }
  function setReel(reel, digit, instant) {
    if (instant) {
      reel.classList.add("snap");
      reel.style.transform = `translateY(-${digit}em)`;
      void reel.offsetHeight; // flush
      reel.classList.remove("snap");
    } else {
      reel.style.transform = `translateY(-${digit}em)`;
    }
  }
  function renderDigits(n, instant = false) {
    const s = String(Math.max(0, Math.min(99, n))).padStart(2, "0");
    setReel(reel0, +s[0], instant);
    setReel(reel1, +s[1], instant);
  }
  function pulse(big) {
    digitsWrap.classList.remove("pulse", "pulse-big");
    void digitsWrap.offsetWidth;
    digitsWrap.classList.add(big ? "pulse-big" : "pulse");
  }

  /* ---------- state machine ---------- */
  const total = 5; // fixed — one countdown, five seconds
  let running = false;
  let endAt = 0;
  let lastSec = -1;
  let timer = null;

  function setState(next) {
    body.className = "state-" + next;
    word.textContent = WORDS[next];
    word.classList.remove("w-in");
    void word.offsetWidth;
    word.classList.add("w-in");
    counterEyebrow.textContent = EYEBROW[next];
  }

  /* ---------- countdown ---------- */
  function tick() {
    const remain = Math.max(0, endAt - Date.now());
    progressBar.style.transform = `scaleY(${remain / (total * 1000)})`;
    const secs = Math.ceil(remain / 1000);
    if (secs !== lastSec) {
      lastSec = secs;
      renderDigits(secs);
      // escalation — the closer to zero, the wilder it gets
      body.classList.remove("tense1", "tense2", "tense3");
      if (secs === 3) body.classList.add("tense1");
      if (secs === 2) body.classList.add("tense2");
      if (secs <= 1) body.classList.add("tense3");
      pulse(secs <= 2);
      live.textContent = secs > 0 ? `${secs} seconds remaining` : "Opening link";
    }
    if (remain <= 0) finish();
  }

  function start() {
    if (running) return;
    running = true;
    lastSec = -1;
    endAt = Date.now() + total * 1000;
    setState("running");
    timer = setInterval(tick, 80);
    tick();
  }

  function finish() {
    clearInterval(timer);
    timer = null;
    running = false;
    renderDigits(0);
    setState("zero");
    live.textContent = "Opening link";
    flash.classList.add("go");

    // let the orange wipe land, then dispatch — this tab goes straight there
    setTimeout(() => {
      try { location.assign(TARGET); } catch { /* nothing can jam this tab */ }
      // safety net: if the first attempt somehow stalls, force it
      setTimeout(() => { try { location.replace(TARGET); } catch { /* noop */ } }, 2200);
    }, 720);
  }

  /* ---------- custom cursor (the page has no buttons — it still watches you) ---------- */
  if (matchMedia("(hover: hover) and (pointer: fine)").matches) {
    body.classList.add("has-cursor");
    const cursor = $("cursor");
    let tx = 0, ty = 0, cx = 0, cy = 0, shown = false;

    document.addEventListener("mousemove", (e) => {
      tx = e.clientX; ty = e.clientY;
      if (!shown) { shown = true; cx = tx; cy = ty; cursor.classList.add("is-visible"); }
    });
    document.addEventListener("mouseleave", () => cursor.classList.remove("is-visible"));
    document.addEventListener("mouseenter", () => { if (shown) cursor.classList.add("is-visible"); });
    document.addEventListener("mousedown", () => cursor.classList.add("is-down"));
    document.addEventListener("mouseup", () => cursor.classList.remove("is-down"));

    (function follow() {
      cx += (tx - cx) * 0.24;
      cy += (ty - cy) * 0.24;
      cursor.style.transform = `translate3d(${cx}px, ${cy}px, 0)`;
      requestAnimationFrame(follow);
    })();
  }

  /* ---------- boot: the page arms itself, no questions asked ---------- */
  renderDigits(total, true);
  setState("idle");
  setTimeout(start, AUTO_START_DELAY);
})();

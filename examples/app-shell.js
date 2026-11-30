"use strict";
// App-shell example behaviour. Everything that renders user/model text uses textContent – never innerHTML.
const $ = (s, r = document) => r.querySelector(s);
const el = (tag, cls, text) => { const e = document.createElement(tag); if (cls) e.className = cls; if (text != null) e.textContent = text; return e; };

// ---- tabs (segmented control) ----
for (const b of document.querySelectorAll(".tabs button")) {
  b.addEventListener("click", () => {
    for (const o of document.querySelectorAll(".tabs button")) { o.classList.toggle("active", o === b); o.setAttribute("aria-selected", o === b); }
    for (const v of document.querySelectorAll("main.view")) v.hidden = v.id !== "view-" + b.dataset.view;
    if (b.dataset.view === "chat") fitComposer();
  });
}

// ---- toasts: 3.5 s, errors 9 s ----
function toast(msg, isErr) {
  const t = el("div", "toast" + (isErr ? " err" : ""), msg);
  $("#toasts").append(t);
  setTimeout(() => t.remove(), isErr ? 9000 : 3500);
}
$("#btn-toast").addEventListener("click", () => toast("Saved. This toast hides after 3.5 s."));

// ---- dialog ----
$("#btn-dialog").addEventListener("click", () => $("#dlg").showModal());
$("#dlg-close").addEventListener("click", () => $("#dlg").close());

// ---- gallery: one finished card, one running (bar only grows), one uploading (local preview first) ----
function card({ title, time, state }) {
  const c = el("article", "card");
  const chk = el("input", "chk"); chk.type = "checkbox"; chk.setAttribute("aria-label", "Select " + title);
  chk.addEventListener("change", () => c.classList.toggle("sel", chk.checked));
  const pv = el("div", "preview");
  const meta = el("div", "meta-row");
  meta.append(el("span", "title", title), el("span", "meta", time));
  const star = el("button", "star", "☆"); star.setAttribute("aria-label", "Star");
  star.addEventListener("click", () => { star.classList.toggle("on"); star.textContent = star.classList.contains("on") ? "★" : "☆"; });
  meta.append(star);
  c.append(chk, pv, meta);
  if (state === "done") pv.append(el("div", "swatch"));
  if (state === "running") {
    const live = el("div", "live"); const stage = el("div", "stage", "Rendering"); const info = el("div", null, "step 3/20 · node 5/9 · ~40 s left");
    live.append(stage, info); pv.append(live);
    const bar = el("div", "bar"); const fill = el("i"); bar.append(fill); pv.append(bar);
    let p = 12, step = 3;
    const tick = setInterval(() => {
      p = Math.min(100, p + Math.random() * 6);           // progress only ever grows
      fill.style.width = p + "%";                         // CSSOM style is allowed under a strict CSP; style="" attributes are not
      step = Math.min(20, step + 1); info.textContent = `step ${step}/20 · node ${Math.ceil(step / 2.3)}/9 · ~${Math.max(0, 40 - step * 2)} s left`;
      if (p >= 100) { clearInterval(tick); pv.replaceChildren(el("div", "swatch")); }
    }, 900);
    fill.style.width = p + "%";
  }
  if (state === "uploading") {
    pv.classList.add("uploading");
    const sw = el("div", "swatch"); const lbl = el("div", "up-label", "0 %"); const bar = el("div", "up-bar"); const fill = el("i"); bar.append(fill);
    pv.append(sw, lbl, bar);
    let p = 0;
    const tick = setInterval(() => {
      p = Math.min(100, p + 9); fill.style.width = p + "%"; lbl.textContent = p < 100 ? p + " %" : "processing…";
      if (p >= 100) { clearInterval(tick); setTimeout(() => { pv.classList.remove("uploading"); pv.replaceChildren(el("div", "swatch")); }, 1500); }
    }, 300);
  }
  return c;
}
$("#gallery").append(
  card({ title: "Nightly export", time: "11:02", state: "done" }),
  card({ title: "Thumbnail batch", time: "11:04", state: "running" }),
  card({ title: "upload.png", time: "now", state: "uploading" }),
  card({ title: "Weekly report", time: "Mon", state: "done" }));
$("#btn-run").addEventListener("click", () => {
  $("#gallery").prepend(card({ title: $("#f-name").value || "Untitled job", time: "now", state: "running" }));
  toast("Queued – 1 job ahead of you.");
});

// ---- composer: grows to 240 px, measured only while visible; Enter sends, Shift+Enter new line; ↑ turns into ■ ----
const ta = $("#composer"), send = $("#send"), log = $("#chat-log");
function fitComposer() {
  if (!ta.offsetParent) return;                   // hidden: measuring now would give 0 and a stray scrollbar later
  ta.style.height = "auto";
  const h = ta.scrollHeight;
  ta.style.height = Math.min(h, 240) + "px";
  ta.style.overflowY = h > 240 ? "auto" : "hidden";
}
ta.addEventListener("input", fitComposer);
ta.addEventListener("keydown", (e) => { if (e.key === "Enter" && !e.shiftKey && !e.isComposing) { e.preventDefault(); send.click(); } });

// auto-scroll: follow new text only while at the very bottom (≤ 4 px); any scroll up stops following at once
let follow = true, quiet = false, lastTop = 0;
log.addEventListener("scroll", () => {
  const fromBottom = log.scrollHeight - log.scrollTop - log.clientHeight;
  if (fromBottom <= 4) follow = true;
  else if (!quiet && log.scrollTop < lastTop) follow = false;
  lastTop = log.scrollTop;
}, { passive: true });
log.addEventListener("wheel", (e) => { if (e.deltaY < 0) follow = false; }, { passive: true });
const stick = () => { if (follow) { quiet = true; log.scrollTop = log.scrollHeight; requestAnimationFrame(() => { quiet = false; }); } };

let streaming = null;
send.addEventListener("click", () => {
  if (streaming) { streaming.stop(); return; }    // the same button stops the answer
  const text = ta.value.trim();
  if (!text) return;
  const u = el("div", "msg user"); u.append(el("div", "bubble", text)); log.append(u);
  ta.value = ""; fitComposer(); follow = true; stick();
  streaming = fakeAnswer();
});

function fakeAnswer() {
  const m = el("div", "msg bot");
  const think = el("details", "thinking active"); const sum = el("summary"); const lbl = el("span", null, "Thinking … 0 s");
  sum.append(lbl); const tt = el("div", "think-text"); think.append(sum, tt);
  const body = el("div", "md"); const p = el("p"); body.append(p);
  m.append(think, body); log.append(m); stick();
  send.classList.add("stop"); send.setAttribute("aria-label", "Stop");
  const t0 = Date.now(); let secs = -1, i = 0;
  const words = "Here is a short answer that streams in word by word, so you can try scrolling up while it is written – the view stops following immediately and only resumes when you return to the very bottom.".split(" ");
  const thoughts = ["Reading the question. ", "Keeping it short. ", "Done thinking. "];
  const timer = setInterval(() => {
    const s = Math.round((Date.now() - t0) / 1000);
    if (s !== secs && !p.textContent) { secs = s; const label = `Thinking … ${s} s`; if (lbl.textContent !== label) lbl.textContent = label; } // ≤ 1 change per second
    if (i < thoughts.length * 4 && i % 4 === 0) tt.append(thoughts[i / 4]);   // append – never rewrite – streaming text
    if (i >= thoughts.length * 4) {
      think.classList.remove("active"); lbl.textContent = `Thought for ${secs} s`;
      const w = words[i - thoughts.length * 4];
      if (w == null) return stop();
      p.append((p.textContent ? " " : "") + w);
      $("#tokens").textContent = 182 + i + " tokens"; $("#tokens").classList.add("muted");
    }
    i++; stick();
  }, 120);
  function stop() {
    clearInterval(timer); streaming = null;
    send.classList.remove("stop"); send.setAttribute("aria-label", "Send");
    think.classList.remove("active"); $("#tokens").classList.remove("muted");
  }
  return { stop };
}

// ---- drop zone: whole area accepts files; a file dropped anywhere else never navigates away ----
const main = $("#chat-main");
let depth = 0;
main.addEventListener("dragenter", (e) => { if (e.dataTransfer && [...e.dataTransfer.types].includes("Files")) { depth++; main.classList.add("drag"); } });
main.addEventListener("dragleave", () => { if (--depth <= 0) { depth = 0; main.classList.remove("drag"); } });
main.addEventListener("dragover", (e) => e.preventDefault());
main.addEventListener("drop", (e) => { e.preventDefault(); depth = 0; main.classList.remove("drag"); toast(`${e.dataTransfer.files.length} file(s) attached (example).`); });
window.addEventListener("dragover", (e) => e.preventDefault());
window.addEventListener("drop", (e) => e.preventDefault());

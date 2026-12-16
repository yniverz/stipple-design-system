"use strict";
// Example-only screen switching. In a real product these are separate server-rendered pages.
const show = (id) => {
  for (const s of document.querySelectorAll(".auth > section")) s.hidden = s.id !== id;
  const first = document.querySelector(`#${id} input`);
  if (first) first.focus();
};
document.addEventListener("click", (e) => {
  const a = e.target instanceof Element && e.target.closest("[data-go]");
  if (!a) return;
  e.preventDefault();               // example only: real links navigate (the ripple never blocks them)
  show(a.dataset.go);
});

// ---- Send once (DESIGN.md §11) ------------------------------------------------------------
// Reference for server-rendered forms: the first submit on the page wins, later ones (double
// click, Enter again, another form's button) are dropped. The controls go disabled only after
// the submit event, so the browser still builds the form data with the submitter's value.
// No answer within 15 s, or a page restored from the back/forward cache: usable again.
// Returns release() for pages that show an answer without navigating (like this example).
function sendOnce(root = document) {
  let sent = false, timer = 0;
  const controls = () => root.querySelectorAll("form button, form input[type=submit]");
  const release = () => {
    sent = false; clearTimeout(timer);
    for (const b of controls()) { b.disabled = false; b.removeAttribute("aria-busy"); }
  };
  root.addEventListener("submit", (e) => {
    if (sent) { e.preventDefault(); e.stopImmediatePropagation(); return; }
    sent = true;
    const used = e.submitter || e.target.querySelector("[type=submit]");
    setTimeout(() => { for (const b of controls()) { b.disabled = true; if (b === used) b.setAttribute("aria-busy", "true"); } }, 0);
    timer = setTimeout(release, 15000);
  }, true);
  addEventListener("pageshow", (e) => { if (e.persisted) release(); });
  return release;
}
const release = sendOnce();

// Example only: pretend to send (0.9 s), then show the next step or the error state.
const fake = (then) => setTimeout(() => { release(); then(); }, 900);
document.getElementById("pw-form").addEventListener("submit", (e) => {
  e.preventDefault();
  fake(() => show("totp"));
});
document.getElementById("totp-form").addEventListener("submit", (e) => {
  e.preventDefault();
  fake(() => { document.getElementById("totp-err").hidden = false; document.getElementById("code").select(); });
});

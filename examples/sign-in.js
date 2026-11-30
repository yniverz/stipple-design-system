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
document.getElementById("pw-form").addEventListener("submit", (e) => {
  e.preventDefault();               // example only: demonstrate the error state instead of sending
  document.getElementById("err").hidden = false;
});

// Cards of mixed heights with background gaps between them, long enough to scroll on a phone.
const cards = document.getElementById("cards");
for (let i = 1; i <= 14; i++) {
  const c = document.createElement("section");
  c.className = "card" + (i % 3 === 0 ? " short" : "");
  const h = document.createElement("h2"); h.textContent = "Card " + i;
  const p = document.createElement("p"); p.className = "muted";
  p.textContent = "Drag on the gaps around this card: the page should scroll. Hold first, then drag: the dots should be stroked.";
  c.append(h, p); cards.append(c);
}

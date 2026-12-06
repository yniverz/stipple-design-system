// a long page of cards, each with a button that opens the same modal dialog
const cards = document.getElementById("cards"), dlg = document.getElementById("dlg");
for (let i = 1; i <= 30; i++) {
  const card = document.createElement("div"); card.className = "surface";
  const p = document.createElement("p"); p.textContent = "Card " + i;
  const b = document.createElement("button"); b.textContent = "Open dialog"; b.addEventListener("click", () => dlg.showModal());
  card.append(p, b); cards.append(card);
}
document.getElementById("dlg-close").addEventListener("click", () => dlg.close());

(function () {
  const app = document.querySelector(".app");
  if (!app) return;

  const lama = document.getElementById("appFooter");
  if (lama) lama.remove();

  const footer = document.createElement("footer");
  footer.id = "appFooter";
  footer.className = "app-footer";
  footer.innerHTML = `
    <div>&copy; 2026 <strong>Mau Makan Apa?</strong> &bull; Dibuat oleh YY</div>
    <div>Data &amp; foto: TheMealDB &amp; Wikidata / Wikimedia Commons &bull; Harga bersifat estimasi</div>
  `;
  app.appendChild(footer);
})();

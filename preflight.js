(function () {
  const daftarCek = [
    { id: "menu", label: "Database 4 kelas makanan" },
    { id: "slider", label: "Slider harga Rp0-Rp10 jt (step 5 rb)" },
    { id: "daerah", label: "Filter suku & daerah Indonesia" },
    { id: "storage", label: "Penyimpanan lokal (localStorage)" },
    { id: "suggest", label: "Panel Usulkan Menu Baru" },
    { id: "mealdb", label: "Koneksi foto TheMealDB API" },
    { id: "wikidata", label: "Koneksi auto-update Wikidata" }
  ];

  const overlay = document.createElement("div");
  overlay.id = "preflightOverlay";
  overlay.className = "preflight-overlay";
  overlay.innerHTML = `
    <section class="preflight-card">
      <span class="badge">Pengecekan Awal</span>
      <h2>Menyiapkan Mau Makan Apa?</h2>
      <p id="pfSummary" class="preflight-sub">Memeriksa semua fitur sebelum masuk...</p>
      <ul class="preflight-list">
        ${daftarCek.map((c) => `
          <li class="preflight-item">
            <span>${c.label}</span>
            <span id="pf-${c.id}" class="pf-status pf-wait">Cek...</span>
          </li>
        `).join("")}
      </ul>
      <div class="preflight-actions">
        <button id="pfEnterBtn" type="button" class="btn-primary">Lewati &amp; Masuk Sekarang</button>
      </div>
    </section>
  `;
  document.body.appendChild(overlay);

  const summaryEl = document.getElementById("pfSummary");
  const enterBtn = document.getElementById("pfEnterBtn");
  let sudahMasuk = false;

  function masukHalamanUtama() {
    if (sudahMasuk) return;
    sudahMasuk = true;
    overlay.hidden = true;
  }

  function setStatus(id, teks, tipe) {
    const el = document.getElementById("pf-" + id);
    if (!el) return;
    el.textContent = teks;
    el.className = "pf-status " + tipe;
  }

  async function cekUrlCepat(url, headers) {
    const controller = new AbortController();
    const timer = setTimeout(() => controller.abort(), 3500);
    try {
      const res = await fetch(url, { headers, signal: controller.signal });
      return res.ok;
    } catch (e) {
      return false;
    } finally {
      clearTimeout(timer);
    }
  }

  async function jalankanSemuaCek() {
    let peringatan = 0;

    const kelasWajib = ["sarapan", "maksi", "maklam", "dessert"];
    const menuOk = typeof menuData === "object" &&
      kelasWajib.every((k) => Array.isArray(menuData[k]) && menuData[k].length > 0);
    setStatus("menu", menuOk ? "Siap" : "Perlu cek", menuOk ? "pf-ok" : "pf-warn");
    if (!menuOk) peringatan += 1;

    const minEl = document.getElementById("minBudgetSlider");
    const maxEl = document.getElementById("maxBudgetSlider");
    const sliderOk = Boolean(minEl && maxEl && minEl.step === "5000" && maxEl.max === "10000000");
    setStatus("slider", sliderOk ? "Siap" : "Perlu cek", sliderOk ? "pf-ok" : "pf-warn");
    if (!sliderOk) peringatan += 1;

    const regionEl = document.getElementById("regionSelect");
    const daerahOk = Boolean(regionEl && regionEl.options.length >= 2);
    setStatus("daerah", daerahOk ? "Siap" : "Perlu cek", daerahOk ? "pf-ok" : "pf-warn");
    if (!daerahOk) peringatan += 1;

    let storageOk = false;
    try {
      const kunciUji = "__cek_fitur__";
      localStorage.setItem(kunciUji, "1");
      storageOk = localStorage.getItem(kunciUji) === "1";
      localStorage.removeItem(kunciUji);
    } catch (e) {
      storageOk = false;
    }
    setStatus("storage", storageOk ? "Siap" : "Terbatas", storageOk ? "pf-ok" : "pf-warn");
    if (!storageOk) peringatan += 1;

    const suggestOk = Boolean(document.getElementById("suggestBox"));
    setStatus("suggest", suggestOk ? "Siap" : "Perlu cek", suggestOk ? "pf-ok" : "pf-warn");
    if (!suggestOk) peringatan += 1;

    const mealUrl = "https://www.themealdb.com/api/json/v1/1/random.php";
    const wikiUrl = "https://query.wikidata.org/sparql?format=json&query=" + encodeURIComponent("SELECT ?x WHERE { BIND(1 AS ?x) } LIMIT 1");

    const [mealOk, wikiOk] = await Promise.all([
      cekUrlCepat(mealUrl),
      cekUrlCepat(wikiUrl, { Accept: "application/sparql-results+json" })
    ]);

    setStatus("mealdb", mealOk ? "Online" : "Offline", mealOk ? "pf-ok" : "pf-warn");
    setStatus("wikidata", wikiOk ? "Online" : "Offline", wikiOk ? "pf-ok" : "pf-warn");
    if (!mealOk) peringatan += 1;
    if (!wikiOk) peringatan += 1;

    summaryEl.textContent = peringatan === 0
      ? "Semua fitur siap! Membuka halaman utama..."
      : `Selesai (${peringatan} terbatas/offline). Membuka halaman utama...`;

    setTimeout(masukHalamanUtama, 900);
  }

  enterBtn.addEventListener("click", masukHalamanUtama);

  if (document.readyState === "loading") {
    document.addEventListener("DOMContentLoaded", jalankanSemuaCek);
  } else {
    jalankanSemuaCek();
  }
})();




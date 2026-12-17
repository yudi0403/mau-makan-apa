(function () {
  const KEY_RECENT = "mma_recent_global_v3";
  const MAX_RECENT = 30;

  function loadRecent() {
    try {
      const raw = localStorage.getItem(KEY_RECENT);
      const arr = raw ? JSON.parse(raw) : [];
      return Array.isArray(arr) ? arr : [];
    } catch (e) {
      return [];
    }
  }

  function saveRecent(arr) {
    try {
      localStorage.setItem(KEY_RECENT, JSON.stringify(arr.slice(-MAX_RECENT)));
    } catch (e) {
      // Abaikan jika penyimpanan browser penuh
    }
  }

  function pilihAcak(daftar) {
    if (!Array.isArray(daftar) || daftar.length === 0) return null;
    if (daftar.length === 1) return daftar[0];
    let idx = Math.floor(Math.random() * daftar.length);
    if (window.crypto && window.crypto.getRandomValues) {
      const buf = new Uint32Array(1);
      window.crypto.getRandomValues(buf);
      idx = buf[0] % daftar.length;
    }
    return daftar[idx];
  }

  const spinBtnEl = document.getElementById("spinBtn");
  if (!spinBtnEl) return;

  spinBtnEl.addEventListener("click", (e) => {
    e.stopImmediatePropagation();

    const daerah = regionSelect.value;
    const minHarga = parseInt(minBudgetSlider.value, 10);
    const maxHarga = parseInt(maxBudgetSlider.value, 10);
    const daftarKelas = Array.isArray(menuData[kelasAktif]) ? menuData[kelasAktif] : [];

    const kandidat = daftarKelas.filter((m) => {
      const cocokDaerah = daerah === "semua" || m.daerah === daerah;
      return cocokDaerah && m.harga >= minHarga && m.harga <= maxHarga;
    });

    if (kandidat.length === 0) {
      questionEl.textContent = "Belum ada menu di filter ini.";
      foodNameEl.textContent = "Ubah daerah atau lebarkan slider";
      priceInfoEl.textContent = "";
      waBtn.disabled = true;
      return;
    }

    const sedangTampil = (pilihanTerakhir && pilihanTerakhir.nama ? pilihanTerakhir.nama : "").toLowerCase();
    const tanpaSedangTampil = kandidat.length > 1
      ? kandidat.filter((m) => m.nama.toLowerCase() !== sedangTampil)
      : kandidat;

    const recent = loadRecent();
    const belumBaru = tanpaSedangTampil.filter((m) => !recent.includes(m.nama.toLowerCase()));
    const kolam = belumBaru.length > 0 ? belumBaru : tanpaSedangTampil;

    const terpilih = pilihAcak(kolam);
    if (!terpilih) return;

    const kunci = terpilih.nama.toLowerCase();
    const nextRecent = recent.filter((n) => n !== kunci);
    nextRecent.push(kunci);
    saveRecent(nextRecent);

    pilihanTerakhir = terpilih;
    questionEl.textContent = terpilih.tanya || "Pilihan acak buat kamu, mau coba?";
    foodNameEl.textContent = terpilih.nama;
    perbaruiRingkasanHarga();
    waBtn.disabled = false;

    const namaSaatIni = terpilih.nama;
    foodImg.hidden = true;
    photoPlaceholder.textContent = "";
    photoPlaceholder.hidden = true;

    Promise.resolve(cariGambarInternet(terpilih)).then((url) => {
      if (pilihanTerakhir && pilihanTerakhir.nama === namaSaatIni) {
        tampilkanFoto(url, terpilih.nama);
      }
    });
  }, true);
})();

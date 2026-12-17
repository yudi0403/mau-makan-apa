(function () {
  const tombolLama = document.getElementById("spinBtn");
  if (!tombolLama) return;

  const tombolBaru = tombolLama.cloneNode(true);
  tombolLama.parentNode.replaceChild(tombolBaru, tombolLama);

  const KUNCI_SUDAH = "mma_sudah_keluar_v1";

  function bacaSudah() {
    try {
      const data = JSON.parse(localStorage.getItem(KUNCI_SUDAH) || "[]");
      return Array.isArray(data) ? data : [];
    } catch (e) {
      return [];
    }
  }

  function simpanSudah(daftar) {
    try {
      localStorage.setItem(KUNCI_SUDAH, JSON.stringify(daftar));
    } catch (e) {
      // Abaikan jika penyimpanan browser penuh
    }
  }

  function unikBerdasarkanNama(items) {
    const peta = new Map();
    for (const item of items) {
      if (!item || !item.nama) continue;
      const kunci = item.nama.trim().toLowerCase();
      if (!peta.has(kunci)) peta.set(kunci, item);
    }
    return Array.from(peta.values());
  }

  tombolBaru.addEventListener("click", () => {
    const kelas = typeof kelasAktif === "string" ? kelasAktif : "sarapan";
    const mentah = (typeof menuData === "object" && Array.isArray(menuData[kelas]))
      ? menuData[kelas]
      : [];
    const daerah = regionSelect ? regionSelect.value : "semua";
    const minHarga = minBudgetSlider ? (parseInt(minBudgetSlider.value, 10) || 0) : 0;
    const maxHarga = maxBudgetSlider ? (parseInt(maxBudgetSlider.value, 10) || 10000000) : 10000000;

    const kandidat = unikBerdasarkanNama(
      mentah.filter((m) => {
        const cocokDaerah = daerah === "semua" || m.daerah === daerah;
        const harga = Number(m.harga) || 0;
        return cocokDaerah && harga >= minHarga && harga <= maxHarga;
      })
    );

    if (kandidat.length === 0) {
      foodNameEl.textContent = "Lebarkan slider atau ubah daerah";
      questionEl.textContent = "Belum ada menu di filter ini.";
      priceInfoEl.textContent = "";
      waBtn.disabled = true;
      return;
    }

    const sedangTampil = (foodNameEl.textContent || "").trim().toLowerCase();
    let sudah = bacaSudah();
    let belum = kandidat.filter((m) => !sudah.includes(m.nama.trim().toLowerCase()));

    if (belum.length === 0) {
      const kunciKandidat = new Set(kandidat.map((m) => m.nama.trim().toLowerCase()));
      sudah = sudah.filter((n) => !kunciKandidat.has(n));
      belum = kandidat.filter((m) => m.nama.trim().toLowerCase() !== sedangTampil);
      if (belum.length === 0) belum = kandidat;
    }

    const idx = Math.floor(Math.random() * belum.length);
    const terpilih = belum[idx];
    const kunciTerpilih = terpilih.nama.trim().toLowerCase();

    if (!sudah.includes(kunciTerpilih)) sudah.push(kunciTerpilih);
    simpanSudah(sudah);

    const sisaSetelahIni = Math.max(0, belum.length - 1);
    pilihanTerakhir = terpilih;
    foodNameEl.textContent = terpilih.nama;
    questionEl.textContent =
      (terpilih.tanya || "Pilihan acak buat kamu, mau coba?") +
      ` (Sisa ${sisaSetelahIni} dari ${kandidat.length} menu)`;
    perbaruiRingkasanHarga();
    waBtn.disabled = false;

    const namaSaatIni = terpilih.nama;
    foodImg.hidden = true;
    photoPlaceholder.textContent = "";
    photoPlaceholder.hidden = true;

    if (typeof cariGambarInternet === "function") {
      Promise.resolve(cariGambarInternet(terpilih)).then((url) => {
        if (pilihanTerakhir && pilihanTerakhir.nama === namaSaatIni) {
          tampilkanFoto(url, terpilih.nama);
        }
      });
    }
  });
})();

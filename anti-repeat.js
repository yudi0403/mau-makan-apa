(function () {
  const spinBtnEl = document.getElementById("spinBtn");
  if (!spinBtnEl) return;

  const tombolBaru = spinBtnEl.cloneNode(true);
  spinBtnEl.parentNode.replaceChild(tombolBaru, spinBtnEl);

  const antreanPerGrup = {};

  function kocokArray(items) {
    const arr = items.slice();
    for (let i = arr.length - 1; i > 0; i -= 1) {
      const j = Math.floor(Math.random() * (i + 1));
      const tmp = arr[i];
      arr[i] = arr[j];
      arr[j] = tmp;
    }
    return arr;
  }

  function ambilKandidat() {
    const kelas = typeof kelasAktif === "string" ? kelasAktif : "sarapan";
    const daftarKelas = (typeof menuData === "object" && Array.isArray(menuData[kelas]))
      ? menuData[kelas]
      : [];
    const daerah = regionSelect ? regionSelect.value : "semua";
    const minHarga = minBudgetSlider ? (parseInt(minBudgetSlider.value, 10) || 0) : 0;
    const maxHarga = maxBudgetSlider ? (parseInt(maxBudgetSlider.value, 10) || 10000000) : 10000000;

    const ketat = daftarKelas.filter((m) => {
      const cocokDaerah = daerah === "semua" || m.daerah === daerah;
      const harga = Number(m.harga) || 0;
      return cocokDaerah && harga >= minHarga && harga <= maxHarga;
    });

    if (ketat.length >= 2) {
      return { list: ketat, kunci: kelas + "|" + daerah + "|" + minHarga + "|" + maxHarga, diperluas: false };
    }

    const sesuaiHarga = daftarKelas.filter((m) => {
      const harga = Number(m.harga) || 0;
      return harga >= minHarga && harga <= maxHarga;
    });

    if (sesuaiHarga.length >= 2 && daerah !== "semua") {
      return { list: sesuaiHarga, kunci: kelas + "|semua|" + minHarga + "|" + maxHarga, diperluas: true };
    }

    return { list: ketat.length > 0 ? ketat : daftarKelas, kunci: kelas + "|fallback", diperluas: daftarKelas.length > ketat.length };
  }

  tombolBaru.addEventListener("click", () => {
    try {
      const hasil = ambilKandidat();
      const kandidat = hasil.list;

      if (!kandidat || kandidat.length === 0) {
        questionEl.textContent = "Belum ada menu di filter ini.";
        foodNameEl.textContent = "Lebarkan slider harga";
        priceInfoEl.textContent = "";
        waBtn.disabled = true;
        return;
      }

      const sedangTampil = (pilihanTerakhir && pilihanTerakhir.nama)
        ? pilihanTerakhir.nama.toLowerCase()
        : (foodNameEl.textContent || "").trim().toLowerCase();

      if (!Array.isArray(antreanPerGrup[hasil.kunci]) || antreanPerGrup[hasil.kunci].length === 0) {
        let dekBaru = kocokArray(kandidat);
        if (dekBaru.length > 1 && dekBaru[0].nama.toLowerCase() === sedangTampil) {
          const pertama = dekBaru.shift();
          dekBaru.push(pertama);
        }
        antreanPerGrup[hasil.kunci] = dekBaru;
      }

      let terpilih = antreanPerGrup[hasil.kunci].shift();
      if (kandidat.length > 1 && terpilih.nama.toLowerCase() === sedangTampil) {
        if (antreanPerGrup[hasil.kunci].length === 0) {
          antreanPerGrup[hasil.kunci] = kocokArray(
            kandidat.filter((m) => m.nama.toLowerCase() !== sedangTampil)
          );
        }
        terpilih = antreanPerGrup[hasil.kunci].shift();
      }

      pilihanTerakhir = terpilih;
      foodNameEl.textContent = terpilih.nama;
      questionEl.textContent = hasil.diperluas
        ? "Pilihan daerah ini terbatas, diperluas ke Nusantara: " + (terpilih.tanya || "mau coba?")
        : (terpilih.tanya || "Pilihan acak buat kamu, mau coba?");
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
    } catch (err) {
      questionEl.textContent = "Kendala acak: " + err.message;
    }
  });
})();

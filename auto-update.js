const KUNCI_BLOKIR = "fotoDiblokir";

function ambilDaftarBlokir() {
  try {
    const raw = localStorage.getItem(KUNCI_BLOKIR);
    return raw ? JSON.parse(raw) : [];
  } catch (e) {
    return [];
  }
}

function simpanBlokirFoto(url) {
  if (!url) return;
  const daftar = ambilDaftarBlokir();
  if (!daftar.includes(url)) {
    daftar.push(url);
    try {
      localStorage.setItem(KUNCI_BLOKIR, JSON.stringify(daftar));
    } catch (e) {
      // Abaikan jika penyimpanan browser penuh atau dibatasi
    }
  }
}

function fotoDiblokir(url) {
  return Boolean(url) && ambilDaftarBlokir().includes(url);
}

function urlGambarValid(url) {
  if (!url || !/^https?:\/\//i.test(url)) return false;
  if (fotoDiblokir(url)) return false;
  const bawah = url.toLowerCase();
  if (/\.svg(\?|$)/.test(bawah)) return false;
  if (/(logo|flag|map|icon|diagram|seal|emblem|locator)/.test(bawah)) return false;
  return true;
}

const photoWrap = document.querySelector(".photo-wrap");
let reportBtn = document.getElementById("reportPhotoBtn");
if (!reportBtn && photoWrap) {
  reportBtn = document.createElement("button");
  reportBtn.id = "reportPhotoBtn";
  reportBtn.type = "button";
  reportBtn.className = "report-btn";
  reportBtn.textContent = "Foto kurang cocok?";
  reportBtn.hidden = true;
  photoWrap.appendChild(reportBtn);
}

function perbaruiTombolLapor() {
  if (!reportBtn) return;
  const url = foodImg.currentSrc || foodImg.getAttribute("src") || "";
  reportBtn.hidden = foodImg.hidden || !url || fotoDiblokir(url);
}

if (reportBtn) {
  reportBtn.addEventListener("click", () => {
    const url = foodImg.currentSrc || foodImg.getAttribute("src") || "";
    simpanBlokirFoto(url);
    foodImg.hidden = true;
    foodImg.removeAttribute("src");
    reportBtn.hidden = true;
    photoPlaceholder.hidden = false;
    photoPlaceholder.textContent = "Foto disembunyikan & diingat. Ketuk Acak Pilihan untuk foto lain.";
  });
}

foodImg.addEventListener("load", () => {
  const url = foodImg.currentSrc || foodImg.getAttribute("src") || "";
  if (fotoDiblokir(url)) {
    foodImg.hidden = true;
    photoPlaceholder.hidden = false;
    photoPlaceholder.textContent = "Foto ini sebelumnya ditandai kurang cocok.";
    perbaruiTombolLapor();
    return;
  }
  if (foodImg.naturalWidth > 0 && foodImg.naturalWidth < 120) {
    foodImg.hidden = true;
    photoPlaceholder.hidden = false;
    photoPlaceholder.textContent = "Resolusi foto terlalu kecil, coba acak ulang.";
  }
  perbaruiTombolLapor();
});

foodImg.addEventListener("error", () => {
  foodImg.hidden = true;
  photoPlaceholder.hidden = false;
  photoPlaceholder.textContent = "Foto gagal dimuat dari sumbernya.";
  perbaruiTombolLapor();
});

function tebakKelasDanHarga(nama) {
  const b = nama.toLowerCase();
  if (/(es |kue|pisang|kolak|dawet|klepon|martabak manis|pudding|cake|tart)/.test(b)) {
    return { kelas: "dessert", harga: 20000, kategoriApi: "Dessert" };
  }
  if (/(bubur|lontong|ketupat|nasi kuning|roti|tinutuan|songkolo)/.test(b)) {
    return { kelas: "sarapan", harga: 20000, kategoriApi: "Breakfast" };
  }
  if (/(konro|iga|steak|kepiting|lobster|udang|seafood)/.test(b)) {
    return { kelas: "maklam", harga: 75000, kategoriApi: "Seafood" };
  }
  if (/(sate|bakmi|mie|nasi goreng|martabak)/.test(b)) {
    return { kelas: "maklam", harga: 30000, kategoriApi: "Chicken" };
  }
  if (/(coto|rawon|rendang|pallubasa|soto|sop|ayam|ikan)/.test(b)) {
    return { kelas: "maksi", harga: 35000, kategoriApi: "Beef" };
  }
  return { kelas: "maksi", harga: 30000, kategoriApi: "Beef" };
}

async function tarikMenuWikidataOtomatis() {
  const sparql = `
    SELECT DISTINCT ?itemLabel ?gambar WHERE {
      ?item wdt:P495 wd:Q252;
            wdt:P18 ?gambar.
      ?item wdt:P31/wdt:P279* wd:Q746549.
      SERVICE wikibase:label { bd:serviceParam wikibase:language "id,en". }
    }
    LIMIT 40
  `;
  const endpoint = "https://query.wikidata.org/sparql?format=json&query=";
  const url = endpoint + encodeURIComponent(sparql);

  try {
    const res = await fetch(url, {
      headers: { Accept: "application/sparql-results+json" }
    });
    if (!res.ok) return;
    const data = await res.json();
    let tambahan = 0;

    for (const row of data.results.bindings) {
      const nama = row.itemLabel && row.itemLabel.value;
      const fotoRaw = row.gambar && row.gambar.value;
      const foto = fotoRaw ? fotoRaw.replace(/^http:\/\//, "https://") : "";
      if (!nama || /^Q\d+$/.test(nama) || !urlGambarValid(foto)) continue;

      const info = tebakKelasDanHarga(nama);
      const sudahAda = menuData[info.kelas].some(
        (m) => m.nama.toLowerCase() === nama.toLowerCase()
      );
      if (sudahAda) continue;

      menuData[info.kelas].push({
        nama,
        daerah: "Nusantara (Auto)",
        tanya: "Temuan otomatis dari internet, mau coba?",
        harga: info.harga,
        cariFoto: nama,
        kategoriApi: info.kategoriApi,
        foto
      });
      tambahan += 1;
    }

    if (tambahan > 0 && questionEl && !pilihanTerakhir) {
      questionEl.textContent = `${tambahan} menu terverifikasi ditarik dari Wikidata!`;
    }
  } catch (e) {
    // Tetap pakai menuData lokal jika koneksi bermasalah
  }
}

tarikMenuWikidataOtomatis();


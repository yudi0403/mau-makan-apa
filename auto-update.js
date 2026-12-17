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
      // Abaikan jika penyimpanan browser penuh
    }
  }
}

function fotoDiblokir(url) {
  return Boolean(url) && ambilDaftarBlokir().includes(url);
}

function rapikanUrlWikimedia(url) {
  if (!url) return "";
  const bersih = url.replace(/^http:\/\//i, "https://");
  if (bersih.includes("commons.wikimedia.org/wiki/Special:FilePath/") && !bersih.includes("width=")) {
    return bersih + (bersih.includes("?") ? "&" : "?") + "width=800";
  }
  return bersih;
}

function urlGambarValid(url) {
  if (!url || !/^https:\/\//i.test(url)) return false;
  if (fotoDiblokir(url)) return false;
  const bawah = url.toLowerCase();
  if (!/\.(jpe?g|png|webp)(\?|$)/.test(bawah) && !bawah.includes("special:filepath")) return false;
  if (/(logo|flag|map|icon|diagram|seal|emblem|locator|stamp|poster|book|cover|page)/.test(bawah)) return false;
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

let modal = document.getElementById("photoModal");
if (!modal) {
  modal = document.createElement("div");
  modal.id = "photoModal";
  modal.className = "photo-modal";
  modal.hidden = true;
  modal.innerHTML = `<img id="photoModalImg" alt="Perbesaran foto makanan" />`;
  modal.addEventListener("click", () => {
    modal.hidden = true;
  });
  document.body.appendChild(modal);
}

foodImg.addEventListener("click", () => {
  const url = foodImg.currentSrc || foodImg.getAttribute("src") || "";
  if (foodImg.hidden || !url) return;
  document.getElementById("photoModalImg").src = url;
  modal.hidden = false;
});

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
  const lebar = foodImg.naturalWidth;
  const tinggi = foodImg.naturalHeight;
  const rasio = tinggi > 0 ? lebar / tinggi : 1;

  if (fotoDiblokir(url)) {
    foodImg.hidden = true;
    photoPlaceholder.hidden = false;
    photoPlaceholder.textContent = "Foto ini sebelumnya ditandai kurang cocok.";
    perbaruiTombolLapor();
    return;
  }
  if (lebar < 320 || tinggi < 220 || rasio > 2.4 || rasio < 0.45) {
    simpanBlokirFoto(url);
    foodImg.hidden = true;
    photoPlaceholder.hidden = false;
    photoPlaceholder.textContent = "Resolusi/rasio foto kurang jelas, ketuk Acak Pilihan lagi.";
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
  const endpoint = "https://wikidata.org";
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
      const foto = rapikanUrlWikimedia(fotoRaw);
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
      questionEl.textContent = `${tambahan} menu berfoto jelas ditarik dari Wikidata!`;
    }
  } catch (e) {
    // Tetap pakai menuData lokal jika koneksi bermasalah
  }
}

tarikMenuWikidataOtomatis();

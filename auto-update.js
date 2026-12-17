const KUNCI_BLOKIR = "fotoDiblokir";
const KUNCI_CACHE_AUTO = "menuAutoCacheV1";
const INTERVAL_SINKRON_MS = 30 * 60 * 1000;

function ambilJsonLokal(kunci, bawaan) {
  try {
    const raw = localStorage.getItem(kunci);
    return raw ? JSON.parse(raw) : bawaan;
  } catch (e) {
    return bawaan;
  }
}

function simpanJsonLokal(kunci, nilai) {
  try {
    localStorage.setItem(kunci, JSON.stringify(nilai));
  } catch (e) {
    // Abaikan jika penyimpanan browser penuh
  }
}

function simpanBlokirFoto(url) {
  if (!url) return;
  const daftar = ambilJsonLokal(KUNCI_BLOKIR, []);
  if (!daftar.includes(url)) {
    daftar.push(url);
    simpanJsonLokal(KUNCI_BLOKIR, daftar);
  }
}

function fotoDiblokir(url) {
  return Boolean(url) && ambilJsonLokal(KUNCI_BLOKIR, []).includes(url);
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

function tebakDaerah(nama) {
  const b = nama.toLowerCase();
  if (/(makassar|bugis|coto|konro|pallubasa|barongko|songkolo|kapurung)/.test(b)) return "Bugis-Makassar";
  if (/(padang|minang|rendang|dendeng|gulai)/.test(b)) return "Minang";
  if (/(betawi|jakarta|kerak telor|selendang mayang)/.test(b)) return "Betawi";
  if (/(sunda|bandung|cirebon|colenak|peuyeum|karedok)/.test(b)) return "Sunda";
  if (/(jawa|jogja|yogya|solo|surabaya|semarang|gudeg|rawon)/.test(b)) return "Jawa";
  if (/(bali|betutu|lawar|jinggo|laklak)/.test(b)) return "Bali";
  if (/(manado|minahasa|tinutuan|woku|cakalang|klappertaart)/.test(b)) return "Manado";
  if (/(batak|medan|arsik|saksang|naniura)/.test(b)) return "Batak";
  if (/(palembang|pempek|tekwan|pindang|burgo)/.test(b)) return "Palembang";
  if (/(banjar|bingka|haruan|habang)/.test(b)) return "Banjar";
  if (/(papua|maluku|ambon|papeda|colo-colo|halua)/.test(b)) return "Papua-Maluku";
  return "Nusantara (Auto)";
}

function tebakKelasDanHarga(nama) {
  const b = nama.toLowerCase();
  if (/(es |kue|pisang|kolak|dawet|klepon|martabak manis|pudding|cake|tart|bingka|barongko)/.test(b)) {
    return { kelas: "dessert", harga: 20000, kategoriApi: "Dessert" };
  }
  if (/(bubur|lontong|ketupat|nasi kuning|nasi uduk|roti|tinutuan|songkolo|burgo)/.test(b)) {
    return { kelas: "sarapan", harga: 20000, kategoriApi: "Breakfast" };
  }
  if (/(konro|iga|steak|kepiting|lobster|udang|seafood)/.test(b)) {
    return { kelas: "maklam", harga: 75000, kategoriApi: "Seafood" };
  }
  if (/(sate|bakmi|mie|nasi goreng|martabak|pempek|kerak telor)/.test(b)) {
    return { kelas: "maklam", harga: 30000, kategoriApi: "Chicken" };
  }
  if (/(coto|rawon|rendang|pallubasa|soto|sop|pindang|ayam|ikan)/.test(b)) {
    return { kelas: "maksi", harga: 35000, kategoriApi: "Beef" };
  }
  return { kelas: "maksi", harga: 30000, kategoriApi: "Beef" };
}

function masukkanItemAuto(item) {
  if (!menuData[item.kelas]) return false;
  const sudahAda = menuData[item.kelas].some(
    (m) => m.nama.toLowerCase() === item.nama.toLowerCase()
  );
  if (sudahAda) return false;
  menuData[item.kelas].push({
    nama: item.nama,
    daerah: item.daerah,
    tanya: `Temuan otomatis khas ${item.daerah}, mau coba?`,
    harga: item.harga,
    cariFoto: item.nama,
    kategoriApi: item.kategoriApi,
    foto: item.foto
  });
  return true;
}

ambilJsonLokal(KUNCI_CACHE_AUTO, []).forEach((item) => {
  if (urlGambarValid(item.foto)) masukkanItemAuto(item);
});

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

async function tarikMenuWikidataOtomatis() {
  const offset = Math.floor(Math.random() * 120);
  const sparql = `
    SELECT DISTINCT ?itemLabel ?gambar WHERE {
      ?item wdt:P495 wd:Q252;
            wdt:P18 ?gambar.
      ?item wdt:P31/wdt:P279* wd:Q746549.
      SERVICE wikibase:label { bd:serviceParam wikibase:language "id,en". }
    }
    LIMIT 40
    OFFSET ${offset}
  `;
  const endpoint = "https://query.wikidata.org/sparql?format=json&query=";
  const url = endpoint + encodeURIComponent(sparql);

  try {
    const res = await fetch(url, {
      headers: { Accept: "application/sparql-results+json" }
    });
    if (!res.ok) return;
    const data = await res.json();
    const cache = ambilJsonLokal(KUNCI_CACHE_AUTO, []);
    let tambahan = 0;

    for (const row of data.results.bindings) {
      const nama = row.itemLabel && row.itemLabel.value;
      const fotoRaw = row.gambar && row.gambar.value;
      const foto = rapikanUrlWikimedia(fotoRaw);
      if (!nama || /^Q\d+$/.test(nama) || !urlGambarValid(foto)) continue;

      const info = tebakKelasDanHarga(nama);
      const itemBaru = {
        kelas: info.kelas,
        nama,
        daerah: tebakDaerah(nama),
        harga: info.harga,
        kategoriApi: info.kategoriApi,
        foto
      };

      if (masukkanItemAuto(itemBaru)) {
        tambahan += 1;
        if (cache.length < 250 && !cache.some((c) => c.nama.toLowerCase() === nama.toLowerCase())) {
          cache.push(itemBaru);
        }
      }
    }

    simpanJsonLokal(KUNCI_CACHE_AUTO, cache);
    if (tambahan > 0 && questionEl && !pilihanTerakhir) {
      questionEl.textContent = `${tambahan} menu Nusantara baru ditemukan otomatis di belakang layar!`;
    }
  } catch (e) {
    // Tetap memakai menu lokal & cache jika koneksi sedang offline
  }
}

tarikMenuWikidataOtomatis();
setInterval(tarikMenuWikidataOtomatis, INTERVAL_SINKRON_MS);

foodImg.addEventListener("load", () => {
  const wrap = document.querySelector(".photo-wrap");
  const url = foodImg.currentSrc || foodImg.getAttribute("src") || "";
  if (wrap && url && !foodImg.hidden) {
    wrap.style.setProperty("--foto-bg", `url("${url}")`);
  }
});

foodImg.addEventListener("error", () => {
  const wrap = document.querySelector(".photo-wrap");
  if (wrap) wrap.style.setProperty("--foto-bg", "none");
});

(function () {
  const wrap = document.querySelector(".photo-wrap");
  if (!wrap || typeof foodImg === "undefined") return;

  function sinkronBgFoto() {
    const url = foodImg.currentSrc || foodImg.getAttribute("src") || "";
    if (!foodImg.hidden && url) {
      wrap.style.setProperty("--foto-bg", `url("${url.replace(/"/g, '\\"')}")`);
    } else {
      wrap.style.setProperty("--foto-bg", "none");
    }
  }

  foodImg.addEventListener("load", sinkronBgFoto);
  foodImg.addEventListener("error", sinkronBgFoto);
  const obs = new MutationObserver(sinkronBgFoto);
  obs.observe(foodImg, { attributes: true, attributeFilter: ["src", "hidden"] });
  sinkronBgFoto();
})();

(function () {
  const wrap = document.querySelector(".photo-wrap");
  if (!wrap || typeof foodImg === "undefined") return;

  let bgImg = document.getElementById("foodBgImg");
  if (!bgImg) {
    bgImg = document.createElement("img");
    bgImg.id = "foodBgImg";
    bgImg.alt = "";
    bgImg.setAttribute("aria-hidden", "true");
    bgImg.hidden = true;
    wrap.insertBefore(bgImg, wrap.firstChild);
  }

  function sinkronElemenBg() {
    const url = foodImg.currentSrc || foodImg.getAttribute("src") || "";
    if (!foodImg.hidden && url) {
      if (bgImg.getAttribute("src") !== url) {
        bgImg.src = url;
      }
      bgImg.hidden = false;
    } else {
      bgImg.hidden = true;
      bgImg.removeAttribute("src");
    }
  }

  foodImg.addEventListener("load", sinkronElemenBg);
  foodImg.addEventListener("error", sinkronElemenBg);
  const obsBg = new MutationObserver(sinkronElemenBg);
  obsBg.observe(foodImg, { attributes: true, attributeFilter: ["src", "hidden"] });
  sinkronElemenBg();
})();
(function () {
  const wrap = document.querySelector(".photo-wrap");
  if (!wrap || typeof foodImg === "undefined") return;

  const lama = document.getElementById("foodBgImg");
  if (lama) lama.remove();

  let bgDiv = document.getElementById("foodBgLayer");
  if (!bgDiv) {
    bgDiv = document.createElement("div");
    bgDiv.id = "foodBgLayer";
    bgDiv.setAttribute("aria-hidden", "true");
    wrap.insertBefore(bgDiv, wrap.firstChild);
  }

  bgDiv.style.cssText = [
    "position:absolute",
    "top:-24px",
    "left:-24px",
    "right:-24px",
    "bottom:-24px",
    "background-size:cover",
    "background-position:center center",
    "background-repeat:no-repeat",
    "filter:blur(22px) saturate(1.3) brightness(0.92)",
    "transform:scale(1.08)",
    "opacity:0.95",
    "z-index:0",
    "pointer-events:none",
    "display:none"
  ].join(";");

  function updateBlurBg() {
    const url = foodImg.currentSrc || foodImg.getAttribute("src") || "";
    if (!foodImg.hidden && url) {
      bgDiv.style.backgroundImage = "url('" + url.replace(/'/g, "%27") + "')";
      bgDiv.style.display = "block";
    } else {
      bgDiv.style.backgroundImage = "none";
      bgDiv.style.display = "none";
    }
  }

  foodImg.addEventListener("load", updateBlurBg);
  foodImg.addEventListener("error", updateBlurBg);
  new MutationObserver(updateBlurBg).observe(foodImg, {
    attributes: true,
    attributeFilter: ["src", "hidden"]
  });
  updateBlurBg();
})();

const fs = require("fs");

const sparql = `
  SELECT DISTINCT ?itemLabel ?gambar WHERE {
    ?item wdt:P31 wd:Q746549;
          wdt:P495 wd:Q252;
          wdt:P18 ?gambar.
    SERVICE wikibase:label { bd:serviceParam wikibase:language "id". }
  }
  LIMIT 150
`;

function urlValid(url, nama) {
  if (!url || !/^https?:\/\//i.test(url)) return false;
  const b = decodeURIComponent(url).toLowerCase();
  if (!/\.(jpe?g|png|webp)(\?|$)/.test(b) && !b.includes("special:filepath")) return false;
  if (/(logo|flag|map|icon|diagram|seal|emblem|locator|stamp|poster|book|cover|page|pasar|market|warung|gerobak|collage)/.test(b)) {
    return false;
  }
  const kata = nama.toLowerCase().replace(/[^a-z0-9\s]/g, " ").split(/\s+/).filter((k) => k.length >= 4);
  if (kata.length === 0) return false;
  return kata.some((k) => b.includes(k));
}

function rapikanFoto(url) {
  const bersih = url.replace(/^http:\/\//i, "https://");
  if (bersih.includes("commons.wikimedia.org/wiki/Special:FilePath/") && !bersih.includes("width=")) {
    return bersih + (bersih.includes("?") ? "&" : "?") + "width=800";
  }
  return bersih;
}

function tebakDaerah(nama) {
  const b = nama.toLowerCase();
  if (/(makassar|bugis|coto|konro|pallubasa|barongko|songkolo|kapurung|bassang|jalangkote)/.test(b)) return "Bugis-Makassar";
  if (/(padang|minang|rendang|dendeng|gulai|katupek)/.test(b)) return "Minang";
  if (/(betawi|jakarta|kerak telor|selendang mayang|ulam)/.test(b)) return "Betawi";
  if (/(sunda|bandung|cirebon|colenak|peuyeum|karedok|seblak|surabi)/.test(b)) return "Sunda";
  if (/(jawa|jogja|yogya|solo|surabaya|semarang|gudeg|rawon|tongseng|pecel|klepon)/.test(b)) return "Jawa";
  if (/(bali|betutu|lawar|jinggo|laklak)/.test(b)) return "Bali";
  if (/(manado|minahasa|tinutuan|woku|cakalang|klappertaart|panada)/.test(b)) return "Manado";
  if (/(batak|medan|arsik|saksang|naniura|gomak|bika ambon)/.test(b)) return "Batak";
  if (/(palembang|pempek|tekwan|pindang|burgo)/.test(b)) return "Palembang";
  if (/(banjar|bingka|haruan|habang|amparan)/.test(b)) return "Banjar";
  if (/(papua|maluku|ambon|papeda|colo-colo|halua|sagu)/.test(b)) return "Papua-Maluku";
  return "Nusantara";
}

function tebakKelasDanHarga(nama) {
  const b = nama.toLowerCase();
  if (/(es |kue|pisang|kolak|dawet|klepon|martabak manis|pudding|cake|tart|bingka|barongko|bika|serabi|surabi)/.test(b)) {
    return { kelas: "dessert", harga: 20000, kategoriApi: "Dessert" };
  }
  if (/(bubur|lontong|ketupat|nasi kuning|nasi uduk|roti|tinutuan|songkolo|burgo|bassang|pecel)/.test(b)) {
    return { kelas: "sarapan", harga: 20000, kategoriApi: "Breakfast" };
  }
  if (/(konro|iga|steak|kepiting|lobster|udang|seafood)/.test(b)) {
    return { kelas: "maklam", harga: 75000, kategoriApi: "Seafood" };
  }
  if (/(sate|bakmi|mie|nasi goreng|martabak|pempek|kerak telor|seblak)/.test(b)) {
    return { kelas: "maklam", harga: 30000, kategoriApi: "Chicken" };
  }
  if (/(coto|rawon|rendang|pallubasa|soto|sop|pindang|ayam|ikan|tongseng|dendeng)/.test(b)) {
    return { kelas: "maksi", harga: 35000, kategoriApi: "Beef" };
  }
  return { kelas: "maksi", harga: 30000, kategoriApi: "Beef" };
}

async function main() {
  const host = "query.wikidata.org";
  const url = "https://" + host + "/sparql?format=json&query=" + encodeURIComponent(sparql);
  const res = await fetch(url, {
    headers: {
      Accept: "application/sparql-results+json",
      "User-Agent": "MauMakanApaBot/1.1"
    }
  });
  if (!res.ok) throw new Error("HTTP " + res.status);

  const data = await res.json();
  const hasil = { sarapan: [], maksi: [], maklam: [], dessert: [] };
  const tercatat = new Set();

  for (const row of data.results.bindings) {
    const nama = row.itemLabel && row.itemLabel.value ? row.itemLabel.value.trim() : "";
    const fotoRaw = row.gambar && row.gambar.value ? row.gambar.value.trim() : "";
    const foto = rapikanFoto(fotoRaw);
    if (!nama || /^Q\d+$/.test(nama) || !urlValid(foto, nama)) continue;

    const kunci = nama.toLowerCase();
    if (tercatat.has(kunci)) continue;
    tercatat.add(kunci);

    const info = tebakKelasDanHarga(nama);
    const daerah = tebakDaerah(nama);
    hasil[info.kelas].push({
      nama,
      daerah,
      tanya: `Pilihan otomatis khas ${daerah}, mau coba?`,
      harga: info.harga,
      cariFoto: nama,
      kategoriApi: info.kategoriApi,
      foto
    });
  }

  const output = {
    updatedAt: new Date().toISOString(),
    total: tercatat.size,
    menu: hasil
  };

  fs.writeFileSync("menu-auto.json", JSON.stringify(output, null, 2) + "\n", "utf8");
  console.log("Tersimpan (terverifikasi nama file):", tercatat.size, "menu");
}

main().catch((err) => {
  console.error(err);
  process.exit(1);
});

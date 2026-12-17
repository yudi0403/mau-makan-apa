(function () {
  const hostWiki = ["id", "wikipedia", "org"].join(".");
  const endpointWiki = "https" + "://" + hostWiki + "/w/api.php";

  const JUDUL_PASTI = {
    "songkolo bagadang + ikan asin": "Songkolo",
    "songkolo bagadang": "Songkolo",
    "lontong sayur padang": "Lontong sayur",
    "lontong medan tauco": "Lontong sayur",
    "nasi jinggo sambal": "Nasi jinggo",
    "nasi uduk semur jengkol": "Nasi uduk",
    "gudeg telur krecek": "Gudeg",
    "barongko pisang kukus": "Barongko",
    "kupat tahu bumbu kacang": "Kupat tahu",
    "tinutuan (bubur manado)": "Tinutuan",
    "coto makassar": "Coto Makassar",
    "coto makassar + burasa": "Coto Makassar",
    "pallubasa": "Pallubasa",
    "pallubasa spesial": "Pallubasa",
    "sop saudara": "Sop saudara",
    "konro bakar": "Konro",
    "sop konro": "Konro",
    "mie titi makassar": "Mi kering",
    "es pisang ijo": "Pisang ijo",
    "pisang epe gula merah": "Pisang epe",
    "es pallubutung": "Pallubutung",
    "jalangkote": "Jalangkote",
    "nasi padang rendang": "Rendang",
    "rawon daging surabaya": "Rawon",
    "sate padang kuah kental": "Sate Padang"
  };

  if (typeof menuData === "object" && menuData) {
    for (const kelas of Object.keys(menuData)) {
      if (!Array.isArray(menuData[kelas])) continue;
      for (const item of menuData[kelas]) {
        const namaBersih = (item.nama || "").split("+")[0].replace(/\(.*?\)/g, "").trim();
        const kunciPenuh = (item.nama || "").trim().toLowerCase();
        const kunciPendek = namaBersih.toLowerCase();
        const judulBaru = JUDUL_PASTI[kunciPenuh] || JUDUL_PASTI[kunciPendek] || item.wiki || namaBersih;
        item.wiki = judulBaru;
        item.cariFoto = judulBaru;
        if (item.foto && /(damien|tim_curry|tokyo_banana|rocket)/i.test(item.foto)) {
          item.foto = "";
        }
      }
    }
  }

  const BLOKIR = /(pemain|sepak bola|atlet|penyanyi|musisi|band|gitaris|aktor|aktris|politikus|lahir|meninggal|diskografi|album|lagu|film|sinetron|klub|stadion|logo|tokyo banana|damien rice|tim curry)/i;
  const WAJIB_MAKAN = /(makanan|hidangan|kuliner|masakan|kue|jajanan|penganan|lontong|nasi|bubur|soto|sop|sup|pisang|ketan|sagu|ikan|daging|ayam|mi |mie|sambal|sayur|kuah|santan|gudeg)/i;

  async function ambilWikiId(judul) {
    if (!judul) return "";
    const qs =
      "?action=query&titles=" + encodeURIComponent(judul) +
      "&redirects=1&prop=pageimages|extracts|description&exintro=1&explaintext=1&exchars=450" +
      "&piprop=thumbnail&pithumbsize=900&format=json&origin=*";
    try {
      const res = await fetch(endpointWiki + qs);
      if (!res.ok) return "";
      const data = await res.json();
      const pages = data.query && data.query.pages ? Object.values(data.query.pages) : [];
      for (const p of pages) {
        if (!p || p.missing !== undefined) continue;
        const gabung = ((p.title || "") + " " + (p.extract || "") + " " + (p.description || "")).toLowerCase();
        if (BLOKIR.test(gabung)) continue;
        if (!WAJIB_MAKAN.test(gabung)) continue;
        const src = p.thumbnail && p.thumbnail.source;
        if (!src || BLOKIR.test(decodeURIComponent(src))) continue;
        return src;
      }
    } catch (e) {
      return "";
    }
    return "";
  }

  const fungsiBaru = async function (item) {
    const namaPendek = ((item && item.nama) || "").split("+")[0].replace(/\(.*?\)/g, "").trim();
    const kunciPenuh = ((item && item.nama) || "").trim().toLowerCase();
    const kataDua = namaPendek.split(/\s+/).slice(0, 2).join(" ");
    const daftar = [
      JUDUL_PASTI[kunciPenuh],
      JUDUL_PASTI[namaPendek.toLowerCase()],
      item && item.wiki,
      namaPendek,
      kataDua
    ].filter((v, i, a) => v && a.indexOf(v) === i);

    for (const j of daftar) {
      const url = await ambilWikiId(j);
      if (url) return url;
    }
    return "";
  };

  window.cariGambarInternet = fungsiBaru;
  if (typeof cariGambarInternet === "function") {
    cariGambarInternet = fungsiBaru;
  }
})();

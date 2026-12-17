(function () {
  const wikiHost = "id.wikipedia.org";
  const wikiEndpoint = "https://" + wikiHost + "/w/api.php";

  const MAP_JUDUL_ID = {
    "songkolo bagadang": "Songkolo",
    "lontong sayur padang": "Lontong sayur",
    "lontong medan tauco": "Lontong sayur",
    "nasi jinggo sambal": "Nasi jinggo",
    "nasi uduk semur jengkol": "Nasi uduk",
    "barongko pisang kukus": "Barongko",
    "coto makassar": "Coto Makassar",
    "pallubasa": "Pallubasa",
    "sop saudara": "Sop saudara",
    "konro bakar": "Konro",
    "sop konro": "Konro",
    "mie titi makassar": "Mi kering",
    "es pisang ijo": "Pisang ijo",
    "pisang epe gula merah": "Pisang epe",
    "es pallubutung": "Pallubutung",
    "jalangkote": "Jalangkote",
    "tinutuan": "Tinutuan",
    "gudeg telur krecek": "Gudeg",
    "rawon daging surabaya": "Rawon",
    "nasi padang rendang": "Rendang",
    "sate padang kuah kental": "Sate Padang"
  };

  const BLOKIR_TEKS = /(pemain|sepak bola|pesepak|atlet|penyanyi|musisi|band|gitaris|aktor|aktris|politikus|tokoh|lahir|meninggal|diskografi|album|lagu|film|sinetron|klub|stadion|kecamatan|kabupaten|tokyo banana)/i;
  const WAJIB_MAKANAN = /(makanan|hidangan|kuliner|masakan|kue|jajanan|penganan|lontong|nasi|bubur|soto|sop|sup|pisang|ketan|sagu|ikan|daging|ayam|mi |mie|sambal|sayur|kuah|santan)/i;

  function cocokHalamanMakanan(page) {
    if (!page || page.missing !== undefined) return false;
    const judul = (page.title || "").toLowerCase();
    const isi = ((page.extract || "") + " " + (page.description || "")).toLowerCase();
    if (BLOKIR_TEKS.test(judul) || BLOKIR_TEKS.test(isi)) return false;
    return WAJIB_MAKANAN.test(isi);
  }

  async function ambilByJudul(judul) {
    if (!judul) return "";
    const url =
      wikiEndpoint +
      "?action=query&titles=" + encodeURIComponent(judul) +
      "&redirects=1&prop=pageimages|extracts|description&exintro=1&explaintext=1&exchars=400" +
      "&piprop=thumbnail&pithumbsize=900&format=json&origin=*";
    try {
      const res = await fetch(url);
      if (!res.ok) return "";
      const data = await res.json();
      const pages = data.query && data.query.pages ? Object.values(data.query.pages) : [];
      for (const p of pages) {
        if (!cocokHalamanMakanan(p)) continue;
        const src = p.thumbnail && p.thumbnail.source;
        if (!src) continue;
        if (BLOKIR_TEKS.test(decodeURIComponent(src))) continue;
        if (typeof urlGambarValid === "function" && !urlGambarValid(src)) continue;
        return src;
      }
    } catch (e) {
      return "";
    }
    return "";
  }

  window.cariGambarInternet = async function (item) {
    const namaPenuh = ((item && item.nama) || "").split("+")[0].replace(/\(.*?\)/g, "").trim();
    const kunci = namaPenuh.toLowerCase();
    const kata2 = namaPenuh.split(/\s+/).slice(0, 2).join(" ");
    const kata1 = namaPenuh.split(/\s+/)[0];

    const daftarCoba = [
      MAP_JUDUL_ID[kunci],
      item && item.wiki,
      namaPenuh,
      kata2,
      kata1.length >= 5 ? kata1 : ""
    ].filter((v, i, a) => v && a.indexOf(v) === i);

    for (const j of daftarCoba) {
      const foto = await ambilByJudul(j);
      if (foto) return foto;
    }
    return "";
  };
})();

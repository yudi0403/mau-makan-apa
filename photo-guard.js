(function () {
  const wikiHost = "id" + "." + "wikipedia" + ".org";
  const wikiApiBase = "https" + "://" + wikiHost + "/w/api.php";

  const KATA_UMUM_TERLARANG = new Set([
    "rice", "curry", "soup", "stew", "fish", "chicken", "beef",
    "cake", "toast", "banana", "pudding", "ice cream", "tart",
    "dessert", "seafood", "noodles", "ribs", "porridge", "breakfast",
    "omelette", "pancake", "satay", "steak", "salad"
  ]);

  const POLA_BUKAN_MAKANAN = /(pemain|sepak bola|pesepak|atlet|penyanyi|musisi|band |gitaris|aktor|aktris|politikus|tokoh|lahir |meninggal|klub|stadion|desa |kecamatan|kabupaten|kota |sungai|gunung|film |album |lagu |sinetron|perusahaan)/i;
  const POLA_MAKANAN = /(makanan|hidangan|kuliner|kue|jajanan|minuman|sup|soto|bubur|nasi|lontong|ketupat|ikan|daging|ayam|pisang|ketan|sagu|mie|mi |sambal|masakan|penganan|gorengan)/i;

  function pastiArtikelMakanan(page) {
    const teks = ((page && page.extract) || "") + " " + ((page && page.description) || "");
    if (!teks.trim()) return false;
    if (POLA_BUKAN_MAKANAN.test(teks)) return false;
    return POLA_MAKANAN.test(teks);
  }

  async function ambilFotoJudul(judul) {
    if (!judul) return "";
    const params =
      "?action=query&titles=" + encodeURIComponent(judul) +
      "&redirects=1&prop=pageimages|extracts|description&exintro=1&explaintext=1&exchars=320" +
      "&piprop=thumbnail&pithumbsize=900&format=json&origin=*";
    try {
      const res = await fetch(wikiApiBase + params);
      if (!res.ok) return "";
      const data = await res.json();
      const pages = data.query && data.query.pages ? Object.values(data.query.pages) : [];
      for (const p of pages) {
        if (p.missing !== undefined) continue;
        if (!pastiArtikelMakanan(p)) continue;
        const src = p.thumbnail && p.thumbnail.source;
        if (!src) continue;
        if (typeof urlGambarValid === "function" && !urlGambarValid(src)) continue;
        return src;
      }
    } catch (e) {
      return "";
    }
    return "";
  }

  async function cariMakananId(kataKunci) {
    if (!kataKunci) return "";
    const params =
      "?action=query&generator=search&gsrsearch=" + encodeURIComponent("intitle:" + kataKunci + " makanan") +
      "&gsrlimit=5&prop=pageimages|extracts|description&exintro=1&explaintext=1&exchars=320" +
      "&piprop=thumbnail&pithumbsize=900&format=json&origin=*";
    try {
      const res = await fetch(wikiApiBase + params);
      if (!res.ok) return "";
      const data = await res.json();
      const pages = data.query && data.query.pages ? Object.values(data.query.pages) : [];
      for (const p of pages) {
        if (!pastiArtikelMakanan(p)) continue;
        const src = p.thumbnail && p.thumbnail.source;
        if (!src) continue;
        if (typeof urlGambarValid === "function" && !urlGambarValid(src)) continue;
        return src;
      }
    } catch (e) {
      return "";
    }
    return "";
  }

  window.cariGambarInternet = async function (item) {
    const namaAsli = ((item && item.nama) || "").split("+")[0].replace(/\(.*?\)/g, "").trim();
    const kataDua = namaAsli.split(/\s+/).slice(0, 2).join(" ");
    const cariRaw = ((item && item.cariFoto) || "").trim();
    const cariBersih = KATA_UMUM_TERLARANG.has(cariRaw.toLowerCase()) ? "" : cariRaw;

    const kandidatJudul = [
      item && item.wiki,
      namaAsli,
      kataDua,
      cariBersih
    ].filter((v, i, arr) => v && !KATA_UMUM_TERLARANG.has(v.toLowerCase()) && arr.indexOf(v) === i);

    for (const judul of kandidatJudul) {
      const foto = await ambilFotoJudul(judul);
      if (foto) return foto;
    }

    for (const kata of [kataDua, namaAsli]) {
      if (!kata) continue;
      const fotoCari = await cariMakananId(kata);
      if (fotoCari) return fotoCari;
    }

    return "";
  };
})();

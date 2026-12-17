(function () {
  const wikiHost = "id" + "." + "wikipedia" + ".org";
  const wikiApiBase = "https" + "://" + wikiHost + "/w/api.php";

  const POLA_BUKAN_MAKANAN = /(pemain|sepak bola|pesepak|atlet|penyanyi|aktor|aktris|politikus|tokoh|lahir |meninggal|klub|stadion|desa |kecamatan|kabupaten|kota |sungai|gunung|film |album |lagu |sinetron|perusahaan)/i;
  const POLA_MAKANAN = /(makanan|hidangan|kuliner|kue|jajanan|minuman|sup|soto|bubur|nasi|ikan|daging|pisang|ketan|sagu|mie|mi |sambal|masakan|penganan)/i;

  function adalahArtikelMakanan(page) {
    const teks = ((page && page.extract) || "") + " " + ((page && page.description) || "");
    if (!teks.trim()) return true;
    if (POLA_BUKAN_MAKANAN.test(teks) && !POLA_MAKANAN.test(teks)) return false;
    return true;
  }

  async function ambilFotoArtikelTepat(judul) {
    if (!judul) return "";
    const params =
      "?action=query&titles=" + encodeURIComponent(judul) +
      "&redirects=1&prop=pageimages|extracts|description&exintro=1&explaintext=1&exchars=260" +
      "&piprop=thumbnail&pithumbsize=900&format=json&origin=*";
    try {
      const res = await fetch(wikiApiBase + params);
      if (!res.ok) return "";
      const data = await res.json();
      const pages = data.query && data.query.pages ? Object.values(data.query.pages) : [];
      for (const p of pages) {
        if (p.missing !== undefined) continue;
        if (!adalahArtikelMakanan(p)) continue;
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

  async function cariArtikelMakananAman(kataKunci) {
    if (!kataKunci) return "";
    const params =
      "?action=query&generator=search&gsrsearch=" + encodeURIComponent(kataKunci + " makanan hidangan") +
      "&gsrlimit=5&prop=pageimages|extracts|description&exintro=1&explaintext=1&exchars=260" +
      "&piprop=thumbnail&pithumbsize=900&format=json&origin=*";
    try {
      const res = await fetch(wikiApiBase + params);
      if (!res.ok) return "";
      const data = await res.json();
      const pages = data.query && data.query.pages ? Object.values(data.query.pages) : [];
      const kataAwal = kataKunci.toLowerCase().split(/\s+/)[0];
      for (const p of pages) {
        if (!p.title || !p.title.toLowerCase().includes(kataAwal)) continue;
        if (!adalahArtikelMakanan(p)) continue;
        const teks = ((p.extract || "") + " " + (p.description || "")).toLowerCase();
        if (!POLA_MAKANAN.test(teks)) continue;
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
    const judulTepat = (item && (item.wiki || item.cariFoto)) || "";
    const fotoTepat = await ambilFotoArtikelTepat(judulTepat);
    if (fotoTepat) return fotoTepat;

    const namaBersih = ((item && item.nama) || "").split("+")[0].replace(/\(.*?\)/g, "").trim();
    if (namaBersih && namaBersih.toLowerCase() !== judulTepat.toLowerCase()) {
      const fotoNama = await ambilFotoArtikelTepat(namaBersih);
      if (fotoNama) return fotoNama;
    }

    return cariArtikelMakananAman(judulTepat || namaBersih);
  };
})();

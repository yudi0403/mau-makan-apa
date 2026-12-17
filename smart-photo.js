(function () {
  if (typeof cariGambarInternet !== "function") return;

  async function cariFotoWikipedia(lang, kataKunci) {
    const host = lang + ".wikipedia.org";
    const api =
      "https://" +
      host +
      "/w/api.php?action=query&generator=search&gsrsearch=" +
      encodeURIComponent(kataKunci) +
      "&gsrlimit=3&prop=pageimages&piprop=thumbnail&pithumbsize=900&format=json&origin=*";
    try {
      const res = await fetch(api);
      if (!res.ok) return "";
      const data = await res.json();
      const pages = data.query && data.query.pages ? Object.values(data.query.pages) : [];
      for (const p of pages) {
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

  const cariLama = cariGambarInternet;
  window.cariGambarInternet = async function (item) {
    if (item && item.foto && (typeof urlGambarValid !== "function" || urlGambarValid(item.foto))) {
      return item.foto;
    }

    const namaBersih = ((item && item.nama) || "")
      .split("+")[0]
      .replace(/\(.*?\)/g, "")
      .trim();

    if (namaBersih) {
      const fotoId = await cariFotoWikipedia("id", namaBersih);
      if (fotoId) return fotoId;

      const fotoEn = await cariFotoWikipedia("en", namaBersih + " Indonesian food");
      if (fotoEn) return fotoEn;
    }

    return cariLama(item);
  };
})();

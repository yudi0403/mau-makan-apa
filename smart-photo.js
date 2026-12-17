(function () {
  const KATA_ABAI = new Set([
    "dan", "dengan", "khas", "isi", "saus", "kuah", "bumbu",
    "spesial", "komplit", "kampung", "goreng", "bakar", "rebus",
    "kukus", "panggang", "pedas", "manis", "gurih", "hangat",
    "segar", "dua", "scoop", "siram", "tumis", "tabur", "ala"
  ]);

  function pecahKataInti(teks) {
    return (teks || "")
      .toLowerCase()
      .replace(/[^a-z0-9\s-]/g, " ")
      .split(/[\s-]+/)
      .filter((k) => k.length >= 3 && !KATA_ABAI.has(k));
  }

  function judulCocokKetat(judulArtikel, namaMenu) {
    const j = (judulArtikel || "").toLowerCase();
    const inti = pecahKataInti(namaMenu);
    if (inti.length === 0) return false;
    const cocok = inti.filter((k) => j.includes(k));
    if (inti.length === 1) return cocok.length === 1;
    return cocok.length >= Math.min(2, inti.length) && j.includes(inti[0]);
  }

  function fileGambarCocok(url, namaMenu) {
    if (!url) return false;
    if (typeof urlGambarValid === "function" && !urlGambarValid(url)) return false;
    const namaFile = decodeURIComponent(url.split("/").pop() || "").toLowerCase();
    if (/(pasar|market|warung|restoran|restaurant|gerobak|pedagang|banner|collage|kolase|poster|menu|resep)/.test(namaFile)) {
      return false;
    }
    const inti = pecahKataInti(namaMenu);
    if (inti.length === 0) return true;
    return inti.some((k) => namaFile.includes(k));
  }

  async function cariWikiKetat(lang, kataKunci, namaAsli) {
    const host = lang + ".wikipedia.org";
    const api =
      "https://" +
      host +
      "/w/api.php?action=query&generator=search&gsrsearch=" +
      encodeURIComponent(kataKunci) +
      "&gsrlimit=5&prop=pageimages&piprop=thumbnail&pithumbsize=900&format=json&origin=*";
    try {
      const res = await fetch(api);
      if (!res.ok) return "";
      const data = await res.json();
      const pages = data.query && data.query.pages ? Object.values(data.query.pages) : [];
      for (const p of pages) {
        const src = p.thumbnail && p.thumbnail.source;
        if (!src) continue;
        if (!judulCocokKetat(p.title, namaAsli) && !judulCocokKetat(p.title, kataKunci)) continue;
        if (typeof urlGambarValid === "function" && !urlGambarValid(src)) continue;
        return src;
      }
    } catch (e) {
      return "";
    }
    return "";
  }

  window.cariGambarInternet = async function (item) {
    const namaMenu = (item && item.nama) || "";
    const namaBersih = namaMenu.split("+")[0].replace(/\(.*?\)/g, "").trim();
    const kataPendek = ((item && item.cariFoto) || namaBersih).trim();

    if (item && item.foto && fileGambarCocok(item.foto, namaBersih)) {
      return item.foto;
    }

    if (kataPendek) {
      const dariId1 = await cariWikiKetat("id", kataPendek, namaBersih);
      if (dariId1) return dariId1;
    }

    if (namaBersih && namaBersih.toLowerCase() !== kataPendek.toLowerCase()) {
      const dariId2 = await cariWikiKetat("id", namaBersih, namaBersih);
      if (dariId2) return dariId2;
    }

    if (kataPendek) {
      const dariEn = await cariWikiKetat("en", kataPendek, namaBersih);
      if (dariEn) return dariEn;
    }

    return "";
  };
})();

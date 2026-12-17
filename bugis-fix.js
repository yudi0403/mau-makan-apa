(function () {
  const menuBugis = {
    sarapan: [
      { nama: "Songkolo Bagadang", harga: 15000, wiki: "Songkolo", tanya: "Pagi ini tim ketan hitam serundeng?" },
      { nama: "Bassang Jagung Pulut", harga: 15000, wiki: "Bassang", tanya: "Cocok bubur jagung manis hangat pagi ini?" },
      { nama: "Burasa Sambal Tumis", harga: 15000, wiki: "Burasa", tanya: "Mau sarapan santan gurih bungkus daun pisang?" },
      { nama: "Kapurung Ikan Patin", harga: 25000, wiki: "Kapurung", tanya: "Pagi ini pengin kuah sagu asam segar?" },
      { nama: "Barongko Pisang Kukus", harga: 15000, wiki: "Barongko", tanya: "Lagi pengin lembut manis khas Bugis?" },
      { nama: "Gogos Ikan Cakalang", harga: 15000, wiki: "Gogos", tanya: "Butuh ketan bakar isi ikan praktis?" },
      { nama: "Putu Cangkir Gula Merah", harga: 15000, wiki: "Putu cangkir", tanya: "Cocok kue hangat wangi kelapa pagi ini?" },
      { nama: "Dokko-Dokko Pisang", harga: 15000, wiki: "Doko-doko", tanya: "Mau jajanan tradisional lembut khas Bugis-Makassar?" }
    ],
    maksi: [
      { nama: "Coto Makassar", harga: 40000, wiki: "Coto Makassar", tanya: "Siang ini cocok kuah rempah kacang gurih?" },
      { nama: "Pallubasa", harga: 45000, wiki: "Pallubasa", tanya: "Mau kuah kelapa sangrai kental hangat?" },
      { nama: "Sop Saudara", harga: 35000, wiki: "Sop saudara", tanya: "Cocok kuah daging hangat plus perkedel?" },
      { nama: "Nasu Palekko", harga: 45000, wiki: "Nasu palekko", tanya: "Siap dengan pedas rempah khas Bugis?" },
      { nama: "Nasu Likku Ayam", harga: 40000, wiki: "Nasu likku", tanya: "Pengin ayam bumbu lengkuas parut gurih?" },
      { nama: "Sop Ubi Makassar", harga: 30000, wiki: "Sop ubi", tanya: "Mau kuah segar isi singkong goreng dan daging?" },
      { nama: "Ikan Bolu Bakar Parape", harga: 45000, wiki: "Bandeng", tanya: "Siang ini cocok bandeng bakar bumbu parape?" },
      { nama: "Lawa Jantung Pisang", harga: 30000, wiki: "Lawa (makanan)", tanya: "Pengin hidangan kelapa sangrai segar khas Bugis?" }
    ],
    maklam: [
      { nama: "Konro Bakar", harga: 75000, wiki: "Konro", tanya: "Malam ini waktunya iga bakar bumbu kacang?" },
      { nama: "Sop Konro", harga: 65000, wiki: "Konro", tanya: "Cocok kuah hitam rempah kluwek hangat?" },
      { nama: "Mie Titi Makassar", harga: 35000, wiki: "Mi kering", tanya: "Malam ini tim mie kering siram kuah kental?" },
      { nama: "Nasi Goreng Merah Makassar", harga: 30000, wiki: "Nasi goreng", tanya: "Pengin nasi goreng saus merah khas Makassar?" },
      { nama: "Ikan Kudu-Kudu Goreng", harga: 65000, wiki: "Ikan kudu-kudu", tanya: "Mau ikan goreng renyah khas pesisir Makassar?" },
      { nama: "Pallumara Ikan Bandeng", harga: 45000, wiki: "Pallumara", tanya: "Cocok kuah kuning asam hangat malam ini?" },
      { nama: "Toppa Lada Daging", harga: 50000, wiki: "Toppa lada", tanya: "Pengin daging bumbu lada pekat khas Makassar?" },
      { nama: "Nyuknyang Makassar", harga: 30000, wiki: "Nyuknyang", tanya: "Malam santai cocok bakso kuah hangat Makassar?" }
    ],
    dessert: [
      { nama: "Es Pisang Ijo", harga: 25000, wiki: "Pisang ijo", tanya: "Butuh yang dingin lembut bersirup merah?" },
      { nama: "Pisang Epe Gula Merah", harga: 15000, wiki: "Pisang epe", tanya: "Pengin pisang bakar geprek saus gula aren?" },
      { nama: "Es Pallubutung", harga: 20000, wiki: "Pallubutung", tanya: "Cocok bubur sumsum pisang dingin segar?" },
      { nama: "Jalangkote", harga: 15000, wiki: "Jalangkote", tanya: "Sore ini tim renyah disiram sambal cair?" },
      { nama: "Beppa Oto", harga: 15000, wiki: "Beppa oto", tanya: "Mau kue manis gula aren khas Bugis?" },
      { nama: "Deppa Tori", harga: 15000, wiki: "Deppa tori", tanya: "Pengin kue renyah tabur wijen khas Sulsel?" },
      { nama: "Baje Ketan Gula Merah", harga: 15000, wiki: "Wajik", tanya: "Cocok ketan manis legit khas Bugis?" },
      { nama: "Sanggara Balanda", harga: 20000, wiki: "Sanggara balanda", tanya: "Mau pisang goreng isi mentega kacang?" }
    ]
  };

  if (typeof menuData === "object") {
    for (const kelas of Object.keys(menuBugis)) {
      if (!Array.isArray(menuData[kelas])) menuData[kelas] = [];
      for (const item of menuBugis[kelas]) {
        const ada = menuData[kelas].find(
          (m) => m.nama.trim().toLowerCase() === item.nama.toLowerCase()
        );
        if (ada) {
          ada.daerah = "Bugis-Makassar";
          ada.wiki = item.wiki;
          ada.cariFoto = item.wiki;
        } else {
          menuData[kelas].push({
            nama: item.nama,
            daerah: "Bugis-Makassar",
            tanya: item.tanya,
            harga: item.harga,
            wiki: item.wiki,
            cariFoto: item.wiki,
            kategoriApi: kelas === "dessert" ? "Dessert" : "Beef"
          });
        }
      }
    }
  }

  async function ambilFotoJudulTepat(judul) {
    if (!judul) return "";
    const api =
      "https://wikipedia.org" +
      encodeURIComponent(judul) +
      "&redirects=1&prop=pageimages&piprop=thumbnail&pithumbsize=900&format=json&origin=*";
    try {
      const res = await fetch(api);
      if (!res.ok) return "";
      const data = await res.json();
      const pages = data.query && data.query.pages ? Object.values(data.query.pages) : [];
      for (const p of pages) {
        if (p.missing !== undefined) continue;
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

  const cariSebelumnya = window.cariGambarInternet;
  window.cariGambarInternet = async function (item) {
    if (item && item.wiki) {
      const tepat = await ambilFotoJudulTepat(item.wiki);
      if (tepat) return tepat;
    }
    if (typeof cariSebelumnya === "function") {
      return cariSebelumnya(item);
    }
    return "";
  };
})();

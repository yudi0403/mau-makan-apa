(function () {
  const daerahBaru = [
    { value: "Betawi", label: "Betawi (DKI Jakarta)" },
    { value: "Batak", label: "Batak (Sumatera Utara)" },
    { value: "Palembang", label: "Palembang (Sumatera Selatan)" },
    { value: "Banjar", label: "Banjar (Kalimantan Selatan)" },
    { value: "Papua-Maluku", label: "Papua & Maluku" }
  ];

  const regionSelect = document.getElementById("regionSelect");
  if (regionSelect) {
    for (const d of daerahBaru) {
      const sudahAda = Array.from(regionSelect.options).some((o) => o.value === d.value);
      if (!sudahAda) {
        const opt = document.createElement("option");
        opt.value = d.value;
        opt.textContent = d.label;
        regionSelect.appendChild(opt);
      }
    }
  }

  const menuTambahan = {
    sarapan: [
      { nama: "Nasi Uduk Semur Jengkol", daerah: "Betawi", tanya: "Pagi ini tim nasi gurih santan?", harga: 20000, cariFoto: "rice", kategoriApi: "Breakfast" },
      { nama: "Lontong Medan Tauco", daerah: "Batak", tanya: "Cocok lontong sayur bumbu tauco?", harga: 20000, cariFoto: "curry", kategoriApi: "Breakfast" },
      { nama: "Burgo Kuah Santan Ikan", daerah: "Palembang", tanya: "Mau sarapan lembut kuah ikan gurih?", harga: 15000, cariFoto: "soup", kategoriApi: "Breakfast" },
      { nama: "Lontong Orari Ikan Haruan", daerah: "Banjar", tanya: "Pengin sarapan khas Banjar pagi ini?", harga: 25000, cariFoto: "fish", kategoriApi: "Breakfast" },
      { nama: "Sagu Lempeng + Teh Hangat", daerah: "Papua-Maluku", tanya: "Mau sarapan renyah khas timur?", harga: 15000, cariFoto: "toast", kategoriApi: "Breakfast" },
      { nama: "Barongko Pisang Kukus", daerah: "Bugis-Makassar", tanya: "Pagi ini pengin manis lembut khas Bugis?", harga: 15000, cariFoto: "banana", kategoriApi: "Breakfast" }
    ],
    maksi: [
      { nama: "Soto Betawi Kuah Susu", daerah: "Betawi", tanya: "Siang ini cocok kuah daging gurih?", harga: 40000, cariFoto: "beef soup", kategoriApi: "Beef" },
      { nama: "Arsik Ikan Mas Andaliman", daerah: "Batak", tanya: "Lagi pengin ikan bumbu rempah getir?", harga: 50000, cariFoto: "fish", kategoriApi: "Seafood" },
      { nama: "Pindang Patin Palembang", daerah: "Palembang", tanya: "Cocok kuah asam pedas segar siang ini?", harga: 40000, cariFoto: "fish soup", kategoriApi: "Seafood" },
      { nama: "Soto Banjar Perkedel", daerah: "Banjar", tanya: "Mau soto wangi kayu manis hangat?", harga: 35000, cariFoto: "chicken soup", kategoriApi: "Chicken" },
      { nama: "Papeda Ikan Kuah Kuning", daerah: "Papua-Maluku", tanya: "Siang ini waktunya kuah kunyit segar?", harga: 45000, cariFoto: "fish", kategoriApi: "Seafood" },
      { nama: "Sop Saudara Pangkep", daerah: "Bugis-Makassar", tanya: "Cocok kuah daging hangat + perkedel?", harga: 35000, cariFoto: "beef soup", kategoriApi: "Beef" }
    ],
    maklam: [
      { nama: "Kerak Telor Ebi", daerah: "Betawi", tanya: "Malam ini pengin gurih kelapa sangrai?", harga: 25000, cariFoto: "omelette", kategoriApi: "Breakfast" },
      { nama: "Saksang / Daging Bumbu Andaliman", daerah: "Batak", tanya: "Cari bumbu rempah pekat malam ini?", harga: 55000, cariFoto: "stew", kategoriApi: "Beef" },
      { nama: "Pempek Kapal Selam Cuko", daerah: "Palembang", tanya: "Cocok gurih kenyal disiram cuko?", harga: 30000, cariFoto: "seafood", kategoriApi: "Seafood" },
      { nama: "Nasi Kuning Masak Habang", daerah: "Banjar", tanya: "Mau bumbu merah manis pedas malam ini?", harga: 30000, cariFoto: "spicy chicken", kategoriApi: "Chicken" },
      { nama: "Ikan Bakar Colo-Colo", daerah: "Papua-Maluku", tanya: "Pengin ikan bakar sambal segar?", harga: 55000, cariFoto: "grilled fish", kategoriApi: "Seafood" },
      { nama: "Mie Titi Makassar", daerah: "Bugis-Makassar", tanya: "Malam ini tim mie kering siram kental?", harga: 35000, cariFoto: "noodles", kategoriApi: "Chicken" }
    ],
    dessert: [
      { nama: "Es Selendang Mayang", daerah: "Betawi", tanya: "Butuh es kenyal santan gula merah?", harga: 15000, cariFoto: "pudding", kategoriApi: "Dessert" },
      { nama: "Ombus-Ombus Tepung Beras", daerah: "Batak", tanya: "Pengin kue hangat isi gula aren?", harga: 15000, cariFoto: "cake", kategoriApi: "Dessert" },
      { nama: "Es Kacang Merah Palembang", daerah: "Palembang", tanya: "Cocok es manis lembut pelepas penat?", harga: 20000, cariFoto: "ice cream", kategoriApi: "Dessert" },
      { nama: "Bingka Kentang Banjar", daerah: "Banjar", tanya: "Mau kue lembut legit wangi pandan?", harga: 25000, cariFoto: "tart", kategoriApi: "Dessert" },
      { nama: "Halua Kenari Manis", daerah: "Papua-Maluku", tanya: "Pengin camilan kacang kenari karamel?", harga: 25000, cariFoto: "dessert", kategoriApi: "Dessert" }
    ]
  };

  if (typeof menuData === "object") {
    for (const kelas of Object.keys(menuTambahan)) {
      if (!Array.isArray(menuData[kelas])) continue;
      for (const item of menuTambahan[kelas]) {
        const ada = menuData[kelas].some((m) => m.nama.toLowerCase() === item.nama.toLowerCase());
        if (!ada) menuData[kelas].push(item);
      }
    }
  }
})();

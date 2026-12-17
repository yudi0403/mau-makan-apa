const menuData = {
  sarapan: [
    { nama: "Songkolo Bagadang + Ikan Asin", daerah: "Bugis-Makassar", tanya: "Pagi ini pengin ketan hitam gurih?", harga: 15000, cariFoto: "rice", kategoriApi: "Breakfast" },
    { nama: "Lontong Sayur Padang", daerah: "Minang", tanya: "Cocok kuah santan nangka hangat?", harga: 20000, cariFoto: "curry", kategoriApi: "Breakfast" },
    { nama: "Gudeg Telur Krecek", daerah: "Jawa", tanya: "Lagi pengin sarapan manis gurih?", harga: 25000, cariFoto: "chicken", kategoriApi: "Breakfast" },
    { nama: "Kupat Tahu Bumbu Kacang", daerah: "Sunda", tanya: "Mau sarapan ringan berbumbu kacang?", harga: 15000, cariFoto: "tofu", kategoriApi: "Breakfast" },
    { nama: "Nasi Jinggo Sambal", daerah: "Bali", tanya: "Pengin porsi praktis tapi nendang?", harga: 15000, cariFoto: "rice", kategoriApi: "Breakfast" },
    { nama: "Tinutuan (Bubur Manado)", daerah: "Manado", tanya: "Butuh bubur sayur hangat pagi ini?", harga: 20000, cariFoto: "porridge", kategoriApi: "Breakfast" }
  ],
  maksi: [
    { nama: "Coto Makassar + Burasa", daerah: "Bugis-Makassar", tanya: "Siang ini cocok kuah rempah gurih?", harga: 40000, cariFoto: "beef soup", kategoriApi: "Beef" },
    { nama: "Pallubasa Spesial", daerah: "Bugis-Makassar", tanya: "Mau kuah kelapa sangrai hangat?", harga: 55000, cariFoto: "stew", kategoriApi: "Beef" },
    { nama: "Nasi Padang Rendang", daerah: "Minang", tanya: "Lapar berat dan butuh lauk lengkap?", harga: 35000, cariFoto: "rendang", kategoriApi: "Beef" },
    { nama: "Rawon Daging Surabaya", daerah: "Jawa", tanya: "Lagi pengin kuah kluwek segar?", harga: 40000, cariFoto: "beef", kategoriApi: "Beef" },
    { nama: "Nasi Timbel Ayam Goreng", daerah: "Sunda", tanya: "Cocok lalapan segar dan sambal terasi?", harga: 35000, cariFoto: "fried chicken", kategoriApi: "Chicken" },
    { nama: "Ayam Betutu Gilimanuk", daerah: "Bali", tanya: "Siang ini tim bumbu base genep?", harga: 55000, cariFoto: "chicken", kategoriApi: "Chicken" },
    { nama: "Cakalang Fufu Rabe Rica", daerah: "Manado", tanya: "Butuh ikan asap pedas biar melek?", harga: 45000, cariFoto: "fish", kategoriApi: "Seafood" }
  ],
  maklam: [
    { nama: "Konro Bakar", daerah: "Bugis-Makassar", tanya: "Malam ini pengin iga bakar smokey?", harga: 75000, cariFoto: "ribs", kategoriApi: "Beef" },
    { nama: "Sate Padang Kuah Kental", daerah: "Minang", tanya: "Cocok sate hangat berempah malam ini?", harga: 35000, cariFoto: "satay", kategoriApi: "Beef" },
    { nama: "Bakmi Jawa Godog", daerah: "Jawa", tanya: "Malam dingin paling pas yang berkuah?", harga: 25000, cariFoto: "noodles", kategoriApi: "Chicken" },
    { nama: "Empal Gentong", daerah: "Sunda", tanya: "Mau kuah santan hangat sebelum pulang?", harga: 40000, cariFoto: "soup", kategoriApi: "Beef" },
    { nama: "Sate Lilit Ikan Bali", daerah: "Bali", tanya: "Pengin sate wangi serai dan jeruk?", harga: 45000, cariFoto: "seafood", kategoriApi: "Seafood" },
    { nama: "Ayam Woku Belanga", daerah: "Manado", tanya: "Lagi pengin pedas wangi kemangi?", harga: 45000, cariFoto: "spicy chicken", kategoriApi: "Chicken" }
  ],
  dessert: [
    { nama: "Es Pisang Ijo", daerah: "Bugis-Makassar", tanya: "Butuh yang dingin dan manis sekarang?", harga: 25000, cariFoto: "pudding", kategoriApi: "Dessert" },
    { nama: "Pisang Epe Gula Merah", daerah: "Bugis-Makassar", tanya: "Pengin manis hangat khas malam?", harga: 15000, cariFoto: "banana", kategoriApi: "Dessert" },
    { nama: "Es Tebak Padang", daerah: "Minang", tanya: "Lagi pengin es campur segar?", harga: 20000, cariFoto: "ice cream", kategoriApi: "Dessert" },
    { nama: "Es Dawet Ayu", daerah: "Jawa", tanya: "Cocok manis santan dan gula jawa?", harga: 15000, cariFoto: "dessert", kategoriApi: "Dessert" },
    { nama: "Colenak Tape Bakar", daerah: "Sunda", tanya: "Mau camilan manis legit hangat?", harga: 20000, cariFoto: "cake", kategoriApi: "Dessert" },
    { nama: "Laklak Kelapa Gula Bali", daerah: "Bali", tanya: "Pengin jajanan pasar lembut manis?", harga: 15000, cariFoto: "pancake", kategoriApi: "Dessert" },
    { nama: "Klappertaart Panggang", daerah: "Manado", tanya: "Mood naik kalau makan kelapa lembut?", harga: 35000, cariFoto: "tart", kategoriApi: "Dessert" }
  ]
};
let kelasAktif = "sarapan";
let pilihanTerakhir = null;
const API_BASE = "https://www.themealdb.com/api/json/v1/1";
const WA_BASE = "https://wa.me/?text=";

const tabs = document.getElementById("tabs");
const regionSelect = document.getElementById("regionSelect");
const minBudgetSlider = document.getElementById("minBudgetSlider");
const maxBudgetSlider = document.getElementById("maxBudgetSlider");
const minBudgetValue = document.getElementById("minBudgetValue");
const maxBudgetValue = document.getElementById("maxBudgetValue");
const peopleInput = document.getElementById("peopleInput");
const foodImg = document.getElementById("foodImg");
const photoPlaceholder = document.getElementById("photoPlaceholder");
const questionEl = document.getElementById("question");
const foodNameEl = document.getElementById("foodName");
const priceInfoEl = document.getElementById("priceInfo");
const spinBtn = document.getElementById("spinBtn");
const randomApiBtn = document.getElementById("randomApiBtn");
const waBtn = document.getElementById("waBtn");

function formatRupiah(angka) {
  return "Rp" + angka.toLocaleString("id-ID");
}

function jumlahOrang() {
  const nilai = parseInt(peopleInput.value, 10);
  return Number.isNaN(nilai) || nilai < 1 ? 1 : nilai;
}

function perbaruiLabelBudget(sumber) {
  let minHarga = parseInt(minBudgetSlider.value, 10);
  let maxHarga = parseInt(maxBudgetSlider.value, 10);
  if (minHarga > maxHarga) {
    if (sumber === "min") {
      maxHarga = minHarga;
      maxBudgetSlider.value = String(maxHarga);
    } else {
      minHarga = maxHarga;
      minBudgetSlider.value = String(minHarga);
    }
  }
  minBudgetValue.textContent = formatRupiah(minHarga);
  maxBudgetValue.textContent = formatRupiah(maxHarga);
}

function perbaruiRingkasanHarga() {
  if (!pilihanTerakhir || pilihanTerakhir.harga === null) {
    priceInfoEl.textContent = pilihanTerakhir ? `Untuk ${jumlahOrang()} orang (harga menyesuaikan tempat)` : "";
    return;
  }
  const orang = jumlahOrang();
  priceInfoEl.textContent = `Khas ${pilihanTerakhir.daerah} • ${formatRupiah(pilihanTerakhir.harga)}/orang • Total ${orang} orang: ${formatRupiah(pilihanTerakhir.harga * orang)}`;
}

async function cariGambarInternet(item) {
  if (item.foto) return item.foto;
  try {
    const res = await fetch(`${API_BASE}/search.php?s=${encodeURIComponent(item.cariFoto)}`);
    const data = await res.json();
    if (data.meals && data.meals.length > 0) {
      return data.meals[Math.floor(Math.random() * data.meals.length)].strMealThumb;
    }
    const fb = await fetch(`${API_BASE}/filter.php?c=${encodeURIComponent(item.kategoriApi)}`);
    const fbData = await fb.json();
    if (fbData.meals && fbData.meals.length > 0) {
      return fbData.meals[Math.floor(Math.random() * fbData.meals.length)].strMealThumb;
    }
  } catch (e) {
    return "";
  }
  return "";
}

function tampilkanFoto(url, altText) {
  if (!url) {
    foodImg.hidden = true;
    photoPlaceholder.hidden = false;
    photoPlaceholder.textContent = "Foto belum termuat, cek koneksi internet ya.";
    return;
  }
  foodImg.src = url;
  foodImg.alt = altText;
  foodImg.hidden = false;
  photoPlaceholder.hidden = true;
}

tabs.addEventListener("click", (e) => {
  const tombol = e.target.closest(".tab");
  if (!tombol) return;
  document.querySelectorAll(".tab").forEach((el) => el.classList.remove("active"));
  tombol.classList.add("active");
  kelasAktif = tombol.dataset.kelas;
});

minBudgetSlider.addEventListener("input", () => perbaruiLabelBudget("min"));
maxBudgetSlider.addEventListener("input", () => perbaruiLabelBudget("max"));
peopleInput.addEventListener("input", perbaruiRingkasanHarga);

spinBtn.addEventListener("click", async () => {
  const daerah = regionSelect.value;
  const minHarga = parseInt(minBudgetSlider.value, 10);
  const maxHarga = parseInt(maxBudgetSlider.value, 10);
  const kandidat = menuData[kelasAktif].filter((m) => {
    const cocokDaerah = daerah === "semua" || m.daerah === daerah;
    return cocokDaerah && m.harga >= minHarga && m.harga <= maxHarga;
  });

  if (kandidat.length === 0) {
    questionEl.textContent = `Belum ada menu ${daerah === "semua" ? "" : "khas " + daerah + " "}di rentang harga ini.`;
    foodNameEl.textContent = "Ubah daerah atau lebarkan slider";
    priceInfoEl.textContent = "";
    waBtn.disabled = true;
    return;
  }

  const terpilih = kandidat[Math.floor(Math.random() * kandidat.length)];
  pilihanTerakhir = terpilih;
  questionEl.textContent = terpilih.tanya;
  foodNameEl.textContent = terpilih.nama;
  perbaruiRingkasanHarga();
  waBtn.disabled = false;
  foodImg.hidden = true;
  photoPlaceholder.hidden = false;
  photoPlaceholder.textContent = ""; photoPlaceholder.hidden = true;
  tampilkanFoto(await cariGambarInternet(terpilih), terpilih.nama);
});

randomApiBtn.addEventListener("click", async () => {
  foodImg.hidden = true;
  photoPlaceholder.hidden = false;
  photoPlaceholder.textContent = ""; photoPlaceholder.hidden = true;
  try {
    const res = await fetch(`${API_BASE}/random.php`);
    const data = await res.json();
    const meal = data.meals[0];
    pilihanTerakhir = { nama: meal.strMeal, daerah: meal.strArea || "Dunia", harga: null };
    questionEl.textContent = `Inspirasi ${meal.strArea || "dunia"} buat dicoba!`;
    foodNameEl.textContent = meal.strMeal;
    perbaruiRingkasanHarga();
    waBtn.disabled = false;
    tampilkanFoto(meal.strMealThumb, meal.strMeal);
  } catch (e) {
    tampilkanFoto("", "");
  }
});

waBtn.addEventListener("click", () => {
  if (!pilihanTerakhir) return;
  const orang = jumlahOrang();
  const info = pilihanTerakhir.harga
    ? ` (khas ${pilihanTerakhir.daerah}, estimasi ${formatRupiah(pilihanTerakhir.harga * orang)} untuk ${orang} orang)`
    : ` (untuk ${orang} orang)`;
  window.open(WA_BASE + encodeURIComponent(`Hasil acak ${kelasAktif}: ${pilihanTerakhir.nama}${info}. Gas makan ini?`), "_blank");
});

perbaruiLabelBudget("max");






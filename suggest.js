const GOOGLE_FORM_URL = "";
const KUNCI_USULAN = "menuUsulanPengunjung";

function ambilUsulanTersimpan() {
  try {
    const raw = localStorage.getItem(KUNCI_USULAN);
    return raw ? JSON.parse(raw) : [];
  } catch (e) {
    return [];
  }
}

function masukkanKeMenuData(item) {
  if (!menuData[item.kelas]) return;
  const sudahAda = menuData[item.kelas].some(
    (m) => m.nama.toLowerCase() === item.nama.toLowerCase()
  );
  if (sudahAda) return;
  menuData[item.kelas].push({
    nama: item.nama,
    daerah: item.daerah,
    tanya: item.tanya || `Usulan pengunjung khas ${item.daerah}, mau coba?`,
    harga: item.harga,
    cariFoto: item.cariFoto || item.nama,
    kategoriApi: item.kelas === "dessert" ? "Dessert" : "Beef",
    foto: item.foto || ""
  });
}

ambilUsulanTersimpan().forEach(masukkanKeMenuData);

const appContainer = document.querySelector(".app");
if (appContainer && !document.getElementById("suggestBox")) {
  const box = document.createElement("details");
  box.id = "suggestBox";
  box.className = "suggest-box";
  box.innerHTML = `
    <summary>Usulkan Menu Baru</summary>
    <form id="suggestForm" class="suggest-form">
      <select id="sKelas" required>
        <option value="sarapan">Sarapan</option>
        <option value="maksi" selected>Maksi</option>
        <option value="maklam">Maklam</option>
        <option value="dessert">Dessert</option>
      </select>
      <input id="sNama" type="text" placeholder="Nama makanan (mis. Sop Konro)" required />
      <select id="sDaerah">
        <option value="Bugis-Makassar">Bugis-Makassar</option>
        <option value="Minang">Minang</option>
        <option value="Jawa">Jawa</option>
        <option value="Sunda">Sunda</option>
        <option value="Bali">Bali</option>
        <option value="Manado">Manado</option>
        <option value="Nusantara">Daerah lainnya</option>
      </select>
      <input id="sHarga" type="number" min="5000" max="10000000" step="5000" value="30000" placeholder="Estimasi harga per orang" required />
      <input id="sFoto" type="url" placeholder="Link foto makanan (opsional)" />
      <button type="submit" class="btn-primary">Simpan ke Daftar Acak</button>
      <button type="button" id="sSendBtn" class="btn-ghost">Kirim Usulan ke Pengelola</button>
      <p id="sStatus" class="suggest-status"></p>
    </form>
  `;
  appContainer.appendChild(box);

  const form = document.getElementById("suggestForm");
  const statusEl = document.getElementById("sStatus");
  const sendBtn = document.getElementById("sSendBtn");

  function bacaInputForm() {
    const hargaRaw = parseInt(document.getElementById("sHarga").value, 10) || 30000;
    const hargaBulat = Math.max(5000, Math.round(hargaRaw / 5000) * 5000);
    return {
      kelas: document.getElementById("sKelas").value,
      nama: document.getElementById("sNama").value.trim(),
      daerah: document.getElementById("sDaerah").value,
      harga: hargaBulat,
      foto: document.getElementById("sFoto").value.trim()
    };
  }

  form.addEventListener("submit", (e) => {
    e.preventDefault();
    const item = bacaInputForm();
    if (!item.nama) return;
    masukkanKeMenuData(item);
    const daftar = ambilUsulanTersimpan();
    daftar.push(item);
    try {
      localStorage.setItem(KUNCI_USULAN, JSON.stringify(daftar));
    } catch (err) {
      // Abaikan jika penyimpanan browser dibatasi
    }
    statusEl.textContent = `"${item.nama}" ditambahkan ke kelas ${item.kelas}!`;
    form.reset();
    document.getElementById("sHarga").value = "30000";
  });

  sendBtn.addEventListener("click", () => {
    const item = bacaInputForm();
    if (!item.nama) {
      statusEl.textContent = "Isi nama makanannya dulu sebelum dikirim.";
      return;
    }
    if (GOOGLE_FORM_URL.startsWith("http")) {
      window.open(GOOGLE_FORM_URL, "_blank");
      return;
    }
    const pesan = `Usulan menu baru Mau Makan Apa:%0A- Kelas: ${encodeURIComponent(item.kelas)}%0A- Nama: ${encodeURIComponent(item.nama)}%0A- Daerah: ${encodeURIComponent(item.daerah)}%0A- Harga: Rp${item.harga.toLocaleString("id-ID")}/orang`;
    window.open("https://wa.me/?text=" + pesan, "_blank");
  });
}


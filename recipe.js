(function () {
  const infoBox = document.querySelector(".info-box");
  if (!infoBox || document.getElementById("recipeBtn")) return;

  const btn = document.createElement("button");
  btn.id = "recipeBtn";
  btn.type = "button";
  btn.className = "recipe-trigger";
  btn.textContent = "Lihat Resep";
  infoBox.appendChild(btn);

  const modal = document.createElement("div");
  modal.id = "recipeModal";
  modal.className = "recipe-modal";
  modal.hidden = true;
  modal.innerHTML = `
    <div class="recipe-card">
      <div class="recipe-head">
        <h3 id="recipeTitle">Informasi Resep</h3>
        <button id="recipeClose" type="button" class="recipe-close">Tutup</button>
      </div>
      <div id="recipeBody"></div>
    </div>
  `;
  document.body.appendChild(modal);

  const titleEl = document.getElementById("recipeTitle");
  const bodyEl = document.getElementById("recipeBody");
  document.getElementById("recipeClose").addEventListener("click", () => {
    modal.hidden = true;
  });
  modal.addEventListener("click", (e) => {
    if (e.target === modal) modal.hidden = true;
  });

  function ambilBahanMealDb(meal) {
    const hasil = [];
    for (let i = 1; i <= 20; i += 1) {
      const bahan = (meal["strIngredient" + i] || "").trim();
      const takaran = (meal["strMeasure" + i] || "").trim();
      if (bahan) hasil.push(takaran ? `${takaran} ${bahan}` : bahan);
    }
    return hasil;
  }

  async function cariWikipedia(lang, kataKunci) {
    const host = lang + ".wikipedia.org";
    const apiUrl = "https://" + host + "/w/api.php?action=query&generator=search&gsrsearch=" +
      encodeURIComponent(kataKunci) +
      "&gsrlimit=1&prop=extracts&exintro=1&explaintext=1&format=json&origin=*";
    try {
      const res = await fetch(apiUrl);
      if (!res.ok) return null;
      const data = await res.json();
      const pages = data.query && data.query.pages ? Object.values(data.query.pages) : [];
      if (pages.length === 0 || !pages[0].extract) return null;
      return {
        judul: pages[0].title,
        ringkasan: pages[0].extract.trim(),
        tautan: "https://" + host + "/wiki/" + encodeURIComponent(pages[0].title.replace(/\s+/g, "_")),
        bahasa: lang === "id" ? "Wikipedia Indonesia" : "Wikipedia Inggris"
      };
    } catch (e) {
      return null;
    }
  }

  async function cariMealDb(kataKunci) {
    const host = "www.themealdb.com";
    const apiUrl = "https://" + host + "/api/json/v1/1/search.php?s=" + encodeURIComponent(kataKunci);
    try {
      const res = await fetch(apiUrl);
      if (!res.ok) return null;
      const data = await res.json();
      return data.meals && data.meals.length > 0 ? data.meals[0] : null;
    } catch (e) {
      return null;
    }
  }

  btn.addEventListener("click", async () => {
    const nama = (typeof pilihanTerakhir === "object" && pilihanTerakhir && pilihanTerakhir.nama) || "";
    if (!nama) {
      titleEl.textContent = "Belum ada makanan dipilih";
      bodyEl.innerHTML = `<p class="recipe-steps">Klik tombol Acak Pilihan atau Kejutan Foto Global dulu ya.</p>`;
      modal.hidden = false;
      return;
    }

    titleEl.textContent = "Resep: " + nama;
    bodyEl.innerHTML = `<p class="recipe-steps">Mencari resep & info bahan otomatis di internet...</p>`;
    modal.hidden = false;

    const kataPendek = nama.split("+")[0].replace(/\(.*?\)/g, "").trim();
    const kataApi = (pilihanTerakhir && pilihanTerakhir.cariFoto) || kataPendek;
    const qId = encodeURIComponent("resep " + kataPendek);
    const linkGoogle = "https://www.google.com/search?q=" + qId;
    const linkYoutube = "https://www.youtube.com/results?search_query=" + qId;

    const [meal, wikiId, wikiEn] = await Promise.all([
      cariMealDb(kataPendek),
      cariWikipedia("id", kataPendek + " makanan"),
      cariWikipedia("en", kataApi + " dish recipe")
    ]);

    const mealCadangan = meal || (kataApi !== kataPendek ? await cariMealDb(kataApi) : null);
    const bagian = [];

    if (wikiId) {
      bagian.push(`
        <p class="recipe-steps"><strong>Info &amp; bahan khas (${wikiId.bahasa} — ${wikiId.judul}):</strong><br>${wikiId.ringkasan}</p>
      `);
    } else if (wikiEn) {
      bagian.push(`
        <p class="recipe-steps"><strong>Info &amp; bahan khas (${wikiEn.bahasa} — ${wikiEn.judul}):</strong><br>${wikiEn.ringkasan}</p>
      `);
    }

    if (mealCadangan) {
      const bahanList = ambilBahanMealDb(mealCadangan).map((b) => `<li>${b}</li>`).join("");
      bagian.push(`
        <p class="recipe-steps"><strong>Takaran &amp; langkah (${mealCadangan.strMeal} — ${mealCadangan.strArea || "Umum"}):</strong></p>
        <ul class="recipe-list">${bahanList}</ul>
        <p class="recipe-steps">${mealCadangan.strInstructions || "-"}</p>
      `);
    }

    if (bagian.length === 0) {
      bagian.push(`
        <p class="recipe-steps">Belum ditemukan ringkasan otomatis untuk <strong>${nama}</strong>. Gunakan tombol di bawah untuk langsung membuka resep lengkapnya.</p>
      `);
    }

    const tautanWiki = wikiId
      ? `<a href="${wikiId.tautan}" target="_blank" rel="noopener">Baca Artikel Lengkap</a>`
      : "";

    bagian.push(`
      <div class="recipe-links">
        ${tautanWiki}
        <a href="${linkGoogle}" target="_blank" rel="noopener">Cari Resep Bahasa Indonesia</a>
        <a href="${linkYoutube}" target="_blank" rel="noopener">Tonton Video Masak</a>
      </div>
    `);

    bodyEl.innerHTML = bagian.join("");
  });
})();

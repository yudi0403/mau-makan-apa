(function () {
  if (typeof menuData !== "object") return;
  fetch("menu-auto.json?t=" + Date.now())
    .then((res) => (res.ok ? res.json() : null))
    .then((data) => {
      if (!data || !data.menu) return;
      for (const kelas of Object.keys(data.menu)) {
        if (!Array.isArray(menuData[kelas]) || !Array.isArray(data.menu[kelas])) continue;
        for (const item of data.menu[kelas]) {
          const ada = menuData[kelas].some(
            (m) => m.nama.toLowerCase() === (item.nama || "").toLowerCase()
          );
          if (!ada && item.nama) menuData[kelas].push(item);
        }
      }
    })
    .catch(() => {
      // Aman diabaikan sebelum menu-auto.json pertama kali dibuat oleh Actions
    });
})();

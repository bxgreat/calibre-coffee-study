/*
  Halaman Roastery: daftar biji dari CALIBRE.biji (diisi pemilik; kosong = penjelasan) dan seduhan manual dari katalog menu.
  Tidak ada data biji yang dikarang: yang tampil hanya yang tertulis di sumber atau diisi pemilik.
*/
(function () {
  "use strict";
  const { $, esc } = window.UI || {};
  const D = window.CALIBRE, M = window.CALIBRE_MENU;
  if (!$ || !D) return;
  const biji = Array.isArray(D.biji) ? D.biji : [];
  const ul = $("[data-biji]"), kosong = $("[data-biji-kosong]");
  if (ul && biji.length) {
    ul.innerHTML = biji.map((b) => `<li><strong>${esc(b.nama || "")}</strong><span>${[b.asal, b.proses, b.sangrai].filter(Boolean).map(esc).join(", ")}</span>${b.catatan ? `<span>${esc(b.catatan)}</span>` : ""}</li>`).join("");
    ul.hidden = false;
    if (kosong) kosong.hidden = true;
  }
  const lm = $("[data-roast-menu]");
  if (lm && M && M.items) {
    const ids = ["manual-brew-single-origin", "black-coffee-pourover", "aeropress", "french-press", "kopi-tubruk"];
    lm.innerHTML = ids.map((id) => M.items.find((i) => i.id === id)).filter(Boolean).map((i) => {
      const st = M.status[i.status] || {};
      return `<li><a href="#m/${esc(i.id)}"><strong>${esc(i.nama)}</strong><span>${esc(st.singkat || "")}</span></a></li>`;
    }).join("");
  }
})();

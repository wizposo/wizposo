/* ============================================================
   WIZ Cabang — aplikasi donatur & portal fundraiser
   ============================================================ */
"use strict";

/* ---------- Ikon ---------- */
const ICONS = {
  dots:'<path d="M4 6h16"/><path d="M4 12h16"/><path d="M4 18h16"/>',
  download:'<path d="M4 17v2a2 2 0 0 0 2 2h12a2 2 0 0 0 2 -2v-2"/><path d="M7 11l5 5l5 -5"/><path d="M12 4l0 12"/>',
  home:'<path d="M5 12l-2 0l9 -9l9 9l-2 0"/><path d="M5 12v7a2 2 0 0 0 2 2h10a2 2 0 0 0 2 -2v-7"/><path d="M9 21v-6a2 2 0 0 1 2 -2h2a2 2 0 0 1 2 2v6"/>',
  grid:'<path d="M4 4h6v6h-6z"/><path d="M14 4h6v6h-6z"/><path d="M4 14h6v6h-6z"/><path d="M14 14h6v6h-6z"/>',
  calc:'<path d="M4 5a2 2 0 0 1 2 -2h12a2 2 0 0 1 2 2v14a2 2 0 0 1 -2 2h-12a2 2 0 0 1 -2 -2z"/><path d="M8 8a1 1 0 0 1 1 -1h6a1 1 0 0 1 1 1v1a1 1 0 0 1 -1 1h-6a1 1 0 0 1 -1 -1z"/><path d="M8 14v.01"/><path d="M12 14v.01"/><path d="M16 14v.01"/><path d="M8 17v.01"/><path d="M12 17v.01"/><path d="M16 17v.01"/>',
  heart:'<path d="M19.5 12.572l-7.5 7.428l-7.5 -7.428a5 5 0 1 1 7.5 -6.566a5 5 0 1 1 7.5 6.572"/>',
  clock:'<path d="M3 12a9 9 0 1 0 18 0a9 9 0 1 0 -18 0"/><path d="M12 7v5l3 3"/>',
  wa:'<path d="M3 21l1.65 -3.8a9 9 0 1 1 3.4 2.9l-5.05 .9"/><path d="M9 10a.5 .5 0 0 0 1 0v-1a.5 .5 0 0 0 -1 0v1a5 5 0 0 0 5 5h1a.5 .5 0 0 0 0 -1h-1a.5 .5 0 0 0 0 1"/>',
  user:'<path d="M8 7a4 4 0 1 0 8 0a4 4 0 0 0 -8 0"/><path d="M6 21v-2a4 4 0 0 1 4 -4h4a4 4 0 0 1 4 4v2"/>',
  scale:'<path d="M7 20l10 0"/><path d="M6 6l6 -1l6 1"/><path d="M12 3l0 17"/><path d="M9 12l-3 -6l-3 6a3 3 0 0 0 6 0"/><path d="M21 12l-3 -6l-3 6a3 3 0 0 0 6 0"/>',
  heartbeat:'<path d="M19.5 13.572l-7.5 7.428l-2.896 -2.868m-6.117 -8.104a5 5 0 0 1 9.013 -3.022a5 5 0 1 1 7.5 6.572"/><path d="M3 13h2l2 3l2 -6l1 3h3"/>',
  school:'<path d="M22 9l-10 -4l-10 4l10 4l10 -4v6"/><path d="M6 10.6v5.4a6 3 0 0 0 12 0v-5.4"/>',
  store:'<path d="M3 21l18 0"/><path d="M3 7v1a3 3 0 0 0 6 0v-1m0 1a3 3 0 0 0 6 0v-1m0 1a3 3 0 0 0 6 0v-1h-18l2 -4h14l2 4"/><path d="M5 21l0 -10.15"/><path d="M19 21l0 -10.15"/><path d="M9 21v-4a2 2 0 0 1 2 -2h2a2 2 0 0 1 2 2v4"/>',
  moon:'<path d="M12 3c.132 0 .263 0 .393 0a7.5 7.5 0 0 0 7.92 12.446a9 9 0 1 1 -8.313 -12.454z"/>',
  hands:'<path d="M11 14l2 2a1 1 0 0 0 3 -3l-3 -3a1 1 0 0 0 -3 0"/><path d="M8 11l3 3"/><path d="M3 12l3.5 -3.5a2.12 2.12 0 0 1 3 0"/><path d="M21 12l-3.5 3.5"/><path d="M14 7l2 2"/><path d="M10 4l-3.5 3.5"/><path d="M13.5 4.5l3 -3"/><path d="M7 21l3 -3"/>',
  calendar:'<path d="M4 7a2 2 0 0 1 2 -2h12a2 2 0 0 1 2 2v12a2 2 0 0 1 -2 2h-12a2 2 0 0 1 -2 -2v-12z"/><path d="M16 3v4"/><path d="M8 3v4"/><path d="M4 11h16"/><path d="M11 15h1"/><path d="M12 15v3"/>',
  bowl:'<path d="M4 11h16a1 1 0 0 1 1 1v.5c0 1.5 -2.517 5.573 -4 6.5v1a1 1 0 0 1 -1 1h-8a1 1 0 0 1 -1 -1v-1c-1.687 -1.054 -4 -5 -4 -6.5v-.5a1 1 0 0 1 1 -1z"/><path d="M12 4a2.4 2.4 0 0 0 -1 2a2.4 2.4 0 0 0 1 2"/><path d="M16 4a2.4 2.4 0 0 0 -1 2a2.4 2.4 0 0 0 1 2"/><path d="M8 4a2.4 2.4 0 0 0 -1 2a2.4 2.4 0 0 0 1 2"/>',
  mosque:'<path d="M12 3c-3 2 -5 4 -5 7h10c0 -3 -2 -5 -5 -7z"/><path d="M5 21v-11"/><path d="M19 21v-11"/><path d="M3 21h18"/><path d="M10 21v-4a2 2 0 0 1 4 0v4"/>',
  ambulance:'<path d="M5 17a2 2 0 1 0 4 0a2 2 0 1 0 -4 0"/><path d="M15 17a2 2 0 1 0 4 0a2 2 0 1 0 -4 0"/><path d="M5 17h-2v-11a1 1 0 0 1 1 -1h9v12m-4 0h6m4 0h2v-6h-8m0 -5h5l3 5"/><path d="M6 10h4m-2 -2v4"/>',
  coins:'<path d="M9 14c0 1.657 2.686 3 6 3s6 -1.343 6 -3s-2.686 -3 -6 -3s-6 1.343 -6 3z"/><path d="M9 14v4c0 1.656 2.686 3 6 3s6 -1.344 6 -3v-4"/><path d="M3 6c0 1.072 1.144 2.062 3 2.598s4.144 .536 6 0c1.856 -.536 3 -1.526 3 -2.598c0 -1.072 -1.144 -2.062 -3 -2.598s-4.144 -.536 -6 0c-1.856 .536 -3 1.526 -3 2.598z"/><path d="M3 6v10c0 .888 .772 1.45 2 2"/><path d="M3 11c0 .888 .772 1.45 2 2"/>',
  truck:'<path d="M5 17a2 2 0 1 0 4 0a2 2 0 1 0 -4 0"/><path d="M15 17a2 2 0 1 0 4 0a2 2 0 1 0 -4 0"/><path d="M5 17h-2v-11a1 1 0 0 1 1 -1h9v12m-4 0h6m4 0h2v-6h-8m0 -5h5l3 5"/>',
  chev:'<path d="M9 6l6 6l-6 6"/>', back:'<path d="M15 6l-6 6l6 6"/>', x:'<path d="M18 6l-12 12"/><path d="M6 6l12 12"/>', check:'<path d="M5 12l5 5l10 -10"/>',
  copy:'<path d="M8 10a2 2 0 0 1 2 -2h8a2 2 0 0 1 2 2v8a2 2 0 0 1 -2 2h-8a2 2 0 0 1 -2 -2z"/><path d="M16 8v-2a2 2 0 0 0 -2 -2h-8a2 2 0 0 0 -2 2v8a2 2 0 0 0 2 2h2"/>',
  shield:'<path d="M12 3a12 12 0 0 0 8.5 3a12 12 0 0 1 -8.5 15a12 12 0 0 1 -8.5 -15a12 12 0 0 0 8.5 -3"/><path d="M9 12l2 2l4 -4"/>',
  file:'<path d="M14 3v4a1 1 0 0 0 1 1h4"/><path d="M17 21h-10a2 2 0 0 1 -2 -2v-14a2 2 0 0 1 2 -2h7l5 5v11a2 2 0 0 1 -2 2z"/><path d="M9 17h6"/><path d="M9 13h6"/>',
  share:'<path d="M3 12a3 3 0 1 0 6 0a3 3 0 1 0 -6 0"/><path d="M15 6a3 3 0 1 0 6 0a3 3 0 1 0 -6 0"/><path d="M15 18a3 3 0 1 0 6 0a3 3 0 1 0 -6 0"/><path d="M8.7 10.7l6.6 -3.4"/><path d="M8.7 13.3l6.6 3.4"/>',
  repeat:'<path d="M4 12v-3a3 3 0 0 1 3 -3h13m-3 -3l3 3l-3 3"/><path d="M20 12v3a3 3 0 0 1 -3 3h-13m3 3l-3 -3l3 -3"/>',
  box:'<path d="M12 3l8 4.5l0 9l-8 4.5l-8 -4.5l0 -9l8 -4.5"/><path d="M12 12l8 -4.5"/><path d="M12 12l0 9"/><path d="M12 12l-8 -4.5"/>',
  info:'<path d="M3 12a9 9 0 1 0 18 0a9 9 0 1 0 -18 0"/><path d="M12 9h.01"/><path d="M11 12h1v4h1"/>',
  wallet:'<path d="M17 8v-3a1 1 0 0 0 -1 -1h-10a2 2 0 0 0 0 4h12a1 1 0 0 1 1 1v3m0 4v3a1 1 0 0 1 -1 1h-12a2 2 0 0 1 -2 -2v-12"/><path d="M20 12v4h-4a2 2 0 0 1 0 -4h4"/>',
  bolt:'<path d="M13 3l0 7l6 0l-8 11l0 -7l-6 0l8 -11"/>',
  bank:'<path d="M3 21l18 0"/><path d="M3 10l18 0"/><path d="M5 6l7 -3l7 3"/><path d="M4 10l0 11"/><path d="M20 10l0 11"/><path d="M8 14l0 3"/><path d="M12 14l0 3"/><path d="M16 14l0 3"/>',
  qr:'<path d="M4 5a1 1 0 0 1 1 -1h4a1 1 0 0 1 1 1v4a1 1 0 0 1 -1 1h-4a1 1 0 0 1 -1 -1z"/><path d="M14 5a1 1 0 0 1 1 -1h4a1 1 0 0 1 1 1v4a1 1 0 0 1 -1 1h-4a1 1 0 0 1 -1 -1z"/><path d="M4 15a1 1 0 0 1 1 -1h4a1 1 0 0 1 1 1v4a1 1 0 0 1 -1 1h-4a1 1 0 0 1 -1 -1z"/><path d="M14 14h3"/><path d="M14 14v3"/><path d="M14 20h3"/><path d="M17 17h3"/><path d="M20 17v3"/>',
  trophy:'<path d="M8 21l8 0"/><path d="M12 17l0 4"/><path d="M7 4l10 0"/><path d="M17 4v8a5 5 0 0 1 -10 0v-8"/><path d="M5 9m-2 0a2 2 0 1 0 4 0a2 2 0 1 0 -4 0"/><path d="M19 9m-2 0a2 2 0 1 0 4 0a2 2 0 1 0 -4 0"/>',
  link:'<path d="M9 15l6 -6"/><path d="M11 6l.463 -.536a5 5 0 0 1 7.071 7.072l-.534 .464"/><path d="M13 18l-.397 .534a5.068 5.068 0 0 1 -7.127 0a4.972 4.972 0 0 1 0 -7.071l.524 -.463"/>',
  upload:'<path d="M4 17v2a2 2 0 0 0 2 2h12a2 2 0 0 0 2 -2v-2"/><path d="M7 9l5 -5l5 5"/><path d="M12 4l0 12"/>',
  news:'<path d="M16 6h3a1 1 0 0 1 1 1v11a2 2 0 0 1 -4 0v-13a1 1 0 0 0 -1 -1h-10a1 1 0 0 0 -1 1v12a3 3 0 0 0 3 3h11"/><path d="M8 8l4 0"/><path d="M8 12l4 0"/><path d="M8 16l4 0"/>',
  play:'<path d="M7 4v16l13 -8z"/>',
  logout:'<path d="M14 8v-2a2 2 0 0 0 -2 -2h-7a2 2 0 0 0 -2 2v12a2 2 0 0 0 2 2h7a2 2 0 0 0 2 -2v-2"/><path d="M9 12h12l-3 -3"/><path d="M18 15l3 -3"/>',
};
const ic = (n, s = 22) => `<svg class="ic" viewBox="0 0 24 24" style="width:${s}px;height:${s}px" aria-hidden="true">${ICONS[n] || ICONS.heart}</svg>`;
const KAT = { Zakat: ["#046B5C", "#E6F2EF"], Infak: ["#B9640A", "#FEF2E3"], Sedekah: ["#B9640A", "#FEF2E3"], Kesehatan: ["#B83227", "#FCEBE9"], Pendidikan: ["#2563A8", "#E7F0FA"],
  Ekonomi: ["#7A5A12", "#F7F0DE"], Dakwah: ["#046B5C", "#E6F2EF"], Kemanusiaan: ["#9A4A0A", "#FCEFE3"], Fidyah: ["#5B4BA8", "#EEEBFA"], Pembangunan: ["#2F6B3A", "#E6F2E8"] };
const kc = (c) => KAT[c?.kategori] || ["#046B5C", "#E6F2EF"];

/* ---------- Util ---------- */
const $ = (s) => document.querySelector(s);
const $$ = (s) => [...document.querySelectorAll(s)];
const rp = (n) => "Rp" + Math.round(n || 0).toLocaleString("id-ID");
const rpk = (n) => n >= 1e9 ? "Rp" + (n / 1e9).toLocaleString("id-ID", { maximumFractionDigits: 1 }) + " M" : n >= 1e6 ? "Rp" + (n / 1e6).toLocaleString("id-ID", { maximumFractionDigits: 1 }) + " jt" : rp(n);
const num = (v) => { const n = parseInt(String(v).replace(/[^\d]/g, ""), 10); return isNaN(n) ? 0 : n; };
const esc = (s) => String(s ?? "").replace(/[&<>"']/g, (c) => ({ "&": "&amp;", "<": "&lt;", ">": "&gt;", '"': "&quot;", "'": "&#39;" }[c]));
const cleanWA = (v) => String(v || "").replace(/\D/g, "").replace(/^62/, "").replace(/^0/, "");
const fmtWA = (no) => (no ? "+" + String(no).replace(/^(\d{2})(\d{3})(\d{4})(\d+)$/, "$1 $2-$3-$4") : "belum diatur");
// Nomor admin untuk donatur: call center bila diisi, kalau tidak nomor WA admin
const waAdmin = () => String(CFG.call_center || CFG.wa_admin || "").replace(/\D/g, "").replace(/^0/, "62");
const waTampil = (n) => { const s = String(n || "").replace(/^62/, "0"); return s.replace(/^(\d{4})(\d{4})(\d+)$/, "$1-$2-$3"); };
const kontakAdmin = (teks) => waAdmin() ? `<a class="kontak-admin" href="${waLink(waAdmin(), teks)}" target="_blank" rel="noopener">${ic("wa", 20)}<span><b>Hubungi admin WIZ</b><small>${waTampil(waAdmin())} · tanya atau kirim bukti lewat WhatsApp</small></span>${ic("chev")}</a>` : "";
const waLink = (no, text) => `https://wa.me/${no || ""}?text=${encodeURIComponent(text)}`;
const tgl = (s, opt = { day: "numeric", month: "short", year: "numeric" }) => { if (!s) return ""; const d = new Date(String(s).replace(" ", "T") + (String(s).includes("Z") ? "" : "Z")); return opt.timeStyle ? d.toLocaleString("id-ID", opt) : d.toLocaleDateString("id-ID", opt); };
const ago = (s) => {
  const d = (Date.now() - new Date(String(s).replace(" ", "T") + "Z")) / 1000;
  if (d < 60) return "baru saja"; if (d < 3600) return Math.floor(d / 60) + " menit lalu"; if (d < 86400) return Math.floor(d / 3600) + " jam lalu";
  return Math.floor(d / 86400) + " hari lalu";
};
const store = {
  get(k, d) { try { const v = localStorage.getItem("wizc_" + k); return v ? JSON.parse(v) : d; } catch { return d; } },
  set(k, v) { try { localStorage.setItem("wizc_" + k, JSON.stringify(v)); } catch {} },
};
function toast(m) { const t = $("#toast"); t.textContent = m; t.classList.add("show"); clearTimeout(toast._t); toast._t = setTimeout(() => t.classList.remove("show"), 2600); }
function copy(text, label) {
  const done = () => toast(label + " disalin");
  const fb = () => { const a = document.createElement("textarea"); a.value = text; document.body.appendChild(a); a.select(); try { document.execCommand("copy"); done(); } catch { toast("Tekan lama untuk menyalin"); } a.remove(); };
  try { navigator.clipboard.writeText(text).then(done, fb); } catch { fb(); }
}
function fmtInput(el) { el.addEventListener("input", () => { const n = num(el.value); el.value = n ? n.toLocaleString("id-ID") : ""; }); }
async function api(path, opt = {}) {
  const r = await fetch("/api/" + path, { method: opt.method || "GET", headers: opt.body ? { "content-type": "application/json" } : {}, body: opt.body ? JSON.stringify(opt.body) : undefined, credentials: "same-origin" });
  const data = await r.json().catch(() => ({}));
  if (!r.ok) throw Object.assign(new Error(data.error || "Gagal terhubung ke server."), { status: r.status });
  return data;
}
function story(t) { return esc(t || "").split(/\n{2,}/).map((p) => `<p>${p.replace(/\*\*(.+?)\*\*/g, "<b>$1</b>").replace(/\n/g, "<br>")}</p>`).join(""); }
// Baca foto dari HP: createImageBitmap (ikut orientasi kamera, hemat memori), cadangan <img>
async function bacaGambar(file) {
  if (window.createImageBitmap) { try { return await createImageBitmap(file, { imageOrientation: "from-image" }); } catch {} }
  return new Promise((ok, no) => { const i = new Image(); i.onload = () => ok(i); i.onerror = () => no(new Error("baca")); i.src = URL.createObjectURL(file); });
}
const fileDataURL = (f) => new Promise((ok, no) => { const r = new FileReader(); r.onload = () => ok(r.result); r.onerror = () => no(new Error("File tidak bisa dibaca.")); r.readAsDataURL(f); });
// Perkecil foto sampai di bawah batas (karakter base64). Dicoba WebP, lalu JPEG, lalu ukuran diperkecil bertahap.
async function resizeImage(file, max = 1200, batas = 850000) {
  if (!file) throw new Error("Pilih foto terlebih dahulu.");
  if (file.type && !/^image\//.test(file.type)) throw new Error("File harus berupa gambar (foto atau tangkapan layar), bukan PDF/dokumen.");
  let img;
  try { img = await bacaGambar(file); } catch {
    if (/^image\/(jpeg|png|webp)$/.test(file.type) && file.size * 1.37 < batas) return fileDataURL(file);
    throw new Error(/hei[cf]/i.test((file.type || "") + file.name)
      ? "Format foto HEIC belum didukung browser ini. Kirim tangkapan layar (screenshot) bukti transfer saja."
      : "Foto tidak bisa dibaca. Coba kirim tangkapan layar (screenshot) bukti transfer.");
  }
  let s = Math.min(1, max / Math.max(img.width, img.height));
  for (let coba = 0; coba < 5; coba++) {
    const c = document.createElement("canvas");
    c.width = Math.max(1, Math.round(img.width * s)); c.height = Math.max(1, Math.round(img.height * s));
    const g = c.getContext("2d"); g.fillStyle = "#fff"; g.fillRect(0, 0, c.width, c.height); g.drawImage(img, 0, 0, c.width, c.height);
    let fmt = "image/webp", q = 0.8, out = c.toDataURL(fmt, q);
    if (!out.startsWith("data:image/webp")) { fmt = "image/jpeg"; out = c.toDataURL(fmt, q); }
    while (out.length > batas && q > 0.45) { q -= 0.1; out = c.toDataURL(fmt, q); }
    if (out.length <= batas && out.length > 100) { img.close?.(); return out; }
    s *= 0.72;
  }
  img.close?.();
  throw new Error("Foto terlalu besar untuk diunggah. Kirim tangkapan layar (screenshot) bukti transfer.");
}
// Unggah bukti transfer: tampilkan proses, coba ulang sekali, catat penyebab bila gagal, tawarkan jalan keluar
const tidur = (ms) => new Promise((r) => setTimeout(r, ms));
async function unggahBukti(id, file, selesai, base = `public/donations/${id}`) {
  const box = $(".upload.wajib"), err = $("#bukti_err");
  const status = (t) => { if (box) box.querySelector("b").textContent = t; };
  if (err) err.hidden = true;
  box?.classList.add("proses");
  let gambar, salah = null;
  try { status("Memproses foto…"); gambar = await resizeImage(file, 1280, 420000); }
  catch (e) { salah = e.message; }
  if (gambar) {
    for (let k = 0; k < 2; k++) {
      try {
        status(k ? "Mencoba lagi…" : "Mengunggah… jangan tutup halaman ini");
        const ctl = new AbortController(), t = setTimeout(() => ctl.abort(), 60000);
        const r = await fetch(`/api/${base}/bukti`, { method: "POST", headers: { "content-type": "application/json" }, body: JSON.stringify({ gambar }), signal: ctl.signal });
        clearTimeout(t);
        const data = await r.json().catch(() => ({}));
        if (r.ok) { box?.classList.remove("proses"); toast("Bukti terkirim. Terima kasih!"); return selesai(); }
        salah = data.error || `Server menjawab ${r.status}`;
        if (r.status < 500) break;
      } catch (e) { salah = e.name === "AbortError" ? "Koneksi terlalu lambat (lebih dari 1 menit)." : "Koneksi internet terputus saat mengunggah."; }
      await tidur(1500);
    }
  }
  box?.classList.remove("proses"); status("Unggah bukti transfer");
  const info = `${salah} [${file.type || "?"}, ${Math.round(file.size / 1024)} KB, ${navigator.userAgent.slice(0, 80)}]`;
  fetch(`/api/${base}/bukti-gagal`, { method: "POST", headers: { "content-type": "application/json" }, body: JSON.stringify({ alasan: info }) }).catch(() => {});
  if (err) { err.hidden = false; err.querySelector("span").textContent = salah; err.scrollIntoView({ block: "center", behavior: "smooth" }); }
  else toast(salah);
}

/* ---------- State ---------- */
let CFG = { cabang: "", rekening: [] }, CAMPS = [];
const profile = store.get("profil", { sapaan: "Bapak", nama: "", wa: "" });
const pundiSaya = store.get("pundi", { kode: "", status: "" });
const params = new URLSearchParams(location.search);
{ const pm = /^\/(c|program|berita)\/([\w-]+)\/?$/.exec(location.pathname); if (pm && !location.hash) history.replaceState(null, "", "/" + location.search + (pm[1] === "berita" ? "#/berita/" : "#/c/") + pm[2]); }
if (params.get("ref")) store.set("ref", { kode: params.get("ref").toUpperCase(), exp: Date.now() + 30 * 864e5 });
const refNow = () => { const r = store.get("ref", null); return r && r.exp > Date.now() ? r.kode : ""; };
let kotakNow = store.get("kotak", null); if (kotakNow && kotakNow.exp < Date.now()) kotakNow = null;
let refInfo = null, liveTimer = null, payTimer = null;
const origin = location.origin;

/* ---------- Header & nav ---------- */
function header(title, backTo) {
  $("#top").innerHTML = !title
    ? `<span class="logo"><img src="/assets/logo.png" alt="WIZ Wahdah Inspirasi Zakat"></span><div class="cab">Cabang<b>${esc(CFG.cabang)}</b></div>
       <button class="more" id="moreBtn" aria-label="Menu lainnya" aria-haspopup="true" onclick="moreMenu(event)"><svg viewBox="0 0 24 24" aria-hidden="true"><circle cx="12" cy="5" r="1.8"/><circle cx="12" cy="12" r="1.8"/><circle cx="12" cy="19" r="1.8"/></svg></button>`
    : `<button class="back" aria-label="Kembali" onclick="${backTo ? `location.hash='${backTo}'` : "history.length>1?history.back():location.hash='#/'"}">${ic("back", 20)}</button><div class="title">${esc(title)}</div>`;
}
function nav(active) {
  const items = [["#/", "Beranda", "home"], ["#/program", "Program", "grid"], ["donasi", "Donasi", "heart"], ["#/riwayat", "Donasi Saya", "clock"], ["#/akun", "Lainnya", "dots"]];
  $("#nav").innerHTML = items.map(([h, l, i]) => h === "donasi"
    ? `<button class="mid" onclick="openDonate('infak-terbaik')" aria-label="Donasi sekarang"><span class="c">${ic(i, 24)}</span><span>${l}</span></button>`
    : `<button class="${active === h ? "on" : ""}" onclick="location.hash='${h}'">${ic(i, 22)}<span>${l}</span></button>`).join("");
}
const view = (html) => { $("#view").innerHTML = html; initSlider(); };
// Menu titik tiga: pintu masuk pengurus & relawan yang sengaja disamarkan dari donatur
function moreMenu(e) {
  e.stopPropagation();
  const old = $(".popmenu"); if (old) { old.remove(); return; }
  const m = document.createElement("div"); m.className = "popmenu"; m.setAttribute("role", "menu");
  m.innerHTML = `<a role="menuitem" href="/admin">${ic("user", 18)}<span><b>Masuk pengurus & petugas</b><small>Ketua, sekretaris, bendahara, admin, ZISKO, relawan amplop</small></span></a>
    <a role="menuitem" href="#/mitra">${ic("trophy", 18)}<span><b>Portal relawan afiliator</b><small>Tautan ajakan & papan peringkat</small></span></a>
    <button role="menuitem" type="button" id="mm_share">${ic("share", 18)}<span><b>Bagikan aplikasi</b><small>Ajak keluarga berzakat & bersedekah</small></span></button>`;
  document.body.appendChild(m);
  $("#mm_share").onclick = () => { m.remove(); const t = `Tunaikan zakat, infak & sedekah untuk warga ${CFG.cabang} bersama WIZ:\n${origin}`; if (navigator.share) navigator.share({ text: t }).catch(() => {}); else copy(origin, "Tautan"); };
  setTimeout(() => addEventListener("click", function off(ev) { if (!m.contains(ev.target)) { m.remove(); removeEventListener("click", off); } }), 0);
}

/* ---------- Router ---------- */
const ROUTES = [];
const route = (re, fn) => ROUTES.push([re, fn]);
async function router() {
  clearInterval(liveTimer); clearInterval(payTimer); $(".cta")?.remove(); $(".popmenu")?.remove(); $("#nav").hidden = false;
  // Alamat rapi /c/slug dan /berita/slug (tautan bagikan) dibaca sebagai rute aplikasi
  const pm = /^\/(c|program|berita)\/([\w-]+)\/?$/.exec(location.pathname);
  let h = location.hash || (pm ? (pm[1] === "berita" ? "#/berita/" : "#/c/") + pm[2] : /^\/(saldo|zakat|ramadan)\/?$/.test(location.pathname) ? "#/" + location.pathname.replace(/\//g, "") : "#/");
  rapikanAlamat(h);
  const legacy = h.match(/^#(kotak|pundi)-(.+)$/i); if (legacy) { location.replace(`#/${legacy[1].toLowerCase()}/${legacy[2]}`); return; }
  for (const [re, fn] of ROUTES) {
    const m = h.match(re);
    if (m) { try { await fn(...m.slice(1)); } catch (e) { view(`<div class="err-page">${ic("info", 40)}<p>${esc(e.message)}</p><button class="btn ghost" onclick="router()">Coba lagi</button></div>`); } window.scrollTo(0, 0); $("#view").focus({ preventScroll: true }); return; }
  }
  location.replace("#/");
}
// Alamat di browser untuk program/berita dibuat /c/slug atau /berita/slug (tanpa #) agar tautan yang disalin
// dari address bar tetap memunculkan gambar sampul saat dibagikan di WhatsApp/Facebook.
function rapikanAlamat(h) {
  const m = /^#\/(c|berita)\/([\w-]+)$/.exec(h);
  const target = m ? `/${m[1]}/${m[2]}${location.search}` : /^#\/(saldo|zakat|ramadan)$/.test(h) ? `${h.slice(1)}${location.search}` : location.pathname !== "/" ? `/${location.search}${h}` : null;
  if (target && target !== location.pathname + location.search + location.hash) history.replaceState(history.state, "", target);
}
let RUTE_T = null;
const ruteNanti = () => { clearTimeout(RUTE_T); RUTE_T = setTimeout(router, 0); };
addEventListener("hashchange", ruteNanti);
addEventListener("popstate", ruteNanti);

/* ---------- Komponen ---------- */
function campCard(c, full = false) {
  const [fg, bg] = kc(c); const pct = c.target ? Math.min(100, Math.round(c.terkumpul / c.target * 100)) : 0;
  return `<a class="cc ${full ? "full" : ""}" href="#/c/${esc(c.slug)}">
    <span class="cv ${c.cover ? "" : "noimg"}" style="background:${bg};color:${fg}">${c.cover ? `<img src="${c.cover}" alt="" loading="lazy">` : ic(c.ikon, 48)}
      <span class="tag ${c.jenis_dana === "zakat" ? "z" : "i"}">${esc((c.jenis_dana || "").toUpperCase())}</span></span>
    <span class="bd"><h3>${esc(c.judul)}</h3><p>${esc(c.ringkas || "")}</p>
      ${c.target ? `<span class="bar" style="display:block;margin:6px 0 2px"><i style="width:${pct}%"></i></span>` : ""}
      <span class="meta"><span>Terkumpul <b>${rpk(c.terkumpul)}</b></span><span>${c.sisa_hari != null ? c.sisa_hari + " hari lagi" : c.donatur + " donasi"}</span></span></span></a>`;
}
function tickerRows(list) {
  return list.length ? list.map((r) => `<div class="row"><span class="av">${esc((r.nama || "H")[0])}</span><span class="tx"><b>${esc(r.nama)}</b> · ${ago(r.waktu)}<span>${esc(r.program || "")}</span></span><span class="am">${rp(r.total)}</span></div>`).join("")
    : `<div class="row"><span class="tx">Jadilah donatur pertama hari ini.</span></div>`;
}
function drawJar(cv, fill) {
  if (!cv) return; const x = cv.getContext("2d"), W = cv.width, s = W / 124;
  x.clearRect(0, 0, W, cv.height); x.save(); x.scale(s, s);
  const body = () => { x.beginPath(); x.moveTo(22, 40); x.quadraticCurveTo(10, 44, 10, 62); x.lineTo(10, 122); x.quadraticCurveTo(10, 138, 26, 138); x.lineTo(98, 138); x.quadraticCurveTo(114, 138, 114, 122); x.lineTo(114, 62); x.quadraticCurveTo(114, 44, 102, 40); x.closePath(); };
  body(); x.fillStyle = "rgba(4,107,92,.10)"; x.fill(); x.save(); body(); x.clip();
  const top = 138 - 94 * fill; x.fillStyle = "#F7941D"; x.fillRect(0, top, 124, 140);
  x.fillStyle = "#FBB357"; for (let i = 0; i < 7; i++) { x.beginPath(); x.ellipse(18 + i * 15, top + 2, 9, 4, 0, 0, Math.PI * 2); x.fill(); }
  x.restore(); body(); x.lineWidth = 4; x.strokeStyle = "#046B5C"; x.stroke();
  x.fillStyle = "#046B5C"; x.beginPath(); x.roundRect(30, 18, 64, 22, 6); x.fill(); x.fillStyle = "#FFFFFF"; x.fillRect(48, 26, 28, 5);
  x.beginPath(); x.roundRect(40, 78, 44, 30, 6); x.fill(); x.fillStyle = "#046B5C"; x.font = "800 15px Plus Jakarta Sans, sans-serif"; x.textAlign = "center"; x.fillText("WIZ", 62, 99);
  x.restore();
}
function shareText(c) { const r = refNow(); return `${c.judul}\n${c.ringkas || ""}\n\nMari ikut berbagi lewat WIZ Cabang ${CFG.cabang}:\n${origin}/c/${c.slug}${r ? "?ref=" + r : ""}`; }

/* ---------- Beranda ---------- */
route(/^#\/?$/, async () => {
  header(); nav("#/");
  const camps = CAMPS.length ? CAMPS : (CAMPS = await api("public/campaigns"));
  const feat = camps.filter((c) => c.unggulan).slice(0, 6);
  const arts = await api("public/articles?limit=6").catch(() => []);
  const nama = profile.nama ? `${esc(profile.sapaan)} ${esc(profile.nama)}` : "Sahabat Inspirasi";
  view(`
    ${refInfo ? `<div class="ref">${ic("user", 20)}<span>Anda diajak berbagi oleh <b>${esc(refInfo.nama)}</b>. Donasi Anda tercatat sebagai kebaikan bersama.</span></div>` : ""}
    ${kotakNow ? `<div class="scan"><span class="b">${ic("box")}</span><div><strong>Kotak Amal Digital · ${esc(kotakNow.kode)}</strong>${esc(kotakNow.nama)}. Sedekah dari sini tercatat untuk titik ini.</div></div>` : ""}
    <section class="hero">
      <small>Assalamu'alaikum, ${nama}</small>
      <h1>Tunaikan zakat & infak cukup dalam 1 menit</h1>
      <p>${esc(CFG.tagline || "")}. Kuitansi otomatis dikirim ke WhatsApp Anda.</p>
      <div class="row"><button class="btn primary" onclick="openDonate('infak-terbaik')">${ic("heart", 20)} Infak sekarang</button><a class="btn light" href="#/zakat">${ic("calc", 20)} Hitung zakat</a></div>
    </section>
    <div class="quick">
      <button onclick="location.hash='#/zakat'"><span class="q">${ic("scale", 26)}</span>Bayar zakat</button>
      <button onclick="location.hash='#/pundi'"><span class="q o">${ic("coins", 26)}</span>Pundi sedekah</button>
      <button onclick="openDonate('sedekah-jumat')"><span class="q">${ic("calendar", 26)}</span>Sedekah Jumat</button>
      <button onclick="location.hash='#/ambulans'"><span class="q r">${ic("ambulance", 26)}</span>Ambulans gratis</button>
    </div>
    ${CFG.ramadan ? `<a class="joinfr rm-kartu" href="#/ramadan" style="margin-top:12px"><span class="ib">${ic("moon", 22)}</span><span><h3>${CFG.ramadan.menuju ? `${CFG.ramadan.menuju} hari menuju Ramadan` : "Sedekah malam Ramadan"}</h3><p>Siapkan sedekah 30 malam atau 10 malam terakhir. Atur sekali, tersalur sendiri.</p></span></a>` : ""}
    <a class="joinfr" href="#/saldo" style="margin-top:12px"><span class="ib">${ic("wallet", 22)}</span><span><h3>Sedekah subuh, tak terlewat lagi</h3><p>Isi saldo sekali, lalu tersalur otomatis setiap subuh atau hari pilihan Anda, mulai Rp1.000.</p></span></a>
    <a class="joinfr" href="#/qurban" style="margin-top:12px"><span class="ib o">${ic("heart", 22)}</span><span><h3>Tabungan Qurban</h3><p>Menabung sedikit demi sedikit sesuai kemampuan untuk qurban Idul Adha. Daftar, setor, dan pantau tabungan Anda.</p></span></a>
    <div class="sec"><h2>Program pilihan</h2><a href="#/program">Lihat semua</a></div>
    <div class="hscroll">${feat.map((c) => campCard(c)).join("")}</div>
    <div class="sec"><h2>Donasi terbaru</h2><span class="live">Langsung</span></div>
    <div class="ticker" id="ticker"><div class="skel" style="height:120px;margin:8px 0"></div></div>
    ${arts.length ? `<div class="sec"><h2>Laporan penyaluran</h2><a href="#/berita">Lihat semua</a></div><div class="hscroll">${arts.map((a) => artCard(a)).join("")}</div>` : ""}
    <div class="sec"><h2>Pundi di rumah, pahala setiap hari</h2></div>
    <button class="pundi-hero" onclick="location.hash='#/pundi'">
      <span class="jar"><canvas id="jarHome" width="124" height="144" aria-hidden="true"></canvas></span>
      <span><h3>Pundi Sedekah</h3><p>${pundiSaya.kode ? `Pundi Anda: <b style="color:var(--ink)">${esc(pundiSaya.kode)}</b>. Setor isinya atau minta dijemput.` : "Rp5.000 sehari jadi Rp150.000 sebulan. Petugas antar pundi ke rumah dan menjemputnya setiap bulan."}</p>
      <span class="lnk">${pundiSaya.kode ? "Kelola pundi saya" : "Daftar pundi gratis"} ${ic("chev", 16)}</span></span></button>
    <div class="sec"><h2>Ajak lebih banyak orang</h2></div>
    <a class="joinfr" href="#/mitra"><span class="ib">${ic("trophy", 22)}</span><span><h3>Jadi fundraiser WIZ ${esc(CFG.cabang)}</h3><p>Dapatkan tautan ajakan pribadi, pantau hasilnya, dan raih pahala dari setiap kebaikan yang Anda ajak.</p></span></a>
    <div class="sec"><h2>Mengapa titip di WIZ?</h2></div>
    <div class="trust" id="trustHome"></div>
    <div id="trustDetail" class="card" hidden style="margin-top:10px"></div>
    <footer class="foot">Wahdah Inspirasi Zakat (WIZ) Cabang ${esc(CFG.cabang)}<br>Dana yang didonasikan bukan bersumber dan bukan untuk tujuan pencucian uang, terorisme, maupun tindak kejahatan lainnya.</footer>`);
  const TRUST_DEF = [
    { judul: "Untuk " + CFG.cabang, ikon: "heart", ringkas: "Seluruh donasi di aplikasi ini disalurkan di wilayah " + CFG.cabang, teks: "Donasi Anda disalurkan langsung di wilayah " + CFG.cabang + "." },
    { judul: "LAZNAS resmi", ikon: "shield", ringkas: "SK Kemenag RI No. 1209/2024", teks: "Wahdah Inspirasi Zakat adalah LAZNAS resmi, sesuai SK Kemenag RI No. 1209/2024." },
    { judul: "Dana terpisah", ikon: "scale", ringkas: "Zakat, infak, dan fidyah dicatat terpisah", teks: "Zakat, infak, sedekah, dan fidyah dicatat di pos masing-masing dan tidak bercampur." },
    { judul: "Kuitansi otomatis", ikon: "bolt", ringkas: "Bukti dan kabar penyaluran dikirim ke WhatsApp", teks: "Setiap donasi lunas otomatis diterbitkan kuitansinya dan dikirim ke WhatsApp Anda." },
  ];
  const TRUST = CFG.trust && CFG.trust.length ? CFG.trust : TRUST_DEF;
  $("#trustHome").innerHTML = TRUST.map((t, i) => `<div class="t" data-trust="${i}" style="cursor:pointer">${ic(t.ikon || "heart")}<b>${esc(t.judul)}</b>${esc(t.ringkas || "")}</div>`).join("");
  document.querySelectorAll("#trustHome [data-trust]").forEach((el) => el.onclick = () => {
    const t = TRUST[Number(el.dataset.trust)], d = $("#trustDetail");
    d.innerHTML = (t.gambar ? `<img src="${esc(t.gambar)}" alt="${esc(t.judul)}" style="width:100%;border-radius:10px;margin-bottom:10px" onerror="this.remove()">` : "")
      + `<b>${esc(t.judul)}</b>` + (t.teks || "").split(/\n\s*\n/).filter(Boolean).map((x) => `<p style="margin:8px 0 0">${esc(x)}</p>`).join("");
    d.hidden = false;
  });
  drawJar($("#jarHome"), 0.62);
  const tick = async () => { try { const l = await api("public/live"); const t = $("#ticker"); if (t) t.innerHTML = tickerRows(l.recent.slice(0, 5)); } catch {} };
  tick(); liveTimer = setInterval(tick, 20000);
});

/* ---------- Daftar program ---------- */
route(/^#\/program(?:\/(.+))?$/, async (kat) => {
  header("Semua program"); nav("#/program");
  CAMPS = await api("public/campaigns");
  const cats = ["Semua", ...new Set(CAMPS.map((c) => c.kategori).filter(Boolean))];
  const cur = kat ? decodeURIComponent(kat) : "Semua";
  view(`<div class="filters">${cats.map((c) => `<button class="${c === cur ? "on" : ""}" onclick="location.replace('#/program/${encodeURIComponent(c)}')">${esc(c)}</button>`).join("")}</div>
    ${CAMPS.filter((c) => cur === "Semua" || c.kategori === cur).map((c) => campCard(c, true)).join("") || `<div class="empty">Belum ada program di kategori ini.</div>`}`);
});

/* ---------- Detail program ---------- */
route(/^#\/c\/([\w-]+)$/, async (slug) => {
  const [c, arts] = await Promise.all([api("public/campaigns/" + slug), api("public/articles?limit=10&campaign=" + encodeURIComponent(slug)).catch(() => [])]); const [fg, bg] = kc(c);
  header(c.judul); nav("");
  const pct = c.target ? Math.min(100, Math.round(c.terkumpul / c.target * 100)) : 0;
  view(`${slider(c.galeri && c.galeri.length ? c.galeri : c.cover ? [c.cover] : [], `<div class="dhero" style="background:${bg};color:${fg}">${ic(c.ikon, 72)}</div>`, `background:${bg}`)}
    <div class="card" style="margin-top:-12px;position:relative">
      <span class="tag ${c.jenis_dana === "zakat" ? "z" : "i"}">${esc(c.jenis_dana.toUpperCase())}</span>${c.kategori ? ` <span class="tag i">${esc(c.kategori)}</span>` : ""}
      <h2 style="margin:8px 0 4px;font-size:20px">${esc(c.judul)}</h2><p style="margin:0;color:var(--muted);font-size:14px">${esc(c.ringkas || "")}</p>
      <div class="amt-big" style="margin-top:12px;font-size:24px">${rp(c.terkumpul)}</div>
      <div class="meta"><span>terkumpul${c.target ? " dari " + rp(c.target) : ""}</span>${c.target ? `<b>${pct}%</b>` : ""}</div>
      ${c.target ? `<div class="bar"><i style="width:${pct}%"></i></div>` : ""}
      <div class="dstat"><div><b>${c.donatur}</b>donasi</div><div><b>${c.sisa_hari != null ? c.sisa_hari : "Terus"}</b>${c.sisa_hari != null ? "hari lagi" : "dibuka"}</div><div><b>${arts.length + c.updates.length}</b>laporan</div></div>
    </div>
    <div class="sec"><h2>Tentang program</h2></div><div class="card story">${c.blok && c.blok.length ? renderBlocks(c.blok) : story(c.cerita || c.ringkas)}</div>
    ${arts.length ? `<div class="sec"><h2>Dokumentasi penyaluran</h2><span class="hint" style="margin:0">${arts.length} laporan</span></div>${arts.slice(0, 1).map((a) => artCard(a, true)).join("")}${arts.slice(1).map(artRow).join("")}` : ""}
    ${c.updates.length ? `<div class="sec"><h2>Kabar terbaru</h2></div><div class="card"><div class="tl">${c.updates.map((u) => `<div class="it"><small>${tgl(u.created_at)}</small><b>${esc(u.judul)}</b>${u.isi ? `<p>${esc(u.isi)}</p>` : ""}</div>`).join("")}</div></div>` : ""}
    <div class="sec"><h2>Doa & donatur</h2><span class="hint" style="margin:0">${c.donatur} donasi</span></div>
    <div class="card">${c.donors.length ? c.donors.map((d) => `<div class="drow"><span class="av">${esc(d.nama[0])}</span><span class="tx"><b>${esc(d.nama)} · ${rp(d.total)}</b>${d.doa ? `<i>"${esc(d.doa)}"</i><br>` : ""}<small style="color:var(--muted)">${ago(d.waktu)}</small></span></div>`).join("") : `<p style="margin:0;color:var(--muted)">Belum ada donatur. Jadilah yang pertama.</p>`}</div>
    <div style="height:80px"></div>`);
  const cta = document.createElement("div"); cta.className = "cta";
  cta.innerHTML = `<a class="btn ghost sh" aria-label="Bagikan" href="${waLink("", shareText(c))}" target="_blank" rel="noopener">${ic("share", 20)}</a><button class="btn primary" onclick="openDonate('${c.slug}')">${c.jenis_dana === "zakat" ? "Tunaikan zakat" : "Donasi sekarang"}</button>`;
  document.body.appendChild(cta); $("#nav").hidden = true;
});

/* ---------- Zakat ---------- */
// Isian disimpan selama halaman terbuka, jadi beberapa jenis harta bisa digabung lalu dibayar sekali
const ZK = { tab: "penghasilan", nisab: "emas", haul: true, periode: "bulan", tani: "gabah", air: 5, v: {} };
const ZK_TAB = [["penghasilan", "Penghasilan", "wallet"], ["emas", "Emas & perak", "coins"], ["dagang", "Perdagangan", "store"], ["tabungan", "Tabungan & saham", "bank"], ["tani", "Pertanian", "bowl"], ["fitrah", "Fitrah", "moon"]];
const ZK_PERAK = 595, ZK_TANI = { gabah: [653, "gabah kering"], beras: [520, "beras"] };
const zkN = (k) => ZK.v[k] || 0;
const zkHarga = (k) => ZK.v["h_" + k] ?? (CFG["harga_" + k] || 0);
const zkKg = (n) => n.toLocaleString("id-ID", { maximumFractionDigits: 2 });
// Perhitungan (tanpa tampilan). Kadar 2,5%; pertanian 5% / 7,5% / 10%.
function zkHitung() {
  const tahun = ZK.nisab === "emas" ? CFG.nisab_gram * zkHarga("emas") : ZK_PERAK * zkHarga("perak");
  const maal = Math.max(0, zkN("emas_g") * zkHarga("emas") + zkN("perak_g") * zkHarga("perak") + zkN("stok") + zkN("piutang") + zkN("kas") + zkN("saham") - zkN("utang_d") - zkN("utang_t"));
  const hasil = Math.max(0, zkN("gaji") + zkN("lain")), nHasil = CFG.nisab_hasil * (ZK.periode === "bulan" ? 1 : 12);
  const [nKg, nama] = ZK_TANI[ZK.tani], kg = zkN("panen"), wajibT = kg >= nKg;
  return { tahun, bagian: [
    { k: "Penghasilan", isi: hasil > 0, dasar: hasil, nisab: nHasil, wajib: nHasil > 0 && hasil >= nHasil, zakat: Math.ceil(hasil * 0.025), ket: `2,5% × ${rp(hasil)} per ${ZK.periode}` },
    { k: "Harta (maal)", isi: maal > 0, dasar: maal, nisab: tahun, haul: ZK.haul, wajib: ZK.haul && tahun > 0 && maal >= tahun, zakat: Math.ceil(maal * 0.025), ket: `2,5% × ${rp(maal)}` },
    { k: "Pertanian", isi: kg > 0, tani: true, wajib: wajibT, zakat: Math.ceil(kg * ZK.air / 100 * zkN("h_panen")), ket: `${String(ZK.air).replace(".", ",")}% × ${zkKg(kg)} kg = ${zkKg(kg * ZK.air / 100)} kg ${nama}`, kurang: `Nisab ${nKg} kg ${nama}, hasil panen Anda ${zkKg(kg)} kg.`, harga: zkN("h_panen") > 0 },
  ] };
}
route(/^#\/zakat$/, async () => {
  header("Kalkulator Zakat", "#/"); nav("");
  ZK.v = {};
  view(`<section class="hero" style="padding:18px"><small>Kalkulator Zakat WIZ ${esc(CFG.cabang)}</small><h1 style="font-size:22px">Sudah cek kewajiban zakat Anda?</h1><p style="margin:0">Isi angkanya, hasilnya langsung terlihat. Data yang Anda ketik tidak dikirim ke mana pun.</p></section>
    <div class="zk-tab" role="tablist" aria-label="Jenis zakat">${ZK_TAB.map(([k, l, i]) => `<button role="tab" data-t="${k}"><span>${ic(i, 22)}</span>${l}</button>`).join("")}</div>
    <div id="zk_nisab"></div><div class="card" id="zform"></div><div id="zres" aria-live="polite"></div>
    <div class="info">${ic("info", 20)}<span>Kondisi harta Anda khusus? <a href="${waLink(waAdmin(), "Assalamu'alaikum, saya ingin konsultasi zakat.")}" target="_blank" rel="noopener"><b>Konsultasi zakat gratis via WhatsApp</b></a>.</span></div>
    <div class="sec"><h2>Zakat Anda menjadi harapan bagi</h2></div><div class="zk-guna">${[["store", "Usaha kecil", "agar tumbuh dan mandiri"], ["mosque", "Guru ngaji", "agar terus mengajar"], ["hands", "Dhuafa", "agar bangkit kembali"]].map(([i, a, b]) => `<div>${ic(i, 28)}<b>${a}</b><span>${b}</span></div>`).join("")}</div>`);
  $$("[data-t]").forEach((b) => (b.onclick = () => { ZK.tab = b.dataset.t; zkGambar(); }));
  zkGambar();
});
const zkUang = (k, l, h = "") => `<label class="f" for="z_${k}">${l}</label><div class="inp"><span>Rp</span><input inputmode="numeric" id="z_${k}" data-k="${k}" placeholder="0" value="${zkN(k) ? zkN(k).toLocaleString("id-ID") : ""}"></div>${h ? `<div class="hint">${h}</div>` : ""}`;
const zkBerat = (k, l, sat, h = "") => `<label class="f" for="z_${k}">${l}</label><div class="inp"><input inputmode="decimal" id="z_${k}" data-k="${k}" data-des="1" placeholder="0" value="${zkN(k) ? String(zkN(k)).replace(".", ",") : ""}"><span>${sat}</span></div>${h ? `<div class="hint">${h}</div>` : ""}`;
const zkPilih = (nama, nilai, ops) => `<div class="seg" data-pil="${nama}">${ops.map(([v, l]) => `<button type="button" data-v="${v}" aria-pressed="${String(v) === String(nilai)}" class="${String(v) === String(nilai) ? "on" : ""}">${l}</button>`).join("")}</div>`;
function zkGambar() {
  $$(".zk-tab button").forEach((b) => { const on = b.dataset.t === ZK.tab; b.classList.toggle("on", on); b.setAttribute("aria-selected", on); if (on) b.parentNode.scrollTo({ left: b.offsetLeft - b.parentNode.clientWidth / 2 + b.clientWidth / 2 }); });
  const t = ZK.tab, harta = ["emas", "dagang", "tabungan"].includes(t);
  const haul = `<label class="sd-cek"><input type="checkbox" id="z_haul" ${ZK.haul ? "checked" : ""}> <span>Harta ini sudah saya miliki <b>1 tahun hijriah</b> (haul)</span></label>`;
  $("#zk_nisab").innerHTML = ["penghasilan", "tani", "fitrah"].includes(t) ? "" : `<div class="zk-n" role="group" aria-label="Acuan nisab">${[["emas", CFG.nisab_gram], ["perak", ZK_PERAK]].map(([k, g]) => `<button type="button" data-n="${k}" aria-pressed="${ZK.nisab === k}" class="${ZK.nisab === k ? "on" : ""}"><small>Nisab ${k} (${g} gram)</small><b>${rp(g * zkHarga(k))}</b></button>`).join("")}</div>
    <details class="zk-h"><summary>Harga acuan: emas ${rp(zkHarga("emas"))}/g, perak ${rp(zkHarga("perak"))}/g${CFG.harga_tgl ? ` · ${tgl(CFG.harga_tgl + " 00:00:00")}` : ""}</summary><div class="card">${["emas", "perak"].map((k) => `<label class="f" for="z_h_${k}">Harga ${k} per gram hari ini</label><div class="inp"><span>Rp</span><input inputmode="numeric" id="z_h_${k}" data-k="h_${k}" value="${zkHarga(k).toLocaleString("id-ID")}"></div>`).join("")}</div></details>`;
  $("#zform").innerHTML = {
    penghasilan: () => `<label class="f" style="margin-top:0">Dihitung per</label>${zkPilih("periode", ZK.periode, [["bulan", "Bulan"], ["tahun", "Tahun"]])}` + zkUang("gaji", `Gaji atau pendapatan per ${ZK.periode}`) + zkUang("lain", "Bonus, THR, atau penghasilan lain <small>(opsional)</small>") + `<div class="hint">Nisab ${rp(CFG.nisab_hasil * (ZK.periode === "bulan" ? 1 : 12))} per ${ZK.periode}, mengikuti ketetapan BAZNAS. Dihitung dari penghasilan sebelum dipotong kebutuhan.</div>`,
    emas: () => zkBerat("emas_g", "Emas simpanan", "gram") + zkBerat("perak_g", "Perak simpanan", "gram", "Untuk perhiasan yang dipakai sehari-hari, ulama berbeda pendapat. Silakan konsultasikan dengan kami.") + haul,
    dagang: () => zkUang("stok", "Modal berputar dan stok barang", "Stok dihitung dengan harga jual saat ini.") + zkUang("piutang", "Piutang yang bisa ditagih") + zkUang("utang_d", "Utang usaha jatuh tempo", "Dikurangkan dari harta.") + haul,
    tabungan: () => zkUang("kas", "Tabungan, deposito, dan uang tunai") + zkUang("saham", "Nilai saham, reksa dana, atau investasi lain") + zkUang("utang_t", "Utang pribadi jatuh tempo", "Dikurangkan dari harta.") + haul,
    tani: () => `<label class="f" style="margin-top:0">Hasil panen berupa</label>${zkPilih("tani", ZK.tani, [["gabah", "Gabah"], ["beras", "Beras"]])}<label class="f">Pengairan</label>${zkPilih("air", ZK.air, [[5, "Irigasi berbiaya (5%)"], [10, "Tadah hujan (10%)"], [7.5, "Campuran (7,5%)"]])}` + zkBerat("panen", "Jumlah panen", "kg") + zkUang("h_panen", "Harga jual per kg", `Nisab ${ZK_TANI[ZK.tani][0]} kg ${ZK_TANI[ZK.tani][1]}. Dikeluarkan setiap panen, tanpa menunggu setahun. Untuk hasil kebun selain padi, pakai Perdagangan.`),
    fitrah: () => `<label class="f" for="z_jiwa" style="margin-top:0">Jumlah jiwa dalam keluarga</label><div class="inp"><input inputmode="numeric" id="z_jiwa" data-k="jiwa" value="${zkN("jiwa") || ""}" placeholder="0"><span>orang</span></div><label class="f" for="z_h_beras">Harga beras per kg</label><div class="inp"><span>Rp</span><input inputmode="numeric" id="z_h_beras" data-k="h_beras" value="${zkHarga("beras").toLocaleString("id-ID")}"></div>
      <div class="hint">${String(CFG.beras_per_jiwa).replace(".", ",")} kg beras per jiwa. Dana dibelikan beras oleh amil dan disalurkan sebelum shalat Idul Fitri.</div>
      <label class="f">Nama anggota keluarga <small>(opsional, tercantum di kuitansi)</small></label><div id="z_nama" class="zk-nama"></div>`,
  }[t]() + (harta ? `<div class="hint" style="margin-top:12px">Emas, perak, dagangan, dan tabungan <b>digabung</b> untuk mencapai nisab. Isi semua yang Anda punya.</div>` : "");
  $$("[data-n]").forEach((b) => (b.onclick = () => { ZK.nisab = b.dataset.n; zkGambar(); }));
  $$("[data-pil]").forEach((g) => g.querySelectorAll("button").forEach((b) => (b.onclick = () => { ZK[g.dataset.pil] = g.dataset.pil === "air" ? Number(b.dataset.v) : b.dataset.v; zkGambar(); })));
  if (t === "fitrah") zkNama();
  $("#z_haul")?.addEventListener("change", (e) => { ZK.haul = e.target.checked; zkHasil(); });
  $$("[data-k]").forEach((el) => { if (!el.dataset.des) fmtInput(el);
    el.addEventListener("input", () => { if (el.dataset.k === "jiwa") setTimeout(zkNama, 0); ZK.v[el.dataset.k] = el.dataset.des ? Math.max(0, parseFloat(el.value.replace(/\./g, "").replace(",", ".")) || 0) : num(el.value);
      if (/^h_(emas|perak)$/.test(el.dataset.k)) $$("[data-n]").forEach((b) => (b.querySelector("b").textContent = rp((b.dataset.n === "emas" ? CFG.nisab_gram : ZK_PERAK) * zkHarga(b.dataset.n)))); zkHasil(); }); });
  zkHasil();
}
// Isian nama sebanyak jumlah jiwa (paling banyak 15 kolom)
function zkNama() {
  const el = $("#z_nama"); if (!el) return; const n = Math.min(15, zkN("jiwa")); ZK.nama ||= [];
  if (el.children.length === n) return;
  el.innerHTML = Array.from({ length: n }, (_, i) => `<div class="inp"><input aria-label="Nama jiwa ke-${i + 1}" maxlength="30" placeholder="${i ? `Anggota keluarga ${i + 1}` : "Kepala keluarga"}" value="${esc(ZK.nama[i] || "")}"></div>`).join("") || `<div class="hint" style="margin:0">Isi jumlah jiwa lebih dulu.</div>`;
  el.querySelectorAll("input").forEach((x, i) => (x.oninput = () => (ZK.nama[i] = x.value)));
}
const zkCatatanFitrah = (j) => { const n = (ZK.nama || []).slice(0, Math.min(15, j)).map((x) => String(x || "").replace(/[·,]/g, " ").trim()).filter(Boolean); return `Zakat fitrah ${j} jiwa${n.length ? ": " + n.join(", ") : ""}`; };
// Zakat hanya boleh masuk ke program zakat, tidak pernah dialihkan diam-diam ke infak
function zkBayar(slug, jumlah, catatan = "") {
  const c = CAMPS.find((x) => x.slug === slug && x.jenis_dana === "zakat") || CAMPS.find((x) => x.jenis_dana === "zakat" && !/fitrah/.test(x.slug));
  if (!c) return toast("Program zakat belum tersedia. Hubungi admin WIZ."); openDonate(c.slug, jumlah, { catatan });
}
function zkHasil() {
  const el = $("#zres");
  if (ZK.tab === "fitrah") {
    const j = zkN("jiwa"), z = Math.ceil(j * CFG.beras_per_jiwa * zkHarga("beras"));
    el.innerHTML = z ? `<div class="result ok"><div class="sm">Zakat fitrah ${j} jiwa (${zkKg(j * CFG.beras_per_jiwa)} kg beras)</div><div class="big">${rp(z)}</div><button class="btn primary block" style="margin-top:12px" id="zk_bayar">Titipkan zakat fitrah</button></div>` : "";
    $("#zk_bayar")?.addEventListener("click", () => zkBayar("zakat-fitrah", z, zkCatatanFitrah(j))); return;
  }
  const isi = zkHitung().bagian.filter((b) => b.isi), wajib = isi.filter((b) => b.wajib), total = wajib.reduce((s, b) => s + b.zakat, 0);
  if (!isi.length) { el.innerHTML = ""; return; }
  const baris = (b) => `<div class="zk-b"><span><b>${b.k}</b><small>${b.wajib ? b.ket : b.tani ? b.kurang : b.haul === false && b.dasar >= b.nisab ? "Sudah mencapai nisab, belum genap setahun. Boleh ditunaikan lebih awal." : `Belum mencapai nisab ${rp(b.nisab)}. ${b.k === "Penghasilan" ? "Penghasilan" : "Harta"} Anda ${rp(b.dasar)}.`}${b.wajib && b.tani && !b.harga ? " Isi harga jual untuk melihat nilainya." : ""}</small></span><b>${b.wajib ? rp(b.zakat) : "Belum wajib"}</b></div>`;
  el.innerHTML = wajib.length ? `<div class="result ok"><div class="sm">Zakat yang perlu Anda tunaikan</div><div class="big">${rp(total)}</div>${isi.map(baris).join("")}${total ? `<button class="btn primary block" style="margin-top:14px" id="zk_bayar">Tunaikan zakat sekarang</button>` : ""}</div>`
    : `<div class="result no"><b>Anda belum wajib zakat</b>${isi.map(baris).join("")}<p class="sm" style="margin:10px 0 0">Anda tetap bisa berbagi lewat infak atau sedekah subuh.</p><div style="display:grid;grid-template-columns:1fr 1fr;gap:8px;margin-top:12px"><button class="btn green" onclick="openDonate('infak-terbaik')">Berinfak</button><a class="btn ghost" href="#/saldo">Sedekah subuh</a></div></div>`;
  $("#zk_bayar")?.addEventListener("click", () => zkBayar("zakat-maal", total));
}
// Pesan ajakan afiliator untuk kalkulator zakat
const zkAjakan = (u) => `*Jangan tunggu tahun berganti untuk membersihkan harta* 🌿
${u}

Assalamu'alaikum.

Setahun ini, Allah titipkan rezeki lewat gaji, usaha, tabungan, atau hasil panen kita. Sudahkah kita memeriksa, adakah hak orang lain di dalamnya?

Banyak yang ingin berzakat, tetapi bingung menghitungnya. Sekarang cukup isi angkanya di *Kalkulator Zakat WIZ Cabang ${CFG.cabang}*, hasilnya langsung terlihat.

Penghasilan, emas, dagangan, tabungan, saham, sampai hasil panen, semuanya bisa dihitung. Bila belum wajib, Anda pun jadi tenang karena sudah tahu.

Cek zakat Anda sekarang:
${u}`;

/* ---------- Ramadan & fidyah ---------- */
const hariTgl = (ymd) => tgl(ymd + " 00:00:00", { weekday: "long", day: "numeric", month: "long", year: "numeric" });
const rmAjakan = (u) => `*Sedekah 30 Malam Ramadan* 🌙
${u}

Assalamu'alaikum.

Ramadan sebentar lagi. Setiap tahun kita berniat sedekah setiap malam, lalu ada malam yang terlewat karena lelah atau sibuk.

Tahun ini, atur sekali saja. Pilih nominal dan programnya, lalu sedekah Anda tersalur sendiri setiap malam Ramadan, atau khusus di *10 malam terakhir*. Setiap malam Anda dikabari lewat WhatsApp.

Rasulullah ﷺ adalah orang yang paling dermawan, dan beliau lebih dermawan lagi di bulan Ramadan. (HR. Bukhari dan Muslim)

Siapkan sedekah Ramadan Anda di sini:
${u}`;
route(/^#\/ramadan$/, async () => {
  header("Sedekah Ramadan", "#/"); nav("");
  await sdInfo();
  const R0 = SD_INFO.ramadan, simpan = store.get("saldo_token", ""), metode = sdMetode(), bisa = R0 && SD_INFO.buka && metode.length && SD_INFO.program.length;
  const S = { pola: R0 && !R0.sisa.ramadan["04:00"] ? "ramadan10" : "ramadan", jam: "04:00", nom: 10000 };
  const awal = (SD_INFO.program.find((c) => c.slug === "infak-terbaik") || SD_INFO.program[0])?.id;
  view(`<section class="hero rm-hero"><small>${R0 ? (R0.jalan ? "Ramadan sedang berjalan" : `${R0.menuju} hari menuju Ramadan`) : "Ramadan"}</small><h1>Tiga puluh malam. Tidak satu pun terlewat.</h1><p>Atur sekali sekarang. Sedekah Anda tersalur sendiri setiap malam, juga di malam yang paling lelah.</p>
      ${bisa ? `<button class="btn primary block" id="rm_ke">Siapkan sedekah saya</button>` : ""}</section>
    <section class="sd-naskah"><blockquote>Rasulullah ﷺ adalah orang yang paling dermawan, dan beliau lebih dermawan lagi di bulan Ramadan.<cite>HR. Bukhari dan Muslim</cite></blockquote></section>
    ${simpan && bisa ? `<div class="info">${ic("wallet", 20)}<span>Anda sudah punya saldo sedekah. <a href="#/saldo/${esc(simpan)}"><b>Buka saldo saya</b></a>, tekan "Tambah jadwal", lalu pilih malam Ramadan. Setelah itu top up langsung terbuka.</span></div>` : ""}
    ${!bisa ? `<div class="info">${ic("info", 20)}<span>${R0 ? "Pendaftaran belum bisa dilakukan karena pembayaran atau program belum diatur admin." : "Sedekah malam Ramadan belum dibuka. Anda tetap bisa memulai sedekah subuh sekarang."}</span></div>${R0 ? "" : `<a class="btn green block" href="#/saldo">Mulai sedekah subuh</a>`}` : `
    <form class="card" id="rm_form" novalidate>
      <label class="f" style="margin-top:0">Pilih malam</label><div class="rm-pola" role="group">${[["ramadan", "30 malam", "Sepanjang Ramadan"], ["ramadan10", "10 malam terakhir", "Malam ke-21 dan seterusnya"]].map(([v, a, b]) => `<button type="button" data-rp="${v}"><b>${a}</b><small>${b}</small></button>`).join("")}</div>
      <label class="f">Waktu tersalur (WITA)</label><div class="seg" role="group">${[["04:00", "Waktu sahur, 04.00"], ["21:00", "Malam, 21.00"]].map(([v, l]) => `<button type="button" data-rj="${v}">${l}</button>`).join("")}</div>
      <label class="f">Sedekah setiap malam</label><div class="chips">${[5000, 10000, 20000, 50000, 100000].map((v) => `<button type="button" class="chip" data-rn="${v}">${v / 1000}rb</button>`).join("")}</div>
      <div class="inp" style="margin-top:8px"><span>Rp</span><input id="rm_nom" inputmode="numeric" aria-label="Nominal lain" value="10.000"></div>
      <label class="f" for="rm_prog">Program tujuan</label><div class="inp"><select id="rm_prog">${SD_INFO.program.map((c) => `<option value="${c.id}" ${c.id === awal ? "selected" : ""}>${esc(c.judul)}</option>`).join("")}</select></div>
      <div class="rm-tot" id="rm_tot" aria-live="polite"></div>
      <label class="f">Sapaan</label><div class="seg" id="sd_sap">${["Bapak", "Ibu", "Kak"].map((x) => `<button type="button" class="${profile.sapaan === x ? "on" : ""}" data-sap="${x}">${x}</button>`).join("")}</div>
      <label class="f" for="sd_nama">Nama</label><div class="inp"><input id="sd_nama" autocomplete="name" value="${esc(profile.nama)}"></div>
      <label class="f" for="sd_wa">Nomor WhatsApp</label><div class="inp"><span>+62</span><input id="sd_wa" inputmode="tel" autocomplete="tel" value="${esc(profile.wa)}" placeholder="812xxxxxxx"></div>
      <label class="f" for="sd_met">Cara bayar</label><div class="inp"><select id="sd_met">${sdOpsiMetode()}</select></div>
      <label class="sd-cek"><input type="checkbox" id="sd_anon"> <span>Tampilkan nama saya sebagai "Hamba Allah"</span></label>
      <label class="sd-cek"><input type="checkbox" id="sd_setuju"> <span>Saya menitipkan dana ini kepada WIZ (akad <b>wakalah</b>) untuk disedekahkan sesuai jadwal saya. Saya paham saldo <b>tidak bisa ditarik kembali</b>, tetapi bisa dialihkan ke program infak atau sedekah lain.</span></label>
      <div class="err" id="sd_err" hidden></div><button class="btn primary block" type="submit" style="margin-top:14px">Bismillah, siapkan sedekah saya</button>
      <p class="hint" style="margin-bottom:0">Perkiraan 1 Ramadan: ${hariTgl(R0.mulai)}. Bila penetapan pemerintah berbeda, jadwal Anda menyesuaikan sendiri.</p></form>`}
    <div class="sec"><h2>Kewajiban di bulan Ramadan</h2></div>
    <a class="linkrow" href="#/zakat" id="rm_fitrah"><span class="ib">${ic("bowl")}</span><span class="tx"><b>Zakat fitrah keluarga</b><span>Hitung untuk seisi rumah sekaligus</span></span>${ic("chev")}</a>
    <a class="linkrow" href="#/fidyah"><span class="ib o">${ic("calc")}</span><span class="tx"><b>Bayar fidyah</b><span>Hitung dari jumlah hari puasa</span></span>${ic("chev")}</a>`);
  $("#rm_fitrah").onclick = () => { ZK.tab = "fitrah"; };
  if (!bisa) return;
  const total = () => { const n = R0.sisa[S.pola][S.jam], t = S.nom * n; return { n, t, isi: Math.max(t, SD_INFO.min_topup) }; };
  const gambar = () => {
    $$("[data-rp]").forEach((b) => { const on = b.dataset.rp === S.pola; b.classList.toggle("on", on); b.setAttribute("aria-pressed", on); b.disabled = !R0.sisa[b.dataset.rp][S.jam]; });
    $$("[data-rj]").forEach((b) => { const on = b.dataset.rj === S.jam; b.classList.toggle("on", on); b.setAttribute("aria-pressed", on); });
    $$("[data-rn]").forEach((b) => b.classList.toggle("on", +b.dataset.rn === S.nom));
    const { n, t, isi } = total();
    $("#rm_tot").innerHTML = `<span>${rp(S.nom)} × ${n} malam</span><b>${rp(t)}</b>${isi > t ? `<small>Isi saldo minimal ${rp(isi)}. Kelebihannya tetap menjadi saldo sedekah Anda.</small>` : ""}`;
  };
  $$("[data-rp]").forEach((b) => (b.onclick = () => { S.pola = b.dataset.rp; gambar(); }));
  $$("[data-rj]").forEach((b) => (b.onclick = () => { S.jam = b.dataset.rj; gambar(); }));
  fmtInput($("#rm_nom")); $("#rm_nom").addEventListener("input", (e) => { S.nom = num(e.target.value); gambar(); });
  $$("[data-rn]").forEach((b) => (b.onclick = () => { S.nom = +b.dataset.rn; $("#rm_nom").value = S.nom.toLocaleString("id-ID"); gambar(); }));
  $$("#sd_sap button").forEach((b) => (b.onclick = () => $$("#sd_sap button").forEach((x) => x.classList.toggle("on", x === b))));
  $("#rm_ke").onclick = () => $("#rm_form").scrollIntoView({ behavior: matchMedia("(prefers-reduced-motion: reduce)").matches ? "auto" : "smooth" });
  $("#rm_form").onsubmit = (e) => { e.preventDefault(); sdDaftar(e.target, { campaign_id: Number($("#rm_prog").value), nominal_sedekah: S.nom, pola: S.pola, hari: [], jam: S.jam, nominal: total().isi }); };
  gambar();
});

const FD = { hari: 0, orang: 1 };
route(/^#\/fidyah$/, async () => {
  header("Bayar fidyah", "#/"); nav("");
  const camp = CAMPS.find((c) => c.jenis_dana === "fidyah"), tarif = CFG.fidyah_harian || 0;
  view(`<section class="hero" style="padding:18px"><small>Kalkulator fidyah</small><h1 style="font-size:22px">Berapa hari puasa yang ditinggalkan?</h1><p style="margin:0">Fidyah disalurkan sebagai makanan untuk fakir miskin, sejumlah hari yang ditinggalkan.</p></section>
    <div class="card" style="margin-top:12px"><label class="f" for="fd_hari" style="margin-top:0">Jumlah hari</label><div class="inp"><input id="fd_hari" inputmode="numeric" placeholder="0" value="${FD.hari || ""}"><span>hari</span></div>
      <label class="f" for="fd_nama">Atas nama <small>(opsional)</small></label><div class="inp"><input id="fd_nama" maxlength="60" placeholder="Misalnya nama orang tua Anda"></div>
      <div class="hint">${rp(tarif)} per hari untuk satu orang.</div></div>
    <div id="fd_res" aria-live="polite"></div>
    <div class="info">${ic("info", 20)}<span>Fidyah berlaku bagi yang tidak mampu berpuasa dan tidak bisa menggantinya, misalnya lansia atau orang sakit yang tidak diharapkan sembuh. Untuk ibu hamil, ibu menyusui, atau keadaan lain, <a href="${waLink(waAdmin(), "Assalamu'alaikum, saya ingin konsultasi tentang fidyah.")}" target="_blank" rel="noopener"><b>konsultasikan dulu</b></a>.</span></div>`);
  const hasil = () => {
    FD.hari = Math.min(3650, num($("#fd_hari").value)); const z = FD.hari * tarif, min = CFG.min_donasi || 10000;
    $("#fd_res").innerHTML = z ? `<div class="result ok"><div class="sm">Fidyah ${FD.hari} hari</div><div class="big">${rp(z)}</div>${!camp ? `<p class="sm" style="margin:8px 0 0">Program fidyah belum dibuka. Hubungi admin WIZ.</p>` : z < min ? `<p class="sm" style="margin:8px 0 0">Pembayaran online minimal ${rp(min)}. Untuk jumlah ini, silakan hubungi admin.</p>` : `<button class="btn primary block" style="margin-top:12px" id="fd_bayar">Bayar fidyah</button>`}</div>` : "";
    $("#fd_bayar")?.addEventListener("click", () => { const n = $("#fd_nama").value.trim(); openDonate(camp.slug, z, { catatan: `Fidyah ${FD.hari} hari × ${rp(tarif)}${n ? ": " + n : ""}` }); });
  };
  $("#fd_hari").addEventListener("input", hasil); hasil();
});

/* ---------- Pundi ---------- */
route(/^#\/pundi(?:\/([\w-]+))?$/, async (kode) => {
  if (kode) { pundiSaya.kode = kode.toUpperCase(); pundiSaya.status = "aktif"; store.set("pundi", pundiSaya); }
  header("Pundi Sedekah"); nav("");
  let harian = store.get("pundiHarian", 5000);
  const draw = () => {
    const punya = !!pundiSaya.kode;
    view(`<div class="card" style="display:grid;grid-template-columns:auto 1fr;gap:16px;align-items:center">
        <span class="jar" style="width:80px;height:92px"><canvas id="jarBig" width="160" height="184" style="width:80px;height:92px" aria-hidden="true"></canvas></span>
        <div style="min-width:0"><span class="tag i">CELENGAN KEBAIKAN</span><h2 style="margin:6px 0 4px;font-size:19px">Sedekah kecil setiap hari, terkumpul jadi besar</h2>
        <p style="margin:0;color:var(--muted);font-size:13.5px">Pundi diletakkan di rumah Anda. Keluarga mengisinya setiap hari, petugas menjemput dan menghitungnya bersama Anda.</p></div></div>
      ${punya ? `<div class="sec"><h2>Pundi saya</h2><span class="tag i">${esc(pundiSaya.kode)}</span></div>
        <div class="card"><div class="meta"><span>Jadwal jemput</span><b>${esc(CFG.pundi_jadwal || "Sebulan sekali")}</b></div>
          <div style="display:grid;gap:8px;margin-top:14px">
            <button class="btn primary block" onclick="openDonate('pundi-sedekah',null,{pundi:'${esc(pundiSaya.kode)}'})">${ic("wallet", 20)} Setor isi pundi sekarang</button>
            <a class="btn green block" href="${waLink(CFG.wa_pundi || CFG.wa_admin, `Assalamu'alaikum, pundi saya (${pundiSaya.kode}) sudah cukup penuh. Mohon dijemput.\nNama: ${profile.nama || "-"}`)}" target="_blank" rel="noopener">${ic("truck", 20)} Minta dijemput lebih awal</a>
            <button class="btn plain block" id="pk_del">Hapus kode pundi dari perangkat ini</button></div></div>`
      : `<div class="sec"><h2>Sudah punya pundi?</h2></div><div class="card">
          <label class="f" for="pk_kode" style="margin-top:0">Kode pundi <small>(tertera di stiker QR pundi)</small></label>
          <div class="inp"><input id="pk_kode" placeholder="Contoh: P-0123" autocomplete="off"></div>
          <div class="err" id="pk_err" hidden>Masukkan kode pundi, misalnya P-0123.</div>
          <button class="btn ghost block" style="margin-top:10px" id="pk_go">Simpan kode pundi</button></div>`}
      <div class="sec"><h2>Berapa yang bisa terkumpul?</h2></div>
      <div class="card"><div class="hint" style="margin:0 0 8px">Isi harian keluarga</div>
        <div class="chips c4">${[2000, 5000, 10000, 20000].map((v) => `<button class="chip ${harian === v ? "on" : ""}" data-h="${v}">${v / 1000}rb</button>`).join("")}</div>
        <div class="est"><div>Sebulan<b>${rp(harian * 30)}</b></div><div>Setahun<b>${rp(harian * 365)}</b></div></div></div>
      <div class="sec"><h2>Cara kerja</h2></div>
      <div class="card"><div class="flow">${[["Daftar", "Isi formulir di bawah. Gratis, tanpa biaya pundi."], ["Pundi diantar", "Petugas mengantar pundi bersegel dan berstiker QR ke rumah Anda."], ["Isi setiap hari", "Ajak anak dan keluarga menyisihkan sedekah, misalnya setelah Subuh."], ["Dijemput & dihitung bersama", `${CFG.pundi_jadwal || "Sebulan sekali"}. Isi dihitung di depan Anda, lalu pundi disegel ulang.`], ["Kuitansi via WhatsApp", "Bukti setoran dikirim otomatis ke nomor Anda."]].map((s, i) => `<div class="st"><span class="n">${i + 1}</span><div><b>${s[0]}</b><span>${s[1]}</span></div></div>`).join("")}</div></div>
      ${punya ? "" : `<div class="sec"><h2>Daftar Pundi Sedekah</h2></div>
        <form class="card" id="pf" novalidate>
          ${pundiSaya.status === "daftar" ? `<div class="info" style="margin:0 0 6px">${ic("check", 20)}<span>Pendaftaran Anda sudah kami terima. Petugas akan menghubungi Anda untuk jadwal pengantaran.</span></div>` : ""}
          <label class="f" for="pf_nama">Nama kepala keluarga</label><div class="inp"><input id="pf_nama" value="${esc(profile.nama)}" autocomplete="name"></div>
          <label class="f" for="pf_wa">Nomor WhatsApp</label><div class="inp"><span>+62</span><input id="pf_wa" inputmode="tel" value="${esc(profile.wa)}" placeholder="812xxxxxxx"></div>
          <label class="f" for="pf_alamat">Alamat lengkap</label><div class="inp"><textarea id="pf_alamat" placeholder="Jalan, nomor rumah, RT/RW"></textarea></div>
          <label class="f" for="pf_kel">Kelurahan / desa</label><div class="inp"><input id="pf_kel"></div>
          <label class="f" for="pf_kec">Kecamatan</label><div class="inp"><input id="pf_kec"></div>
          <label class="f" for="pf_patok">Patokan rumah <small>(opsional)</small></label><div class="inp"><input id="pf_patok" placeholder="Contoh: depan masjid, pagar hijau"></div>
          <label class="f" for="pf_kerja">Pekerjaan <small>(opsional)</small></label><div class="inp"><input id="pf_kerja"></div>
          <label class="f">Jumlah pundi</label><div class="seg" id="pf_jml">${[1, 2, 3].map((n) => `<button type="button" class="${n === 1 ? "on" : ""}" data-v="${n}">${n} pundi</button>`).join("")}</div>
          <label class="f">Waktu jemput yang nyaman</label><div class="seg" id="pf_waktu">${["Pagi", "Siang", "Sore"].map((w, i) => `<button type="button" class="${i === 2 ? "on" : ""}" data-v="${w}">${w}</button>`).join("")}</div>
          <div class="err" id="pf_err" hidden></div>
          <div class="hint">Wilayah layanan: ${esc(CFG.pundi_wilayah || CFG.cabang)}. Data hanya dipakai untuk pengantaran, penjemputan, dan kuitansi pundi.</div>
          <button class="btn primary block" style="margin-top:14px" type="submit">${ic("coins", 20)} Daftar Pundi Sedekah</button>
        </form>`}`);
    drawJar($("#jarBig"), 0.5);
    $$("[data-h]").forEach((b) => (b.onclick = () => { harian = +b.dataset.h; store.set("pundiHarian", harian); draw(); }));
    if (punya) { $("#pk_del").onclick = () => { pundiSaya.kode = ""; pundiSaya.status = ""; store.set("pundi", pundiSaya); draw(); }; return; }
    $("#pk_go").onclick = () => { const k = $("#pk_kode").value.trim().toUpperCase(); if (!/^[A-Z]{1,3}-?\d{2,6}$/.test(k)) { $("#pk_err").hidden = false; return; } pundiSaya.kode = k; pundiSaya.status = "aktif"; store.set("pundi", pundiSaya); toast("Kode pundi disimpan"); draw(); };
    $("#pk_kode").oninput = () => ($("#pk_err").hidden = true);
    ["#pf_jml", "#pf_waktu"].forEach((sel) => $$(sel + " button").forEach((b) => (b.onclick = () => { $$(sel + " button").forEach((x) => x.classList.remove("on")); b.classList.add("on"); })));
    $("#pf").onsubmit = async (e) => {
      e.preventDefault(); const er = $("#pf_err"); er.hidden = true;
      const v = { nama: $("#pf_nama").value.trim(), wa: cleanWA($("#pf_wa").value), alamat: $("#pf_alamat").value.trim(), kelurahan: $("#pf_kel").value.trim(), kecamatan: $("#pf_kec").value.trim(),
        patokan: $("#pf_patok").value.trim(), pekerjaan: $("#pf_kerja").value.trim(), jumlah: +$("#pf_jml .on").dataset.v, waktu_jemput: $("#pf_waktu .on").dataset.v };
      const miss = []; if (!v.nama) miss.push("nama"); if (v.wa.length < 9) miss.push("nomor WhatsApp"); if (!v.alamat) miss.push("alamat"); if (!v.kelurahan) miss.push("kelurahan/desa"); if (!v.kecamatan) miss.push("kecamatan");
      if (miss.length) { er.textContent = "Lengkapi dulu: " + miss.join(", ") + "."; er.hidden = false; return; }
      const btn = e.submitter; btn.disabled = true; btn.textContent = "Mengirim…";
      try { await api("public/pundi", { method: "POST", body: v }); profile.nama = v.nama; profile.wa = v.wa; store.set("profil", profile); pundiSaya.status = "daftar"; store.set("pundi", pundiSaya); toast("Pendaftaran terkirim. Jazakallahu khairan!"); draw(); }
      catch (x) { er.textContent = x.message; er.hidden = false; btn.disabled = false; btn.textContent = "Daftar Pundi Sedekah"; }
    };
  };
  draw();
});

/* ---------- Kotak amal (dari QR) ---------- */
route(/^#\/kotak\/([\w-]+)$/, async (kode) => {
  const k = await api("public/kotak/" + encodeURIComponent(kode)).catch(() => null);
  kotakNow = { kode: kode.toUpperCase(), nama: k?.nama_lokasi || "Kotak amal digital", exp: Date.now() + 2 * 3600e3 }; store.set("kotak", kotakNow);
  location.replace("#/");
});

/* ---------- Ambulans ---------- */
route(/^#\/ambulans$/, async () => {
  header("Ambulans gratis"); nav("");
  view(`<div class="detail-hero" style="background:#FCEBE9;color:#B83227">${ic("ambulance", 72)}</div>
    <span class="tag i">BERKAH SEHAT</span><h2 style="margin:8px 0 4px;font-size:20px">Ambulans gratis untuk pasien dhuafa</h2>
    <p style="margin:0;color:var(--muted)">Layanan antar-jemput pasien ke rumah sakit tanpa biaya, terlaksana berkat titipan zakat, infak, dan sedekah para donatur.</p>
    <div class="card" style="margin-top:14px"><b>Cara memesan</b><ol class="ol"><li>Hubungi petugas lewat tombol WhatsApp di bawah.</li><li>Sampaikan nama pasien, alamat jemput, dan rumah sakit tujuan.</li><li>Petugas mengonfirmasi ketersediaan armada.</li></ol>
      <div class="hint">Syarat dan wilayah layanan mengikuti ketentuan WIZ Cabang ${esc(CFG.cabang)}. Dalam keadaan gawat darurat, hubungi juga layanan darurat 119.</div>
      <p style="margin:10px 0 0;font-size:13px">Nomor layanan: <b style="user-select:all">${fmtWA(CFG.wa_ambulans)}</b></p></div>
    <a class="btn green block" style="margin-top:12px" href="${waLink(CFG.wa_ambulans, "Assalamu'alaikum, saya ingin memesan layanan ambulans gratis WIZ.\nNama pasien: \nAlamat jemput: \nRS tujuan: ")}" target="_blank" rel="noopener">${ic("wa", 20)} Pesan ambulans via WhatsApp</a>
    <button class="btn primary block" style="margin-top:10px" onclick="openDonate('berkah-sehat')">Dukung operasional ambulans</button>`);
});

/* ---------- Riwayat ---------- */
const RW_ST = { paid: ["Lunas", "z"], pending: ["Menunggu", "i"], failed: ["Gagal", "i"], expired: ["Kedaluwarsa", "i"], cancelled: ["Dibatalkan", "i"] };
const rwBaris = (x) => { const [l, k] = RW_ST[x.status] || [x.status, "i"], z = (x.jenis || x.jenis_dana) === "zakat"; return `<a class="hist" href="#/bayar/${esc(x.id)}"><span class="hi" style="background:var(--green-50);color:var(--green-t)">${ic(z ? "scale" : x.ikon || "heart")}</span>
  <span class="tx"><b>${esc(x.judul || x.campaign?.judul || "Donasi")}</b>${tgl(x.paid_at || x.created_at)}${x.status === "paid" ? "" : ` · <span class="tag ${k}">${l}</span>`}</span><span class="am">${rp(x.total)}</span></a>`; };
const rwLokal = async (kecuali = new Set()) => (await Promise.all(store.get("riwayat", []).filter((id) => !kecuali.has(id)).slice(-20).reverse().map((id) => api("public/donations/" + id).catch(() => null)))).filter((x) => x && RW_ST[x.status]);
route(/^#\/riwayat$/, async () => {
  header("Donasi Saya", "#/"); nav("#/riwayat");
  view(`<div class="skel" style="height:200px"></div>`);
  let me = null; try { me = await api("donatur/saya"); } catch (e) { if (e.status !== 401) throw e; }
  if (!me) return rwMasuk();
  const lain = await rwLokal(new Set(me.donasi.map((d) => d.id)));
  const th = [...new Set(me.tahun.map((t) => t.tahun))]; let pilih = "", penuh = false;
  const jml = (jenis) => me.tahun.filter((t) => (!pilih || t.tahun === pilih) && (!jenis || t.jenis === jenis)).reduce((a, t) => a + t.total, 0);
  const wita = (x) => new Date(new Date(String(x.paid_at || x.created_at).replace(" ", "T") + "Z").getTime() + 8 * 3600e3).toISOString();
  const gambar = () => {
    const list = me.donasi.filter((d) => !pilih || wita(d).slice(0, 4) === pilih), tampil = penuh ? list : list.slice(0, 15), kali = me.tahun.filter((t) => !pilih || t.tahun === pilih).reduce((a, t) => a + t.n, 0);
    let bln = "";
    view(`<section class="hero" style="padding:18px"><small>${esc(`${me.sapaan} ${me.nama}`.trim() || "Donatur WIZ")} · ${esc(me.wa)}</small><p style="margin:8px 0 0">${pilih ? "Titipan Anda tahun " + pilih : "Semua titipan Anda"}</p><h1 style="font-size:30px;margin:0">${rp(jml())}</h1><p style="margin:6px 0 0">${kali ? `Dalam ${kali.toLocaleString("id-ID")} kali kebaikan. Jazakumullahu khairan.` : "Belum ada donasi yang lunas."}</p></section>
      ${th.length ? `<div class="seg" style="margin:14px 0 10px" role="group" aria-label="Pilih tahun">${["", ...th].map((t) => `<button type="button" data-th="${t}" aria-pressed="${t === pilih}" class="${t === pilih ? "on" : ""}">${t || "Semua"}</button>`).join("")}</div>` : ""}
      <div class="stat rw3"><div class="s"><small>Zakat</small><b>${rpk(jml("zakat"))}</b></div><div class="s"><small>Infak & sedekah</small><b>${rpk(jml("infak"))}</b></div>${me.tahun.some((t) => t.jenis === "qurban") ? `<div class="s"><small>Qurban</small><b>${rpk(jml("qurban"))}</b></div>` : ""}</div>
      ${me.saldo ? `<a class="linkrow" href="#/saldo/${esc(me.saldo.token)}"><span class="ib">${ic("wallet")}</span><span class="tx"><b>Saldo sedekah ${rp(me.saldo.saldo)}</b><span>${me.saldo.jadwal ? me.saldo.jadwal + " jadwal aktif" : "Belum ada jadwal aktif"}</span></span>${ic("chev")}</a>` : ""}
      ${me.qurban.map((q) => `<a class="linkrow" href="#/qurban"><span class="ib o">${ic("heart")}</span><span class="tx"><b>Tabungan qurban ${esc(q.nama)}</b><span>${esc(q.kode)} · ${rp(q.terkumpul)} dari ${rp(q.target)}</span></span>${ic("chev")}</a>`).join("")}
      ${me.kabar.length ? `<div class="sec"><h2>Kabar titipan Anda</h2></div><div class="hscroll">${me.kabar.map((k) => artCard(k)).join("")}</div>` : ""}
      <div class="sec"><h2>Riwayat</h2></div>
      ${tampil.map((d) => { const b = new Date(wita(d)).toLocaleDateString("id-ID", { timeZone: "UTC", month: "long", year: "numeric" }), h = b === bln ? "" : `<div class="rw-bln">${b}</div>`; bln = b; return h + rwBaris(d); }).join("") || `<div class="card"><p style="margin:0;color:var(--muted)">Belum ada donasi pada tahun ini.</p></div>`}
      ${list.length > tampil.length ? `<button class="btn ghost block" id="rw_semua">Tampilkan semua (${list.length})</button>` : ""}
      ${lain.length && !pilih ? `<div class="sec"><h2>Dari nomor lain di HP ini</h2></div>${lain.map(rwBaris).join("")}` : ""}
      ${kontakAdmin(`Assalamu'alaikum admin WIZ ${CFG.cabang}, saya ingin bertanya tentang riwayat donasi saya.`)}
      <button class="btn plain block" style="margin-top:10px" id="rw_out">${ic("logout", 18)} Keluar dari HP ini</button>`);
    $$("[data-th]").forEach((b) => (b.onclick = () => { pilih = b.dataset.th; penuh = false; gambar(); }));
    $("#rw_semua")?.addEventListener("click", () => { const y = scrollY; penuh = true; gambar(); scrollTo(0, y); });
    $("#rw_out").onclick = async () => { await api("donatur/keluar", { method: "POST" }); toast("Anda sudah keluar"); router(); };
  };
  gambar();
});
async function rwMasuk() {
  const lokal = await rwLokal();
  view(`<div class="card" id="rw_box"></div>${lokal.length ? `<div class="sec"><h2>Riwayat di HP ini</h2></div>${lokal.map(rwBaris).join("")}` : ""}`);
  let wa = profile.wa || "", hitung = null;
  const langkah1 = () => {
    clearInterval(hitung);
    $("#rw_box").innerHTML = `<h2 style="margin:0 0 4px;font-size:19px">Lihat semua donasi Anda</h2><p class="hint" style="margin:0">Masuk dengan nomor WhatsApp yang biasa Anda pakai berdonasi. Riwayat tetap ada walau Anda berganti HP.</p>
      <form id="rw_f1" novalidate><label class="f" for="rw_wa">Nomor WhatsApp</label><div class="inp"><span>+62</span><input id="rw_wa" inputmode="tel" autocomplete="tel" value="${esc(wa)}" placeholder="812xxxxxxx"></div><div class="err" id="rw_e" hidden></div><button class="btn primary block" type="submit" style="margin-top:12px">${ic("wa", 20)} Kirim kode ke WhatsApp</button></form>`;
    $("#rw_f1").onsubmit = (e) => { e.preventDefault(); wa = cleanWA($("#rw_wa").value); sdKirim(e.target.querySelector("button"), $("#rw_e"), "Mengirim…", async () => { await api("donatur/kode", { method: "POST", body: { wa } }); langkah2(); }); };
  };
  const langkah2 = () => {
    $("#rw_box").innerHTML = `<h2 style="margin:0 0 4px;font-size:19px">Masukkan kode</h2><p class="hint" style="margin:0">Bila +62 ${esc(wa)} pernah dipakai berdonasi di WIZ ${esc(CFG.cabang)}, kode 6 angka sedang dikirim ke WhatsApp nomor itu. Berlaku 10 menit.</p>
      <form id="rw_f2" novalidate><label class="f" for="rw_kode">Kode 6 angka</label><div class="inp"><input id="rw_kode" class="rw-kode" inputmode="numeric" autocomplete="one-time-code" maxlength="6" placeholder="••••••"></div><div class="err" id="rw_e" hidden></div><button class="btn primary block" type="submit" style="margin-top:12px">Masuk</button></form>
      <div class="rw-ulang"><button type="button" id="rw_ulang" disabled></button><button type="button" id="rw_ganti">Ganti nomor</button></div>
      ${kontakAdmin(`Assalamu'alaikum admin WIZ ${CFG.cabang}, saya tidak menerima kode masuk Donasi Saya.`)}`;
    $("#rw_kode").focus();
    let sisa = 60; const u = $("#rw_ulang"), tulis = () => { u.textContent = sisa > 0 ? `Kirim ulang dalam ${sisa} detik` : "Kirim ulang kode"; u.disabled = sisa > 0; }; tulis();
    clearInterval(hitung); hitung = setInterval(() => { if (!u.isConnected || --sisa < 0) return clearInterval(hitung); tulis(); }, 1000);
    u.onclick = () => sdKirim(u, $("#rw_e"), "Mengirim…", async () => { await api("donatur/kode", { method: "POST", body: { wa } }); toast("Kode baru diminta"); setTimeout(langkah2, 0); });
    $("#rw_ganti").onclick = langkah1;
    $("#rw_f2").onsubmit = (e) => { e.preventDefault(); sdKirim(e.target.querySelector("button"), $("#rw_e"), "Memeriksa…", async () => { await api("donatur/masuk", { method: "POST", body: { wa, kode: $("#rw_kode").value } }); clearInterval(hitung); profile.wa = wa; store.set("profil", profile); router(); }); };
  };
  langkah1();
}

/* ---------- Akun & bantuan ---------- */
route(/^#\/akun$/, async () => {
  header("Lainnya", "#/"); nav("#/akun");
  const faq = [["Apakah harus membuat akun?", "Tidak. Cukup isi nominal dan nomor WhatsApp (opsional) untuk menerima kuitansi."],
    ["Bagaimana saya tahu donasi sudah diterima?", "Pembayaran otomatis (QRIS, virtual account, e-wallet) terkonfirmasi dalam hitungan detik. Transfer manual diverifikasi admin. Kuitansi dikirim ke WhatsApp Anda."],
    ["Apakah zakat dan infak dipisah?", "Ya. Dana zakat hanya disalurkan kepada 8 golongan penerima (asnaf); infak dan sedekah untuk program sosial dan dakwah."],
    ["Apakah zakat bisa mengurangi pajak?", "Bukti setor zakat dari LAZNAS resmi dapat dipakai sebagai pengurang penghasilan kena pajak sesuai ketentuan. Minta bukti setor resmi lewat admin."]];
  const baris = (href, ikon, judul, ket, o = "") => `<a class="linkrow" href="${href}" ${/^http/.test(href) ? 'target="_blank" rel="noopener"' : ""}><span class="ib ${o}">${ic(ikon)}</span><span class="tx"><b>${judul}</b><span>${ket}</span></span>${ic("chev")}</a>`;
  view(`<div class="sec" style="margin-top:0"><h2>Zakat & sedekah</h2></div>
    ${CFG.ramadan ? baris("#/ramadan", "moon", "Sedekah Ramadan", "30 malam atau 10 malam terakhir", "o") : ""}
    ${baris("#/zakat", "calc", "Kalkulator zakat", "Penghasilan, emas, dagang, panen, fitrah")}
    ${baris("#/fidyah", "bowl", "Bayar fidyah", "Hitung dari jumlah hari puasa", "o")}
    ${baris("#/saldo", "wallet", "Sedekah terjadwal", "Tersalur otomatis setiap subuh")}
    ${baris("#/qurban", "heart", "Tabungan Qurban", "Menabung sampai Idul Adha", "o")}
    ${baris("#/pundi", "coins", "Pundi Sedekah", "Daftar atau kelola pundi di rumah")}
    <div class="sec"><h2>Layanan & kabar</h2></div>
    ${baris("#/ambulans", "ambulance", "Ambulans gratis", "Antar-jemput pasien dhuafa", "o")}
    ${baris("#/berita", "news", "Laporan penyaluran", "Foto dan cerita titipan yang tersalur")}
    ${waAdmin() ? baris(waLink(waAdmin(), "Assalamu'alaikum, saya ingin bertanya tentang zakat/donasi WIZ."), "wa", "Chat admin", waTampil(waAdmin()) + " · konsultasi & jemput zakat") : ""}
    ${baris("#/mitra", "trophy", "Jadi relawan afiliator", "Ajak orang berdonasi dan pantau hasilnya", "o")}
    <div class="sec"><h2>Isian otomatis</h2></div>
    <div class="card"><div class="hint" style="margin:0 0 4px">Diisi sekali, otomatis terisi saat berdonasi. Tersimpan di perangkat ini.</div>
      <label class="f" for="ak_nama">Nama</label><div class="inp"><input id="ak_nama" value="${esc(profile.nama)}" placeholder="Nama Anda"></div>
      <label class="f" for="ak_wa">Nomor WhatsApp</label><div class="inp"><span>+62</span><input id="ak_wa" inputmode="tel" value="${esc(profile.wa)}" placeholder="812xxxxxxx"></div>
      <button class="btn ghost block" style="margin-top:12px" id="ak_save">Simpan</button></div>
    <div class="sec"><h2>Pertanyaan umum</h2></div>
    <div style="display:grid;gap:8px">${faq.map(([q, a]) => `<details class="card"><summary>${q}</summary><p>${a}</p></details>`).join("")}</div>`);
  $("#ak_save").onclick = () => { profile.nama = $("#ak_nama").value.trim(); profile.wa = cleanWA($("#ak_wa").value); store.set("profil", profile); toast("Profil disimpan"); };
});

/* ---------- Portal fundraiser ---------- */
route(/^#\/mitra$/, async () => {
  header("Portal fundraiser"); nav("#/akun");
  let me = null; try { me = await api("fr/me"); } catch {}
  if (!me) return mitraAuth("daftar");
  let qbFr = null; try { qbFr = await api("fr/qurban"); } catch {}
  const link = (c) => `${origin}/c/${c.slug}?ref=${me.me.kode}`;
  view(`<section class="hero" style="padding:18px"><small>Fundraiser · kode ${esc(me.me.kode)}</small><h1 style="font-size:20px">Assalamu'alaikum, ${esc(me.me.nama.split(" ")[0])}</h1>
      <p style="margin:0">${me.me.status === "aktif" ? "Setiap donasi lewat tautan Anda tercatat otomatis dan Anda mendapat notifikasi WhatsApp." : "Akun Anda menunggu persetujuan admin."}</p></section>
    <div class="tiles" style="margin-top:12px"><div class="s"><small>Total terkumpul</small><b>${rpk(me.stat.total)}</b></div><div class="s"><small>Bulan ini</small><b>${rpk(me.stat.bulan_ini)}</b></div>
      <div class="s"><small>Donasi</small><b>${me.stat.n}</b></div><div class="s"><small>Peringkat</small><b>${me.rank ? "#" + me.rank : "-"} <small>dari ${me.peserta}</small></b></div></div>
    ${saldoCard(me)}
    ${me.apresiasi ? `<div class="info">${ic("trophy", 20)}<span>${esc(me.apresiasi)}</span></div>` : ""}
    <div class="sec"><h2>Tautan ajakan Anda</h2></div>
    <div class="linkrow"><span class="ib">${ic("link")}</span><span class="tx"><b>Semua program</b><span>${origin}/?ref=${esc(me.me.kode)}</span></span>
      <button class="btn ghost" style="padding:8px 10px" onclick="copy('${origin}/?ref=${me.me.kode}','Tautan')">${ic("copy", 18)}</button></div>
    <div class="linkrow"><span class="ib o">${ic("heart")}</span><span class="tx"><b>Tabungan Qurban</b><span>Peserta yang Anda ajak tercatat atas nama Anda</span></span>
      <button class="btn ghost" style="padding:8px 10px" aria-label="Salin tautan qurban" onclick="copy('${origin}/qurban?ref=${me.me.kode}','Tautan qurban')">${ic("copy", 18)}</button>
      <a class="btn green" style="padding:8px 10px" aria-label="Bagikan tautan qurban ke WhatsApp" target="_blank" rel="noopener" href="${waLink("", `Assalamu'alaikum, yuk ikut Tabungan Qurban WIZ Cabang ${CFG.cabang}. Menabung sedikit demi sedikit sesuai kemampuan, pelunasan sebelum Idul Adha:\n${origin}/qurban?ref=${me.me.kode}`)}">${ic("wa", 18)}</a></div>
    <div class="linkrow"><span class="ib">${ic("wallet")}</span><span class="tx"><b>Sedekah Terjadwal</b><span>Komisi tercatat setiap kali sedekah tersalur</span></span>
      <button class="btn ghost" style="padding:8px 10px" aria-label="Salin tautan sedekah terjadwal" onclick="copy('${origin}/saldo?ref=${me.me.kode}','Tautan sedekah terjadwal')">${ic("copy", 18)}</button>
      <a class="btn green" style="padding:8px 10px" aria-label="Bagikan tautan sedekah terjadwal ke WhatsApp" target="_blank" rel="noopener" href="${waLink("", sdAjakan(`${origin}/saldo?ref=${me.me.kode}`))}">${ic("wa", 18)}</a></div>
    ${CFG.ramadan ? `<div class="linkrow"><span class="ib o">${ic("moon")}</span><span class="tx"><b>Sedekah Ramadan</b><span>Komisi tercatat setiap malam sedekah tersalur</span></span>
      <button class="btn ghost" style="padding:8px 10px" aria-label="Salin tautan sedekah Ramadan" onclick="copy('${origin}/ramadan?ref=${me.me.kode}','Tautan sedekah Ramadan')">${ic("copy", 18)}</button>
      <a class="btn green" style="padding:8px 10px" aria-label="Bagikan sedekah Ramadan ke WhatsApp" target="_blank" rel="noopener" href="${waLink("", rmAjakan(`${origin}/ramadan?ref=${me.me.kode}`))}">${ic("wa", 18)}</a></div>` : ""}
    <div class="linkrow"><span class="ib">${ic("calc")}</span><span class="tx"><b>Kalkulator Zakat</b><span>Zakat yang ditunaikan lewat tautan ini tercatat atas nama Anda</span></span>
      <button class="btn ghost" style="padding:8px 10px" aria-label="Salin tautan kalkulator zakat" onclick="copy('${origin}/zakat?ref=${me.me.kode}','Tautan kalkulator zakat')">${ic("copy", 18)}</button>
      <a class="btn green" style="padding:8px 10px" aria-label="Bagikan kalkulator zakat ke WhatsApp" target="_blank" rel="noopener" href="${waLink("", zkAjakan(`${origin}/zakat?ref=${me.me.kode}`))}">${ic("wa", 18)}</a></div>
    ${me.campaigns.map((c) => `<div class="linkrow"><span class="ib o">${ic(c.ikon)}</span><span class="tx"><b>${esc(c.judul)}</b><span>${rpk(c.terkumpul)} terkumpul</span></span>
      <button class="btn ghost" style="padding:8px 10px" aria-label="Salin tautan" onclick="copy('${link(c)}','Tautan')">${ic("copy", 18)}</button>
      <a class="btn green" style="padding:8px 10px" aria-label="Bagikan ke WhatsApp" target="_blank" rel="noopener" href="${waLink("", `*${c.judul}*\n${link(c)}\n\n${c.cerita_wa || c.ringkas || ""}\n\nYuk ikut berbagi lewat WIZ Cabang ${CFG.cabang}. Donasi lewat tautan ini:\n${link(c)}`)}">${ic("wa", 18)}</a></div>`).join("")}
    ${qbFr && qbFr.peserta.length ? `<div class="sec"><h2>Peserta qurban yang Anda ajak</h2></div>
    <div class="tiles"><div class="s"><small>Peserta</small><b>${qbFr.ringkas.total}</b></div><div class="s"><small>Sudah lunas</small><b>${qbFr.ringkas.lunas}</b></div><div class="s"><small>Terkumpul</small><b>${rpk(qbFr.ringkas.terkumpul)}</b></div></div>
    <div class="card" style="display:grid;gap:10px">${qbFr.peserta.map((p) => { const st = QB_STATUS[p.status] || ["-", "warn"]; return `<div style="display:grid;gap:6px;padding-bottom:10px;border-bottom:1px solid var(--line)">
      <div style="display:flex;justify-content:space-between;gap:8px;align-items:flex-start"><div><b>${esc(p.nama)}</b><small style="display:block;color:var(--muted)">${esc(p.kode)} · ${p.jenis === "sapi" ? `Sapi ${p.bagian}/7` : "Kambing 1 ekor"}${p.kota ? " · " + esc(p.kota) : ""} · ${esc(p.tahun_hijriah)}</small></div><span class="tag ${st[1]}">${st[0]}</span></div>
      <div style="height:6px;border-radius:99px;background:#e6efeb;overflow:hidden"><i style="display:block;height:100%;width:${p.persen}%;background:#0a8a75"></i></div>
      <small style="color:var(--muted)">${rp(p.terkumpul)} dari ${rp(p.target)} · didaftarkan ${tgl(p.daftar)}</small>
      <small style="color:${p.komisi_siap ? "#0a8a75" : "var(--muted)"}">Komisi ${rp(p.komisi)} · ${p.komisi_siap ? "siap dicairkan" : "cair setelah lunas"}</small></div>`; }).join("")}</div>
    <p class="hint" style="margin:8px 0 0">Nomor WhatsApp peserta tidak ditampilkan demi privasi. Untuk data lengkap, hubungi admin WIZ.</p>` : ""}
    <div class="sec"><h2>Papan kebaikan</h2></div>
    <div class="card board">${me.leaderboard.map((x) => `<div class="r ${x.saya ? "me" : ""}"><span class="n">${x.rank}</span><span>${esc(x.nama)}${x.saya ? " (Anda)" : ""}</span><span class="am">${rpk(x.total)}</span></div>`).join("") || "<p>Belum ada data.</p>"}</div>
    <div class="sec"><h2>Donasi lewat tautan Anda</h2></div>
    <div class="card">${me.recent.length ? me.recent.map((d) => `<div class="drow"><span class="av">${esc(d.nama[0])}</span><span class="tx"><b>${esc(d.nama)} · ${rp(d.total)}</b><small style="color:var(--muted)">${esc(d.program || "")} · ${d.status === "paid" ? "lunas" : "menunggu"} · ${ago(d.waktu)}</small></span></div>`).join("") : `<p style="margin:0;color:var(--muted)">Belum ada. Bagikan tautan Anda ke keluarga, grup pengajian, dan rekan kerja.</p>`}</div>
    <button class="btn plain block" style="margin-top:12px" id="fr_out">${ic("logout", 18)} Keluar</button>`);
  $("#fr_out").onclick = async () => { await api("fr/logout", { method: "POST" }); router(); };
  $("#trf")?.addEventListener("submit", async (e) => {
    e.preventDefault(); const er = $("#trf_err"); er.hidden = true;
    const nominal = Math.round(Number($("#trf_nom").value) || 0), rekening = $("#trf_rek").value.trim();
    try { await api("fr/tarik", { method: "POST", body: { nominal, rekening } }); toast("Permintaan tarik saldo terkirim ke admin"); router(); }
    catch (x) { er.textContent = x.message; er.hidden = false; }
  });
});
// Kartu saldo komisi: saldo tersedia, status penarikan, dan form pengajuan tarik saldo
const TARIK_STATUS = { diajukan: ["Menunggu", "background:#FFF4DC;color:#8A5A00"], disetujui: ["Dibayar", "background:#E3F4EC;color:#0B6B4A"], ditolak: ["Ditolak", "background:#FBE6E3;color:#A23B2A"] };
function saldoCard(me) {
  const s = me.saldo || { tersedia: 0, diperoleh: 0, dibayar: 0, diajukan: 0 }, k = me.komisi || { persen: 0, tarik_min: 0 };
  const bisa = s.tersedia >= k.tarik_min && s.tersedia > 0;
  return `<div class="card" style="margin-top:12px">
    <small style="color:var(--muted)">Saldo komisi Anda</small>
    <div style="font-size:26px;font-weight:800;margin:2px 0">${rpk(s.tersedia)}</div>
    <small style="color:var(--muted)">Komisi ${k.persen}% dari donasi lunas lewat tautan Anda · diperoleh ${rpk(s.diperoleh)}${s.diajukan ? ` · menunggu persetujuan ${rpk(s.diajukan)}` : ""}</small>
    ${bisa ? `<form id="trf" novalidate style="margin-top:12px">
        <label class="f" for="trf_nom" style="margin-top:0">Jumlah yang ditarik</label><div class="inp"><span>Rp</span><input id="trf_nom" inputmode="numeric" value="${s.tersedia}"></div>
        <label class="f" for="trf_rek">Tujuan transfer</label><div class="inp"><input id="trf_rek" placeholder="Bank / e-wallet, nomor rekening, atas nama"></div>
        <div class="err" id="trf_err" hidden></div>
        <button class="btn primary block" style="margin-top:12px" type="submit">Ajukan tarik saldo</button>
        <small style="color:var(--muted);display:block;margin-top:6px">Minimal ${rpk(k.tarik_min)}. Admin akan memeriksa dan mengirim dana ke rekening tujuan.</small>
      </form>` : `<p style="margin:10px 0 0;color:var(--muted)">Penarikan dapat diajukan setelah saldo mencapai ${rpk(k.tarik_min)}.</p>`}
    ${me.tarik && me.tarik.length ? `<div class="sec" style="margin-top:14px"><h2 style="font-size:15px">Riwayat penarikan</h2></div>
      ${me.tarik.map((t) => `<div class="drow"><span class="tx"><b>${rpk(t.nominal)} · ${esc(t.rekening)}</b><small style="color:var(--muted)">${tgl(t.created_at)}${t.catatan ? " · " + esc(t.catatan) : ""}</small></span><span class="tag" style="${TARIK_STATUS[t.status]?.[1] || ""}">${TARIK_STATUS[t.status]?.[0] || t.status}</span></div>`).join("")}` : ""}
  </div>`;
}
function mitraAuth(mode) {
  view(`<section class="hero" style="padding:18px"><small>Program fundraiser</small><h1 style="font-size:20px">Ajak kebaikan, raih pahala yang terus mengalir</h1>
      <p style="margin:0">Dapatkan tautan ajakan pribadi. Setiap donasi lewat tautan Anda tercatat dan Anda menerima kabar via WhatsApp.</p></section>
    <div class="authtabs"><button class="${mode === "daftar" ? "on" : ""}" data-m="daftar">Daftar</button><button class="${mode === "masuk" ? "on" : ""}" data-m="masuk">Masuk</button></div>
    <form class="card" id="frf" novalidate>
      ${mode === "daftar" ? `<label class="f" for="fr_nama" style="margin-top:0">Nama lengkap</label><div class="inp"><input id="fr_nama" autocomplete="name"></div>` : ""}
      <label class="f" for="fr_wa" ${mode === "masuk" ? 'style="margin-top:0"' : ""}>Nomor WhatsApp</label><div class="inp"><span>+62</span><input id="fr_wa" inputmode="tel" value="${esc(profile.wa)}" placeholder="812xxxxxxx"></div>
      <label class="f" for="fr_pin">PIN 6 angka</label><div class="inp"><input id="fr_pin" inputmode="numeric" type="password" maxlength="6" autocomplete="${mode === "daftar" ? "new-password" : "current-password"}"></div>
      ${mode === "daftar" ? `<label class="f" for="fr_kota">Kota / kecamatan <small>(opsional)</small></label><div class="inp"><input id="fr_kota"></div>` : ""}
      <div class="err" id="fr_err" hidden></div>
      <button class="btn primary block" style="margin-top:14px" type="submit">${mode === "daftar" ? "Daftar jadi fundraiser" : "Masuk"}</button>
      ${mode === "masuk" ? `<div class="hint" style="text-align:center">Lupa PIN? Hubungi admin cabang untuk mengatur ulang.</div>` : ""}</form>`);
  $$("[data-m]").forEach((b) => (b.onclick = () => mitraAuth(b.dataset.m)));
  $("#frf").onsubmit = async (e) => {
    e.preventDefault(); const er = $("#fr_err"); er.hidden = true;
    const body = { wa: cleanWA($("#fr_wa").value), pin: $("#fr_pin").value.trim() };
    if (mode === "daftar") { body.nama = $("#fr_nama").value.trim(); body.kota = $("#fr_kota").value.trim(); }
    try { await api(mode === "daftar" ? "fr/register" : "fr/login", { method: "POST", body }); toast(mode === "daftar" ? "Selamat bergabung!" : "Berhasil masuk"); router(); }
    catch (x) { er.textContent = x.message; er.hidden = false; }
  };
}


/* ---------- Dokumentasi penyaluran ---------- */
function artCard(a, full = false) {
  return `<a class="cc ${full ? "full" : ""}" href="#/berita/${esc(a.slug)}">
    <span class="cv ${a.cover ? "" : "noimg"}" style="background:var(--green-50);color:var(--green-t)">${a.cover ? `<img src="${a.cover}" alt="" loading="lazy">` : ic("news", 44)}<span class="tag z">PENYALURAN</span></span>
    <span class="bd"><h3>${esc(a.judul)}</h3><p>${esc(a.ringkas || "")}</p>
      <span class="meta"><span>${tgl(a.tanggal ? a.tanggal + " 00:00:00" : a.created_at)}${a.lokasi ? " · " + esc(a.lokasi) : ""}</span>${a.penerima ? `<b>${a.penerima} penerima</b>` : ""}</span></span></a>`;
}
// Slide gambar: geser (sentuh), tombol panah, titik, dan berganti otomatis tiap 5 detik
let SLIDE_T = null;
function slider(urls, fallback = "", style = "") {
  if (!urls || !urls.length) return fallback;
  const n = urls.length;
  return `<div class="dhero slider" style="${style}" data-n="${n}"><div class="sl-track">${urls.map((u, i) => `<div class="sl-it"><img src="${u}" alt="" ${i ? 'loading="lazy"' : ""} data-zoom="${i}"></div>`).join("")}</div>
    ${n > 1 ? `<button class="sl-nav prev" aria-label="Sebelumnya">‹</button><button class="sl-nav next" aria-label="Berikutnya">›</button>
      <div class="sl-dots">${urls.map((_, i) => `<i class="${i ? "" : "on"}"></i>`).join("")}</div><span class="sl-count">1/${n}</span>` : ""}</div>`;
}
function initSlider() {
  clearInterval(SLIDE_T);
  const el = $(".slider"); if (!el) return;
  const tr = el.querySelector(".sl-track"), n = +el.dataset.n, dots = [...el.querySelectorAll(".sl-dots i")], cnt = el.querySelector(".sl-count");
  const idx = () => Math.round(tr.scrollLeft / tr.clientWidth);
  const go = (i) => tr.scrollTo({ left: ((i + n) % n) * tr.clientWidth, behavior: "smooth" });
  tr.addEventListener("scroll", () => { const i = idx(); dots.forEach((d, k) => d.classList.toggle("on", k === i)); if (cnt) cnt.textContent = `${i + 1}/${n}`; }, { passive: true });
  el.querySelector(".prev")?.addEventListener("click", () => { stop(); go(idx() - 1); });
  el.querySelector(".next")?.addEventListener("click", () => { stop(); go(idx() + 1); });
  dots.forEach((d, k) => d.addEventListener("click", () => { stop(); go(k); }));
  const stop = () => clearInterval(SLIDE_T);
  tr.addEventListener("touchstart", stop, { passive: true });
  // Ketuk gambar: lihat ukuran penuh
  tr.querySelectorAll("img").forEach((im) => im.addEventListener("click", () => { stop(); window.open(im.src, "_blank", "noopener"); }));
  if (n > 1 && !matchMedia("(prefers-reduced-motion: reduce)").matches) SLIDE_T = setInterval(() => { if (!document.body.contains(el)) return stop(); go(idx() + 1); }, 5000);
}

function artRow(a) {
  return `<a class="arow" href="#/berita/${esc(a.slug)}"><span class="th">${a.cover ? `<img src="${a.cover}" alt="" loading="lazy">` : ic("news", 26)}</span>
    <span class="tx"><b>${esc(a.judul)}</b><small>${tgl(a.tanggal ? a.tanggal + " 00:00:00" : a.created_at)}${a.lokasi ? " · " + esc(a.lokasi) : ""}</small></span>${ic("chev")}</a>`;
}
function renderBlocks(blocks) {
  const md = (t) => esc(t).replace(/\*\*(.+?)\*\*/g, "<b>$1</b>").replace(/\n/g, "<br>");
  return blocks.map((b) => {
    if (b.t === "p") return `<p>${md(b.text)}</p>`;
    if (b.t === "h") return `<h2>${esc(b.text)}</h2>`;
    if (b.t === "quote") return `<blockquote>${md(b.text)}${b.by ? `<cite>${esc(b.by)}</cite>` : ""}</blockquote>`;
    if (b.t === "img") return `<figure><img src="${b.src}" alt="${esc(b.caption || "Dokumentasi penyaluran")}" loading="lazy">${b.caption ? `<figcaption>${esc(b.caption)}</figcaption>` : ""}</figure>`;
    if (b.t === "video") {
      const cap = b.caption ? `<figcaption>${esc(b.caption)}</figcaption>` : "";
      if (b.kind === "youtube") return `<figure><div class="vid${b.tegak ? " tegak" : ""}"><iframe src="https://www.youtube-nocookie.com/embed/${esc(b.id)}" title="${esc(b.caption || "Video penyaluran")}" loading="lazy" allow="accelerometer; encrypted-media; gyroscope; picture-in-picture" allowfullscreen></iframe></div>${cap}</figure>`;
      if (b.kind === "embed") return `<figure><div class="vid${b.rasio === "9/16" ? " tegak" : ""}"><iframe src="${esc(b.src)}" title="${esc(b.caption || "Video penyaluran")}" loading="lazy" allow="autoplay; encrypted-media; picture-in-picture; fullscreen" allowfullscreen scrolling="no"></iframe></div>${cap}<a class="vid-alt" href="${esc(b.url)}" target="_blank" rel="noopener">Video tidak tampil? Buka di ${esc(b.host)} ↗</a></figure>`;
      if (b.kind === "file") return `<figure><video src="${b.src}" controls playsinline preload="metadata"></video>${cap}</figure>`;
      return `<a class="linkrow" href="${esc(b.url)}" target="_blank" rel="noopener"><span class="ib o">${ic("play")}</span><span class="tx"><b>${esc(b.caption || "Tonton video penyaluran")}</b><span>Buka di ${esc(b.host)}</span></span>${ic("chev")}</a>`;
    }
    return "";
  }).join("");
}
route(/^#\/berita$/, async () => {
  header("Laporan penyaluran"); nav("");
  const list = await api("public/articles?limit=50");
  view(list.length ? `<p class="hint" style="margin-top:0">Bukti titipan Anda sampai kepada yang berhak di ${esc(CFG.cabang)}.</p>${list.map((a) => artCard(a, true)).join("")}`
    : `<div class="empty"><div class="e">${ic("news", 32)}</div><b style="color:var(--ink)">Belum ada laporan</b><p>Dokumentasi penyaluran akan tampil di sini.</p></div>`);
});
route(/^#\/berita\/([\w-]+)$/, async (slug) => {
  const a = await api("public/articles/" + slug);
  header("Laporan penyaluran"); nav("");
  const tglK = tgl(a.tanggal ? a.tanggal + " 00:00:00" : a.created_at, { day: "numeric", month: "long", year: "numeric" });
  const foto = a.galeri && a.galeri.length ? a.galeri : a.cover ? [a.cover] : [];
  view(`${slider(foto)}
    <article class="art card" style="${foto.length ? "margin-top:-12px;position:relative" : ""}">
      <span class="tag z">LAPORAN PENYALURAN</span>${a.program ? ` <a class="tag i" href="#/c/${esc(a.program_slug)}">${esc(a.program)}</a>` : ""}
      <h1>${esc(a.judul)}</h1>
      <div class="ameta">${ic("calendar", 16)} ${tglK}${a.lokasi ? ` · ${esc(a.lokasi)}` : ""}</div>
      <div class="story">${renderBlocks(a.blocks)}</div>
      <p class="hint" style="margin:14px 0 0">Terima kasih kepada seluruh donatur yang telah menitipkan zakat, infak, dan sedekahnya melalui WIZ Cabang ${esc(CFG.cabang)}.</p>
    </article>
    ${a.lain.length ? `<div class="sec"><h2>Laporan lainnya</h2><a href="#/berita">Lihat semua</a></div>${a.lain.map(artRow).join("")}` : ""}
    <div style="height:80px"></div>`);
  const cta = document.createElement("div"); cta.className = "cta";
  const share = `${a.judul}\n\nLaporan penyaluran WIZ Cabang ${CFG.cabang}:\n${origin}/berita/${a.slug}${refNow() ? "?ref=" + refNow() : ""}`;
  cta.innerHTML = `<a class="btn ghost sh" aria-label="Bagikan" href="${waLink("", share)}" target="_blank" rel="noopener">${ic("share", 20)}</a><button class="btn primary" onclick="openDonate('${esc(a.program_slug || "infak-terbaik")}')">${a.program ? "Bantu program ini" : "Donasi sekarang"}</button>`;
  document.body.appendChild(cta); $("#nav").hidden = true;
});

/* ---------- Tabungan qurban (publik) ---------- */
const QB = { tab: "daftar", kode: "", wa: "", musim: null };
const QB_STATUS = { daftar: ["Belum menabung", "warn"], cicil: ["Sedang menabung", "ok"], lunas: ["Lunas", "ok"], disembelih: ["Sudah disembelih", "ok"], dibagikan: ["Sudah dibagikan", "ok"], batal: ["Dibatalkan", "warn"] };
const qbTgl = (s) => tgl(s, { day: "numeric", month: "long", year: "numeric" });
const qbOpsiBulan = (sel = 1) => Array.from({ length: 28 }, (_, i) => `<option value="${i + 1}" ${i + 1 === sel ? "selected" : ""}>Tanggal ${i + 1}</option>`).join("");
route(/^#\/qurban$/, async () => {
  header("Tabungan Qurban", "#/"); nav("");
  let d = { musim: null };
  try { d = await api("public/qurban"); } catch {}
  QB.musim = d.musim; QB.halaman = d.halaman || { narasi: "", dokumentasi: [] }; QB.penyetor = d.penyetor || [];
  if (!d.musim) return view(`<section class="hero" style="padding:18px"><small>Tabungan qurban</small><h1 style="font-size:20px">Pendaftaran belum dibuka</h1>
    <p style="margin:0">Pantau informasi terbaru dari WIZ Cabang ${esc(d.cabang || "")}.</p></section>${qbNarasi(QB.halaman.narasi)}${qbBawah(QB.halaman, [])}`);
  qbRender();
});
function qbRender() {
  const m = QB.musim;
  view(`${QB.halaman.cover ? `<img src="${esc(QB.halaman.cover)}" alt="Tabungan qurban WIZ" style="width:100%;aspect-ratio:16/9;object-fit:cover;border-radius:16px;margin-bottom:12px">` : ""}<section class="hero" style="padding:18px">
      <small>Idul Adha ${esc(m.tahun_hijriah)} · perkiraan ${qbTgl(m.tanggal_idul_adha)}</small>
      <h1 style="font-size:22px">Tabungan Qurban WIZ</h1>
      <p style="margin:0">Menabung sedikit demi sedikit sesuai kemampuan Anda. <b>Pelunasan paling lambat ${qbTgl(m.batas_pelunasan)}</b>${m.hari_ke_batas > 0 ? ` (${m.hari_ke_batas} hari lagi)` : ""}.</p>
    </section>${qbNarasi(QB.halaman.narasi)}
    <div class="tiles" style="margin-top:12px">
      <div class="s"><small>Kambing</small><b>${rp(m.harga_kambing)}</b><small>1 ekor</small></div>
      ${m.kelas_sapi?.length ? m.kelas_sapi.map((k) => `<div class="s"><small>Sapi kelas ${esc(k.kode.toUpperCase())}</small><b>${rp(k.harga)}</b><small>per bagian · 7 bagian = 1 sapi</small></div>`).join("") : `<div class="s"><small>Sapi</small><b>${rp(m.harga_sapi_bagian)}</b><small>per bagian · 7 bagian = 1 sapi</small></div>`}
    </div>
    <div class="seg" style="margin-top:14px">
      <button class="${QB.tab === "daftar" ? "on" : ""}" data-qb="daftar">Daftar qurban</button>
      <button class="${QB.tab === "cek" ? "on" : ""}" data-qb="cek">Cek tabungan saya</button>
    </div>
    <div id="qb_body" style="margin-top:12px"></div>${qbBawah(QB.halaman, QB.penyetor)}`);
  document.querySelectorAll("[data-qb]").forEach((b) => b.onclick = () => { QB.tab = b.dataset.qb; qbRender(); });
  QB.tab === "daftar" ? qbFormDaftar() : qbFormCek();
}
function qbNarasi(t) {
  t = String(t || "").trim();
  if (!t) return "";
  return `<section class="card" style="margin-top:12px"><h3 style="margin:0 0 8px">Tentang program ini</h3>${t.split(/\n\s*\n/).map((p) => `<p style="margin:0 0 10px;line-height:1.6">${esc(p).replace(/\n/g, "<br>")}</p>`).join("")}</section>`;
}
function qbVideo(v) {
  if (v.kind === "youtube") return `<div class="qb-vid"><iframe src="https://www.youtube-nocookie.com/embed/${esc(v.id)}" title="Video dokumentasi qurban" loading="lazy" allowfullscreen></iframe></div>`;
  if (v.kind === "embed") return `<div class="qb-vid ${v.rasio === "9/16" ? "tegak" : ""}"><iframe src="${esc(v.src)}" title="Video dokumentasi qurban" loading="lazy" allowfullscreen></iframe></div>`;
  return `<a class="btn ghost block" href="${esc(v.url)}" target="_blank" rel="noopener">Tonton video dokumentasi${v.host ? " di " + esc(v.host) : ""}</a>`;
}
function qbBawah(h, penyetor) {
  const dok = (h.dokumentasi || []).map((d) => `<section class="card" style="margin-top:12px;display:grid;gap:10px">
      <h3 style="margin:0">${esc(d.judul || "Dokumentasi qurban")}${d.tahun ? ` <small>· ${esc(d.tahun)}</small>` : ""}</h3>
      ${(d.video || []).map(qbVideo).join("")}
      ${(d.galeri || []).length ? `<div class="qb-gal">${d.galeri.map((s) => `<a href="${esc(s)}" target="_blank" rel="noopener"><img src="${esc(s)}" alt="Foto penyaluran qurban" loading="lazy"></a>`).join("")}</div>` : ""}
    </section>`).join("");
  const pen = penyetor.length ? `<section class="card" style="margin-top:12px"><h3 style="margin:0 0 4px">Sudah menabung</h3>
      <p class="hint" style="margin:0 0 10px">${penyetor.length} peserta sudah menyetorkan tabungannya. Barakallahu fiikum.</p>
      <div class="qb-names">${penyetor.map((p) => `<div><b>${esc(p.nama)}</b><small>${esc(p.paket)}</small></div>`).join("")}</div></section>` : "";
  return dok + pen;
}
function qbFormDaftar() {
  const m = QB.musim;
  $("#qb_body").innerHTML = `<form class="card" id="qb_daftar" novalidate style="display:grid;gap:10px">
    <label class="f">Jenis qurban</label>
    <div style="display:flex;gap:8px;flex-wrap:wrap">
      <label class="seg"><input type="radio" name="qb_jenis" value="kambing" checked> Kambing (1 ekor)</label>
      <label class="seg"><input type="radio" name="qb_jenis" value="sapi"> Sapi (bagian)</label>
    </div>
    <div id="qb_bagian_wrap" hidden>${m.kelas_sapi?.length ? `<label class="f" for="qb_kelas">Kategori sapi</label>
      <div class="inp"><select id="qb_kelas">${m.kelas_sapi.map((k) => `<option value="${esc(k.kode)}">Kelas ${esc(k.kode.toUpperCase())} · ${rp(k.harga)} per bagian</option>`).join("")}</select></div>` : ""}
      <label class="f" for="qb_bagian">Jumlah bagian sapi</label>
      <div class="inp"><select id="qb_bagian"></select></div></div>
    <label class="f" for="qb_nama">Nama peserta</label><div class="inp"><input id="qb_nama" autocomplete="name"></div>
    <label class="f" for="qb_atas">Atas nama qurban <small>(opsional)</small></label><div class="inp"><input id="qb_atas" placeholder="Kosongkan jika sama dengan nama"></div>
    <label class="f" for="qb_wa">Nomor WhatsApp</label><div class="inp"><input id="qb_wa" inputmode="tel" placeholder="0812 3456 7890"></div>
    <div class="hint">Wajib, untuk pengingat tabungan dan kuitansi.</div>
    <label class="f" for="qb_kota">Kota / kecamatan</label><div class="inp"><input id="qb_kota"></div>
    <label class="f" for="qb_tgl">Tanggal pengingat setiap bulan</label><div class="inp"><select id="qb_tgl">${qbOpsiBulan(1)}</select></div>
    <div class="err" id="qb_err" hidden></div>
    <button class="btn primary block" type="submit">Daftar qurban</button>
  </form>`;
  const qbIsiBagian = () => {
    const k = m.kelas_sapi?.length ? m.kelas_sapi.find((x) => x.kode === $("#qb_kelas")?.value) : null;
    const h = k ? k.harga : m.harga_sapi_bagian;
    $("#qb_bagian").innerHTML = [1, 2, 3, 4, 5, 6, 7].map((i) => `<option value="${i}">${i} bagian · ${rp(i * h)}${i === 7 ? " (1 sapi utuh)" : ""}</option>`).join("");
  };
  qbIsiBagian();
  if ($("#qb_kelas")) $("#qb_kelas").onchange = qbIsiBagian;
  document.querySelectorAll('input[name="qb_jenis"]').forEach((r) => r.onchange = () => { $("#qb_bagian_wrap").hidden = document.querySelector('input[name="qb_jenis"]:checked').value !== "sapi"; });
  $("#qb_daftar").onsubmit = async (e) => {
    e.preventDefault();
    const btn = e.target.querySelector("button[type=submit]"), err = $("#qb_err");
    const jenis = document.querySelector('input[name="qb_jenis"]:checked').value;
    const body = { jenis, kelas: jenis === "sapi" && $("#qb_kelas") ? $("#qb_kelas").value : null, bagian: jenis === "sapi" ? Number($("#qb_bagian").value) : 1, nama: $("#qb_nama").value.trim(), atas_nama: $("#qb_atas").value.trim(), wa: $("#qb_wa").value.trim(), kota: $("#qb_kota").value.trim(), pengingat_tgl: Number($("#qb_tgl").value), ref: refNow() };
    err.hidden = true; btn.disabled = true; btn.textContent = "Mendaftarkan…";
    try {
      const r = await api("public/qurban/daftar", { method: "POST", body });
      QB.kode = r.kode; QB.wa = body.wa; QB.tab = "cek";
      view(`<section class="hero" style="padding:18px"><small>Pendaftaran berhasil</small><h1 style="font-size:22px">Alhamdulillah, ${esc(body.nama)}</h1>
        <p style="margin:0">Kode qurban Anda: <b style="font-size:20px">${esc(r.kode)}</b><br>Simpan kode ini bersama nomor WhatsApp Anda untuk mengecek tabungan.</p></section>
        <button class="btn primary block" style="margin-top:12px" id="qb_lanjut">Mulai menabung</button>`);
      $("#qb_lanjut").onclick = () => qbRender();
    } catch (ex) { err.textContent = ex.message; err.hidden = false; btn.disabled = false; btn.textContent = "Daftar qurban"; }
  };
}
function qbFormCek() {
  $("#qb_body").innerHTML = `<form class="card" id="qb_cek" novalidate style="display:grid;gap:10px">
    <label class="f" for="qb_kode">Kode qurban</label><div class="inp"><input id="qb_kode" value="${esc(QB.kode)}" placeholder="QB-0001" autocapitalize="characters"></div>
    <label class="f" for="qb_wa2">Nomor WhatsApp terdaftar</label><div class="inp"><input id="qb_wa2" value="${esc(QB.wa)}" inputmode="tel"></div>
    <div class="err" id="qb_err2" hidden></div>
    <button class="btn primary block" type="submit">Lihat tabungan saya</button></form><div id="qb_dash" style="margin-top:12px"></div>`;
  $("#qb_cek").onsubmit = async (e) => {
    e.preventDefault();
    const btn = e.target.querySelector("button"), err = $("#qb_err2");
    err.hidden = true; btn.disabled = true;
    try { QB.kode = $("#qb_kode").value.trim().toUpperCase(); QB.wa = $("#qb_wa2").value.trim(); qbDashboard(await api("public/qurban/cek", { method: "POST", body: { kode: QB.kode, wa: QB.wa } })); }
    catch (ex) { err.textContent = ex.message; err.hidden = false; }
    finally { btn.disabled = false; }
  };
  if (QB.kode && QB.wa) $("#qb_cek").requestSubmit ? $("#qb_cek").requestSubmit() : null;
}
function qbDashboard(d) {
  const st = QB_STATUS[d.status] || ["-", "warn"];
  const bisaSetor = ["daftar", "cicil"].includes(d.status) && d.sisa > 0;
  const hari = d.hari_ke_batas;
  $("#qb_dash").innerHTML = `
    <div class="card" style="display:grid;gap:10px">
      <div style="display:flex;justify-content:space-between;gap:10px;align-items:flex-start"><div><small>Kode ${esc(d.kode)}</small><h3 style="margin:2px 0">${esc(d.nama)}</h3><small>${d.jenis === "sapi" ? `Sapi · ${d.bagian}/7 bagian` : "Kambing · 1 ekor"}</small></div>
        <span class="tag ${st[1]}">${st[0]}</span></div>
      <div style="height:10px;border-radius:99px;background:#e6efeb;overflow:hidden"><i style="display:block;height:100%;width:${d.persen}%;background:#0a8a75"></i></div>
      <div class="tiles"><div class="s"><small>Target</small><b>${rp(d.target)}</b></div><div class="s"><small>Terkumpul</small><b>${rp(d.terkumpul)}</b></div><div class="s"><small>Sisa</small><b>${rp(d.sisa)}</b></div></div>
      <div class="hint">Batas pelunasan ${qbTgl(d.batas)}${hari > 0 ? ` · ${hari} hari lagi` : hari === 0 ? " · hari ini" : ""}</div>
    </div>
    ${bisaSetor ? `<div class="card" style="margin-top:12px;display:grid;gap:10px">
      <h3 style="margin:0">Setor tabungan</h3>
      <div class="hint">Saran setoran: <b>${rp(d.saran)}</b>. Anda bebas mengubah nominal, minimal ${rp(d.min_setoran)}.</div>
      <label class="f" for="qb_nom">Nominal setoran</label><div class="inp"><span>Rp</span><input id="qb_nom" inputmode="numeric" value="${d.saran}"></div>
      <label class="f" for="qb_met">Cara bayar</label><div class="inp"><select id="qb_met"><option value="transfer">Transfer bank</option><option value="qris">QRIS</option></select></div>
      <div class="err" id="qb_err3" hidden></div>
      <button class="btn primary block" id="qb_setor">Setor sekarang</button></div>` : ""}
    <div class="card" style="margin-top:12px"><h3 style="margin:0 0 8px">Riwayat setoran</h3>
      ${d.setoran.length ? d.setoran.map((s) => `<a href="#/${s.status === "paid" ? "kuitansi" : "bayar"}/${esc(s.id)}" style="display:flex;justify-content:space-between;padding:8px 0;border-top:1px solid var(--line)">
        <span>${tgl(s.created_at)}<small style="display:block">${s.metode === "qris" ? "QRIS" : "Transfer"} · ${s.status === "paid" ? "Lunas" : s.status === "cancelled" ? "Dibatalkan" : s.status === "expired" ? "Kedaluwarsa" : "Menunggu bukti"}</small></span><b>${rp(s.total)}</b></a>`).join("") : `<p class="hint" style="margin:0">Belum ada setoran.</p>`}
    </div>
    ${d.status !== "batal" ? `<div class="card" style="margin-top:12px;display:grid;gap:10px">
      <h3 style="margin:0">Pengingat WhatsApp</h3>
      <label class="f" for="qb_ptgl">Tanggal pengingat setiap bulan</label><div class="inp"><select id="qb_ptgl">${qbOpsiBulan(d.pengingat_tgl)}</select></div>
      <label style="display:flex;gap:8px;align-items:center"><input type="checkbox" id="qb_paktif" ${d.pengingat_aktif ? "checked" : ""}> Kirim pengingat bulanan</label>
      <button class="btn ghost block" id="qb_simpan_p">Simpan pengaturan</button></div>` : ""}`;
  if (bisaSetor) $("#qb_setor").onclick = async (e) => {
    const btn = e.target, err = $("#qb_err3");
    const nominal = Number(String($("#qb_nom").value).replace(/\D/g, "")) || 0;
    err.hidden = true; btn.disabled = true; btn.textContent = "Menyiapkan pembayaran…";
    try {
      const r = await api("public/qurban/setor", { method: "POST", body: { kode: QB.kode, wa: QB.wa, nominal, metode: $("#qb_met").value } });
      location.hash = "#/bayar/" + r.id;
    } catch (ex) { err.textContent = ex.message; err.hidden = false; btn.disabled = false; btn.textContent = "Setor sekarang"; }
  };
  if (d.status !== "batal") $("#qb_simpan_p").onclick = async (e) => {
    const btn = e.target; btn.disabled = true;
    try { await api("public/qurban/pengaturan", { method: "POST", body: { kode: QB.kode, wa: QB.wa, pengingat_tgl: Number($("#qb_ptgl").value), pengingat_aktif: $("#qb_paktif").checked } }); toast("Pengaturan pengingat disimpan"); }
    catch (ex) { toast(ex.message); } finally { btn.disabled = false; }
  };
}

/* ---------- Saldo Sedekah terjadwal ---------- */
const SD_HARI = ["", "Senin", "Selasa", "Rabu", "Kamis", "Jumat", "Sabtu", "Ahad"];
const SD_JAM = Array.from({ length: 96 }, (_, i) => `${String(Math.floor(i / 4)).padStart(2, "0")}:${String((i % 4) * 15).padStart(2, "0")}`);
let SD_INFO = null;
// Pesan ajakan afiliator: tautan di atas dan di bawah
const sdAjakan = (u) => `*Sedekah Subuh, Tak Terlewat Lagi* 🌅
${u}

Assalamu'alaikum.

Pernah berniat sedekah setiap subuh, lalu terlewat karena pagi terlalu sibuk? Banyak dari kita mengalaminya.

Bayangkan besok pagi, selesai shalat Subuh, ponsel Anda bergetar: _"Alhamdulillah, sedekah Anda sudah tersalurkan."_ Hari baru dimulai, dan kebaikan Anda sudah berjalan.

Di WIZ Cabang ${CFG.cabang}, cukup isi saldo sekali. Setiap subuh tersalur sendiri, mulai *Rp1.000*, ke program yang Anda pilih: pendidikan, kesehatan, dakwah, atau kemanusiaan. Setiap sedekah dikabari lewat WhatsApp.

Rasulullah ﷺ bersabda: _"Amalan yang paling dicintai Allah adalah yang terus-menerus, walaupun sedikit."_ (HR. Bukhari dan Muslim)

Yuk, kita jaga bersama. Mulai di sini:
${u}`;
const sdInfo = async () => (SD_INFO = await api("public/saldo"));
const sdMetode = () => [...(CFG.gateway ? [["gateway", "Bayar otomatis (QRIS, VA, e-wallet)"]] : []), ...((CFG.rekening || []).length ? [["transfer", "Transfer bank"]] : []), ...(CFG.qris ? [["qris", "QRIS cabang"]] : [])];
const sdOpsiMetode = () => sdMetode().map(([v, l]) => `<option value="${v}">${esc(l)}</option>`).join("");
const sdOpsiJam = (pola, jam) => (/^ramadan/.test(pola || "") ? ["04:00", "21:00"] : SD_JAM).map((x) => `<option ${x === (jam || "04:30") ? "selected" : ""}>${x}</option>`).join("");
// Isian jadwal, dipakai saat mendaftar, menambah, dan mengubah
function sdJadwalForm(j = {}) {
  const hari = String(j.hari || "").split(",").filter(Boolean).map(Number), awal = j.campaign_id || (SD_INFO.program.find((c) => c.slug === "sedekah-subuh") || SD_INFO.program[0])?.id;
  const ada = SD_INFO.program.some((c) => c.id === awal);
  return `<label class="f" for="sd_prog">Program tujuan</label><div class="inp"><select id="sd_prog">${ada ? "" : `<option value="">Pilih program</option>`}${SD_INFO.program.map((c) => `<option value="${c.id}" ${c.id === awal ? "selected" : ""}>${esc(c.judul)}</option>`).join("")}</select></div>
    <label class="f" for="sd_nom">Nominal setiap sedekah</label><div class="inp"><span>Rp</span><input id="sd_nom" inputmode="numeric" value="${(j.nominal || 1000).toLocaleString("id-ID")}"></div>
    <div class="hint">Minimal ${rp(SD_INFO.min_sedekah)}.</div>
    <label class="f">Jadwal</label><div class="seg" id="sd_pola"><button type="button" data-pola="harian" class="${(j.pola || "harian") === "harian" ? "on" : ""}">Setiap hari</button><button type="button" data-pola="mingguan" class="${j.pola === "mingguan" ? "on" : ""}">Hari tertentu</button>${SD_INFO.ramadan ? `<button type="button" data-pola="ramadan" class="${j.pola === "ramadan" ? "on" : ""}">30 malam Ramadan</button><button type="button" data-pola="ramadan10" class="${j.pola === "ramadan10" ? "on" : ""}">10 malam terakhir</button>` : ""}</div>
    <div class="seg sd-hari" id="sd_hari" ${j.pola === "mingguan" ? "" : "hidden"}>${[1, 2, 3, 4, 5, 6, 7].map((h) => `<button type="button" data-h="${h}" aria-pressed="${hari.includes(h)}" class="${hari.includes(h) ? "on" : ""}">${SD_HARI[h]}</button>`).join("")}</div>
    <label class="f" for="sd_jam">Jam penyaluran (WITA)</label><div class="inp"><select id="sd_jam">${sdOpsiJam(j.pola, j.jam)}</select></div>
    <div class="hint">Diproses pada jam ini atau beberapa menit sesudahnya.</div>`;
}
function sdJadwalBind() {
  fmtInput($("#sd_nom"));
  $$("#sd_pola button").forEach((b) => (b.onclick = () => { $$("#sd_pola button").forEach((x) => x.classList.toggle("on", x === b)); $("#sd_hari").hidden = b.dataset.pola !== "mingguan"; $("#sd_jam").innerHTML = sdOpsiJam(b.dataset.pola, $("#sd_jam").value); }));
  $$("#sd_hari button").forEach((b) => (b.onclick = () => b.setAttribute("aria-pressed", b.classList.toggle("on"))));
}
const sdJadwalBaca = () => ({ campaign_id: Number($("#sd_prog").value), nominal_sedekah: num($("#sd_nom").value), pola: $("#sd_pola .on").dataset.pola, hari: $$("#sd_hari .on").map((b) => Number(b.dataset.h)), jam: $("#sd_jam").value });
async function sdKirim(btn, err, teks, fn) {
  const t = btn.innerHTML; btn.disabled = true; btn.textContent = teks; if (err) err.hidden = true;
  try { await fn(); } catch (e) { if (err) { err.textContent = e.message; err.hidden = false; err.scrollIntoView({ block: "center", behavior: "smooth" }); } else toast(e.message); }
  finally { btn.disabled = false; btn.innerHTML = t; }
}
function sdSheet(judul, isi, tombol) {
  $("#sheet").innerHTML = `<div class="sheet-h"><div class="grab"></div><div class="r"><h3 id="sheetTitle">${judul}</h3><button class="x" aria-label="Tutup" onclick="closeSheet()">${ic("x", 18)}</button></div></div>
    <div class="sheet-b">${isi}<div class="err" id="sd_serr" hidden></div></div><div class="sheet-f">${tombol}</div>`;
  $("#sheetBg").hidden = false; document.body.style.overflow = "hidden";
}

route(/^#\/saldo$/, async () => {
  header("Sedekah Terjadwal", "#/"); nav("");
  await sdInfo();
  const simpan = store.get("saldo_token", ""), metode = sdMetode();
  const bisa = SD_INFO.buka && metode.length && SD_INFO.program.length;
  view(`${simpan ? `<a class="btn green block" style="margin-bottom:12px" href="#/saldo/${esc(simpan)}">${ic("wallet", 20)} Buka saldo saya</a>` : ""}
    <img class="sd-judul" src="/assets/saldo-judul.jpg?v=1" width="1080" height="1080" alt="Sedekah subuh, tak terlewat lagi. Pilihan tujuan: rumah dakwah dan pesantren, pendidikan yatim dan dhuafa, kesehatan dan ambulans, modal usaha UMKM, bantuan kemanusiaan, dai pelosok dan mualaf.">
    ${bisa ? `<button class="btn primary block sd-ke">Mulai sedekah subuh saya</button>` : ""}
    <section class="sd-naskah">
      <h2>Bayangkan subuh Anda besok</h2>
      <p>Azan baru saja selesai. Rumah masih tenang. Anda melipat sajadah, lalu ponsel bergetar pelan:</p>
      <div class="sd-wa"><small>WIZ Cabang ${esc(CFG.cabang)} · 04.30</small>Alhamdulillah, sedekah Anda <b>Rp1.000</b> untuk <b>Sedekah Subuh</b> sudah tersalurkan otomatis.</div>
      <p>Hari baru saja dimulai, dan Anda sudah memberi. Rasakan tenangnya melangkah keluar rumah dengan hati seperti itu.</p>
      <h2>Niat itu sudah lama ada, bukan?</h2>
      <p>Hari pertama, kita semangat. Hari ketiga, bangun agak terlambat. Pekan berikutnya, pagi habis untuk anak, dapur, dan pekerjaan. Sedekah subuh pun menunggu “besok saja”.</p>
      <p>Hati Anda tidak berubah. Anda hanya butuh satu hal yang menjaga niat itu tetap berjalan, juga di pagi yang paling sibuk.</p>
      <blockquote>“Amalan yang paling dicintai Allah adalah yang terus-menerus, walaupun sedikit.”<cite>HR. Bukhari dan Muslim</cite></blockquote>
      <h2>Seribu rupiah, setiap subuh</h2>
      <p>Mungkin terasa kecil. Tetapi 100 orang yang istiqamah berarti Rp100.000 setiap subuh, dan Rp3.000.000 dalam sebulan. Anda bisa menjadi salah satu dari mereka.</p>
      <p>Dan setiap pagi, ada doa yang Rasulullah ﷺ kabarkan:</p>
      <blockquote>“Ya Allah, berikanlah ganti kepada orang yang berinfak.”<cite>Doa malaikat setiap pagi, HR. Bukhari dan Muslim</cite></blockquote>
    </section>
    ${SD_INFO.program.length ? `<div class="sec"><h2>Siapa yang ingin Anda bantu?</h2></div>
    <div class="hscroll sd-prog">${SD_INFO.program.map((c) => { const [fg, bg] = kc(c); return `<button type="button" class="cc" data-pilih="${c.id}"><span class="cv ${c.cover ? "" : "noimg"}" style="background:${bg};color:${fg}">${c.cover ? `<img src="${esc(c.cover)}" alt="" loading="lazy">` : ic(c.ikon, 44)}</span><span class="bd"><h3>${esc(c.judul)}</h3><p>${esc(c.ringkas || "")}</p><span class="sd-pl">${bisa ? "Pilih program ini" : ""}</span></span></button>`; }).join("")}</div>` : ""}
    <div class="sec"><h2>Caranya sekali saja</h2></div>
    <div class="card"><ol class="sd-cara"><li><b>Isi saldo</b>, misalnya Rp30.000. Cukup untuk 30 subuh.</li><li><b>Pilih</b> program, nominal, hari, dan jamnya.</li><li><b>Selesai.</b> Setiap subuh tersalur sendiri, dan Anda dikabari lewat WhatsApp.</li></ol>
      <p class="hint" style="margin:12px 0 0">Jadwal bisa dijeda atau dipindah ke program lain kapan saja. Saldo adalah titipan sedekah, jadi tidak bisa ditarik kembali.</p></div>
    ${!SD_INFO.buka ? `<div class="info">${ic("info", 20)}<span>Pendaftaran baru sedang ditutup. Donatur yang sudah terdaftar tetap bisa membuka saldonya.</span></div>`
    : !metode.length || !SD_INFO.program.length ? `<div class="info">${ic("info", 20)}<span>Pendaftaran belum bisa dilakukan karena metode pembayaran atau program belum diatur admin.</span></div>`
    : `<div class="sec" id="sd_mulai"><h2>${simpan ? "Daftarkan nomor lain" : "Titipkan sedekah subuh Anda"}</h2></div>
    <form class="card" id="sd_form" novalidate>
      <label class="f" for="sd_top" style="margin-top:0">Isi saldo awal</label><div class="inp"><span>Rp</span><input id="sd_top" inputmode="numeric" value="30.000"></div>
      <div class="hint">Minimal ${rp(SD_INFO.min_topup)}. <span id="sd_kira"></span></div>
      ${sdJadwalForm()}
      <label class="f">Sapaan</label><div class="seg" id="sd_sap">${["Bapak", "Ibu", "Kak"].map((x) => `<button type="button" class="${profile.sapaan === x ? "on" : ""}" data-sap="${x}">${x}</button>`).join("")}</div>
      <label class="f" for="sd_nama">Nama</label><div class="inp"><input id="sd_nama" autocomplete="name" value="${esc(profile.nama)}"></div>
      <label class="f" for="sd_wa">Nomor WhatsApp</label><div class="inp"><span>+62</span><input id="sd_wa" inputmode="tel" autocomplete="tel" value="${esc(profile.wa)}" placeholder="812xxxxxxx"></div>
      <div class="hint">Tautan pribadi dan kabar setiap sedekah dikirim ke nomor ini.</div>
      <label class="f" for="sd_met">Cara isi saldo</label><div class="inp"><select id="sd_met">${sdOpsiMetode()}</select></div>
      <label class="sd-cek"><input type="checkbox" id="sd_anon"> <span>Tampilkan nama saya sebagai "Hamba Allah"</span></label>
      <label class="sd-cek"><input type="checkbox" id="sd_setuju"> <span>Saya menitipkan dana ini kepada WIZ (akad <b>wakalah</b>) untuk disedekahkan sesuai jadwal saya. Saya paham saldo <b>tidak bisa ditarik kembali</b>, tetapi bisa dialihkan ke program infak atau sedekah lain.</span></label>
      <div class="err" id="sd_err" hidden></div>
      <button class="btn primary block" type="submit" style="margin-top:14px">Bismillah, saya mulai</button><p class="hint" style="text-align:center;margin-bottom:0">Langkah berikutnya: pembayaran.</p></form>`}
    <div class="sec"><h2>Sudah pernah mendaftar?</h2></div>
    <form class="card" id="sd_minta" novalidate><label class="f" for="sd_wa2" style="margin-top:0">Nomor WhatsApp terdaftar</label><div class="inp"><span>+62</span><input id="sd_wa2" inputmode="tel" placeholder="812xxxxxxx"></div>
      <div class="err" id="sd_err2" hidden></div><button class="btn ghost block" type="submit" style="margin-top:10px">Kirim tautan saldo ke WhatsApp</button></form>`);
  $("#sd_minta").onsubmit = (e) => { e.preventDefault(); sdKirim(e.target.querySelector("button"), $("#sd_err2"), "Mengirim…", async () => { await api("public/saldo/tautan", { method: "POST", body: { wa: $("#sd_wa2").value } }); toast("Bila nomor terdaftar, tautan dikirim ke WhatsApp Anda."); }); };
  if (!$("#sd_form")) return;
  const keForm = () => $("#sd_mulai").scrollIntoView({ behavior: matchMedia("(prefers-reduced-motion: reduce)").matches ? "auto" : "smooth" });
  $(".sd-ke").onclick = keForm;
  $$("[data-pilih]").forEach((b) => (b.onclick = () => { $("#sd_prog").value = b.dataset.pilih; keForm(); toast("Program dipilih"); }));
  sdJadwalBind(); fmtInput($("#sd_top"));
  const kira = () => { const s = num($("#sd_nom").value), n = s ? Math.floor(num($("#sd_top").value) / s) : 0; $("#sd_kira").textContent = n ? `Cukup untuk ${n.toLocaleString("id-ID")} kali sedekah.` : ""; };
  ["#sd_top", "#sd_nom"].forEach((s) => $(s).addEventListener("input", kira)); kira();
  $$("#sd_sap button").forEach((b) => (b.onclick = () => $$("#sd_sap button").forEach((x) => x.classList.toggle("on", x === b))));
  $("#sd_form").onsubmit = (e) => {
    e.preventDefault();
    sdDaftar(e.target, { ...sdJadwalBaca(), nominal: num($("#sd_top").value) });
  };
});
// Pendaftaran saldo, dipakai halaman sedekah terjadwal dan sedekah Ramadan
function sdDaftar(form, isian) {
    return sdKirim(form.querySelector("button[type=submit]"), $("#sd_err"), "Menyiapkan…", async () => {
      const b = { ...isian, nama: $("#sd_nama").value.trim(), sapaan: $("#sd_sap .on")?.dataset.sap || "", wa: $("#sd_wa").value, metode: $("#sd_met").value, anonim: $("#sd_anon").checked, setuju: $("#sd_setuju").checked, ref: refNow() };
      const r = await api("public/saldo/daftar", { method: "POST", body: b });
      Object.assign(profile, { nama: b.nama, sapaan: b.sapaan || profile.sapaan, wa: cleanWA(b.wa) }); store.set("profil", profile);
      if (r.sudah) { view(`<div class="success"><div class="ck">${ic("wa", 36)}</div><h2>Nomor ini sudah terdaftar</h2><p>Kami mengirim tautan saldo ke WhatsApp Anda. Buka tautan itu untuk top up atau mengatur jadwal.</p></div><a class="btn ghost block" href="#/">Kembali ke beranda</a>`); window.scrollTo(0, 0); return; }
      store.set("saldo_token", r.token);
      if (r.peringatan) toast(r.peringatan);
      if (r.topup?.payment_url) { location.href = r.topup.payment_url; return; }
      location.hash = `#/saldo/${r.token}${r.topup ? "/topup/" + r.topup.id : ""}`;
    });
}

const SD_ST = { selesai: ["Selesai", "z"], aktif: ["Aktif", "z"], tunggu: ["Menunggu saldo", "i"], jeda: ["Dijeda", "i"] };
// Kisi malam Ramadan: malam yang sudah tersalur diberi tanda
const rmKisi = (m) => { const isi = new Set(m.isi), n = m.hari - m.awal + 1; return `<div class="rm-kisi" role="img" aria-label="${isi.size} dari ${n} malam sudah tersalur">${Array.from({ length: n }, (_, i) => `<i class="${isi.has(i + m.awal) ? "on" : ""}">${i + m.awal}</i>`).join("")}</div><small>${isi.size} dari ${n} malam sudah tersalur</small>`; };
const SD_TOP = { pending: "Menunggu", paid: "Masuk", expired: "Kedaluwarsa", failed: "Gagal", cancelled: "Dibatalkan" };
route(/^#\/saldo\/([A-Z0-9]{24})(?:\?.*)?$/, async (token) => {
  header("Saldo Sedekah", "#/"); nav("");
  const base = "public/saldo/" + token;
  const [d] = await Promise.all([api(base), sdInfo()]);
  store.set("saldo_token", token);
  const muat = () => router(), tunggu = d.topup.find((t) => t.status === "pending"), kecil = Math.min(...d.jadwal.filter((j) => !["jeda", "selesai"].includes(j.status)).map((j) => j.nominal));
  const kurang = d.saldo > 0 && d.saldo < kecil && kecil < Infinity;
  view(`<section class="hero" style="padding:18px"><small>Assalamu'alaikum, ${esc(`${d.sapaan || ""} ${d.nama}`.trim())}</small><p style="margin:6px 0 0">Saldo sedekah</p><h1 style="font-size:32px;margin:0">${rp(d.saldo)}</h1>
      <p style="margin:6px 0 0">${d.kali ? `Sudah tersalur ${rp(d.tersalur)} dalam ${d.kali} kali sedekah.` : "Belum ada sedekah yang tersalur."}</p></section>
    ${tunggu ? `<a class="linkrow" style="margin-top:12px" href="#/saldo/${token}/topup/${esc(tunggu.id)}"><span class="ib o">${ic("clock")}</span><span class="tx"><b>Top up ${rp(tunggu.total)} ${tunggu.ada_bukti || tunggu.ada_klaim ? "sedang diperiksa admin" : "menunggu pembayaran"}</b><span>Ketuk untuk melihat</span></span>${ic("chev")}</a>` : ""}
    ${kurang ? `<div class="info">${ic("info", 20)}<span>Sisa saldo belum cukup untuk sedekah berikutnya (${rp(kecil)}). Anda bisa top up atau menyalurkan semua sisanya sekarang.</span></div>` : ""}
    ${d.ramadan_butuh > d.saldo && !tunggu ? `<div class="info">${ic("moon", 20)}<span>Sedekah Ramadan Anda memerlukan ${rp(d.ramadan_butuh)}. Top up <b>${rp(d.ramadan_butuh - d.saldo)}</b> lagi agar cukup sampai malam terakhir.</span></div>` : ""}
    ${!d.saldo && !tunggu ? `<div class="info">${ic("info", 20)}<span>Saldo kosong. Jadwal berjalan lagi setelah Anda top up.</span></div>` : ""}
    <div style="display:grid;gap:8px;margin-top:12px">
      ${tunggu ? "" : d.boleh_topup ? `<button class="btn primary block" id="sd_topup">${ic("wallet", 20)} Top up saldo</button>` : `<div class="hint" style="margin:0">Top up dibuka lagi setelah sisa saldo ${rp(d.batas_topup)} atau kurang (25% dari setoran terakhir).</div>`}
      ${d.saldo > 0 ? `<button class="btn ghost block" id="sd_salur">${ic("heart", 20)} Salurkan semua saldo sekarang</button>` : ""}</div>
    <div class="sec"><h2>Jadwal sedekah</h2>${d.jadwal.filter((j) => j.status !== "selesai").length < SD_INFO.maks_jadwal ? `<a href="#" id="sd_tambah">Tambah jadwal</a>` : ""}</div>
    ${d.jadwal.map((j) => { const [l, c] = SD_ST[j.status] || [j.status, "i"]; return `<div class="card sd-j"><div class="sd-jh"><b>${rp(j.nominal)}</b><span class="tag ${c}">${l}</span></div><div>${esc(j.program || "Program dihapus")}</div><small>${esc(j.teks[0].toUpperCase() + j.teks.slice(1))}</small>
      ${j.malam ? rmKisi(j.malam) : ""}
      ${j.program_aktif || j.status === "selesai" ? "" : `<div class="err">Program ini sudah ditutup. Ubah jadwal dan pilih program lain.</div>`}
      <div class="sd-ja">${j.status === "selesai" ? "" : `<button class="btn ghost" data-ubah="${j.id}">Ubah</button>`}${j.status === "selesai" ? "" : j.status === "jeda" ? (j.program_aktif ? `<button class="btn ghost" data-aksi="lanjut" data-id="${j.id}">Lanjutkan</button>` : "") : `<button class="btn ghost" data-aksi="jeda" data-id="${j.id}">Jeda</button>`}<button class="btn ghost" data-hapus="${j.id}" style="color:var(--danger)">Hapus</button></div></div>`; }).join("") || `<div class="card"><p style="margin:0;color:var(--muted)">Belum ada jadwal. Tambahkan agar saldo tersalur otomatis.</p></div>`}
    <div class="sec"><h2>Riwayat</h2></div><div class="card">${d.mutasi.map((m) => { const isi = `<span class="tx"><b>${esc(m.jenis === "topup" ? "Top up" : m.jenis === "sedekah" ? m.program || "Sedekah" : m.jenis === "kembali" ? "Dana kembali ke saldo" : "Koreksi admin")}</b><small>${tgl(m.created_at, { dateStyle: "medium", timeStyle: "short" })}</small></span><b class="${m.jumlah > 0 ? "sd-plus" : ""}">${m.jumlah > 0 ? "+" : "−"}${rp(Math.abs(m.jumlah))}</b>`;
      return m.donasi_id && m.program ? `<a class="sd-m" href="#/kuitansi/${esc(m.donasi_id)}">${isi}</a>` : `<div class="sd-m">${isi}</div>`; }).join("") || `<p style="margin:0;color:var(--muted)">Belum ada transaksi.</p>`}</div>
    ${d.topup.some((t) => t.status !== "paid") ? `<details class="card" style="margin-top:12px"><summary>Semua top up</summary>${d.topup.map((t) => `<a class="sd-m" href="#/saldo/${token}/topup/${esc(t.id)}"><span class="tx"><b>${SD_TOP[t.status] || t.status}</b><small>${tgl(t.created_at)}</small></span><b>${rp(t.total)}</b></a>`).join("")}</details>` : ""}
    <div class="sec"><h2>Pengaturan</h2></div>
    <div class="toggle"><span>Kabar WhatsApp setiap sedekah<br><small style="color:var(--muted)">Peringatan saldo habis tetap dikirim.</small></span><button class="sw ${d.notif_wa ? "on" : ""}" id="sd_nw" role="switch" aria-checked="${d.notif_wa}" aria-label="Kabar WhatsApp setiap sedekah"></button></div>
    <div class="toggle"><span>Sembunyikan nama saya<br><small style="color:var(--muted)">Tampil sebagai "Hamba Allah".</small></span><button class="sw ${d.anonim ? "on" : ""}" id="sd_an" role="switch" aria-checked="${d.anonim}" aria-label="Sembunyikan nama"></button></div>
    <div class="info">${ic("shield", 20)}<span>Halaman ini pribadi. Siapa pun yang memegang tautannya bisa mengatur saldo Anda, jadi jangan dibagikan. Saldo tidak bisa ditarik, hanya bisa disalurkan ke program infak dan sedekah.</span></div>
    ${kontakAdmin(`Assalamu'alaikum admin WIZ ${CFG.cabang}, saya ingin bertanya tentang Saldo Sedekah saya (${d.nama}).`)}`);
  const ganti = (id, k, v) => ($(id).onclick = async () => { try { await api(base, { method: "PUT", body: { [k]: !v } }); toast("Pengaturan disimpan"); muat(); } catch (e) { toast(e.message); } });
  ganti("#sd_nw", "notif_wa", d.notif_wa); ganti("#sd_an", "anonim", d.anonim);
  $("#sd_topup")?.addEventListener("click", () => {
    const m = sdMetode(), awal = d.ramadan_butuh > d.saldo ? Math.max(d.ramadan_butuh - d.saldo, SD_INFO.min_topup) : Math.max(d.topup.find((t) => t.status === "paid")?.nominal || 30000, SD_INFO.min_topup);
    if (!m.length) return toast("Metode pembayaran belum diatur admin.");
    sdSheet("Top up saldo", `<label class="f" for="tp_nom">Nominal</label><div class="inp"><span>Rp</span><input id="tp_nom" inputmode="numeric" value="${awal.toLocaleString("id-ID")}"></div><div class="hint">Minimal ${rp(Math.max(SD_INFO.min_topup, kecil < Infinity ? kecil : 0))}. Saldo tidak bisa ditarik kembali.</div>
      <label class="f" for="tp_met">Cara bayar</label><div class="inp"><select id="tp_met">${sdOpsiMetode()}</select></div>`, `<button class="btn primary block" id="tp_ok">Lanjut ke pembayaran</button>`);
    fmtInput($("#tp_nom"));
    $("#tp_ok").onclick = (e) => sdKirim(e.currentTarget, $("#sd_serr"), "Menyiapkan…", async () => { const t = await api(base + "/topup", { method: "POST", body: { nominal: num($("#tp_nom").value), metode: $("#tp_met").value } }); closeSheet(); if (t.payment_url) location.href = t.payment_url; else location.hash = `#/saldo/${token}/topup/${t.id}`; });
  });
  $("#sd_salur")?.addEventListener("click", () => {
    const pilih = d.jadwal.find((j) => j.program_aktif)?.campaign_id;
    sdSheet("Salurkan semua saldo", `<p style="margin:0 0 4px">Seluruh saldo <b>${rp(d.saldo)}</b> disedekahkan sekarang. Jadwal berhenti sampai Anda top up lagi. Tindakan ini tidak bisa dibatalkan.</p>
      <label class="f" for="sl_prog">Untuk program</label><div class="inp"><select id="sl_prog">${SD_INFO.program.map((c) => `<option value="${c.id}" ${c.id === pilih ? "selected" : ""}>${esc(c.judul)}</option>`).join("")}</select></div>`, `<button class="btn primary block" id="sl_ok">Ya, salurkan ${rp(d.saldo)}</button>`);
    $("#sl_ok").onclick = (e) => sdKirim(e.currentTarget, $("#sd_serr"), "Menyalurkan…", async () => { await api(base + "/salurkan", { method: "POST", body: { campaign_id: Number($("#sl_prog").value), saldo: d.saldo } }); closeSheet(); toast("Alhamdulillah, saldo sudah disalurkan."); muat(); });
  });
  const form = (j) => {
    sdSheet(j ? "Ubah jadwal" : "Tambah jadwal", sdJadwalForm(j || {}), `<button class="btn primary block" id="jd_ok">Simpan jadwal</button>`); sdJadwalBind();
    $("#jd_ok").onclick = (e) => sdKirim(e.currentTarget, $("#sd_serr"), "Menyimpan…", async () => { await api(base + "/jadwal" + (j ? "/" + j.id : ""), { method: j ? "PUT" : "POST", body: { ...sdJadwalBaca(), aktifkan: !!j && !j.program_aktif } }); closeSheet(); toast("Jadwal disimpan"); muat(); });
  };
  $("#sd_tambah")?.addEventListener("click", (e) => { e.preventDefault(); form(null); });
  $$("[data-ubah]").forEach((b) => (b.onclick = () => form(d.jadwal.find((j) => j.id === +b.dataset.ubah))));
  $$("[data-aksi]").forEach((b) => (b.onclick = () => sdKirim(b, null, "…", async () => { await api(`${base}/jadwal/${b.dataset.id}`, { method: "PUT", body: { aksi: b.dataset.aksi } }); toast(b.dataset.aksi === "jeda" ? "Jadwal dijeda" : "Jadwal dilanjutkan"); muat(); })));
  $$("[data-hapus]").forEach((b) => (b.onclick = () => {
    sdSheet("Hapus jadwal", `<p style="margin:0">Jadwal ini dihapus. Saldo Anda tidak berkurang.</p>`, `<button class="btn primary block" id="hp_ok">Ya, hapus jadwal</button>`);
    $("#hp_ok").onclick = (e) => sdKirim(e.currentTarget, $("#sd_serr"), "Menghapus…", async () => { await api(`${base}/jadwal/${b.dataset.hapus}`, { method: "DELETE" }); closeSheet(); toast("Jadwal dihapus"); muat(); });
  }));
});

route(/^#\/saldo\/([A-Z0-9]{24})\/topup\/(\w+)(?:\?.*)?$/, async (token, id) => {
  header("Top up saldo", "#/saldo/" + token); nav("");
  const base = `public/saldo/${token}/topup/${id}`;
  const cek = () => api(base + "/check", { method: "POST" });
  const draw = (t) => {
    const tot = rp(t.total), manual = t.metode !== "gateway", kembali = `<a class="btn ghost block" style="margin-top:10px" href="#/saldo/${token}">Lihat saldo saya</a>`;
    if (t.status === "paid") return view(`<div class="success"><div class="ck">${ic("check", 40)}</div><h2>Saldo bertambah ${tot}</h2><p>Jadwal sedekah Anda sudah aktif. Semoga Allah memudahkan keistiqamahan Anda.</p></div><a class="btn primary block" href="#/saldo/${token}">Lihat saldo & jadwal</a>`);
    const telat = t.status === "expired" && manual;
    if (t.status !== "pending" && !telat) return view(`<div class="statusbox"><span class="st failed">${SD_TOP[t.status] || t.status}</span><h2 style="margin:10px 0 4px">${tot}</h2><p style="color:var(--muted);margin:0">Top up ini tidak selesai. Saldo Anda tidak berubah.</p></div>${kembali}`);
    const nominal = `${tot.slice(0, -3)}<span class="unique">${tot.slice(-3)}</span>`;
    view(`<div class="statusbox"><span class="st ${telat ? "failed" : ""}">${telat ? "Kedaluwarsa" : ic("clock", 16) + (t.ada_bukti || t.ada_klaim ? " Diperiksa admin" : " Menunggu pembayaran")}</span><h2 style="margin:10px 0 2px">${tot}</h2><p style="margin:0;color:var(--muted);font-size:13.5px">Top up saldo sedekah · No. ${esc(t.id)}</p></div>
      ${telat ? `<div class="info">${ic("info", 20)}<span>Batas 24 jam sudah lewat. Bila Anda sudah terlanjur membayar, unggah buktinya di bawah.</span></div>` : t.metode === "gateway" ? `<p style="color:var(--muted);font-size:14px">Status berubah otomatis setelah pembayaran berhasil.</p>${t.payment_url ? `<a class="btn primary block" href="${esc(t.payment_url)}">${ic("bolt", 20)} Lanjutkan pembayaran</a>` : ""}`
      : t.metode === "transfer" ? `<p style="color:var(--muted);font-size:14px;margin:12px 0 4px">Transfer <b style="color:var(--ink)">tepat</b> sejumlah berikut. Kode unik ikut masuk ke saldo Anda.</p><div class="copyrow"><div><small>Total transfer</small><b>${nominal}</b></div><button onclick="copy('${t.total}','Nominal')">${ic("copy", 16)} Salin</button></div>
        ${(t.rekening || []).map((r) => `<div class="copyrow"><div><small>${esc(r.bank)} a.n. ${esc(r.an)}</small><b>${esc(r.no)}</b></div><button data-rek="${esc(r.no)}">${ic("copy", 16)} Salin</button></div>`).join("")}`
      : `<div class="qrbox" style="margin-top:12px"><img src="${esc(t.qris)}" alt="QRIS WIZ Cabang ${esc(CFG.cabang)}" style="width:240px;max-width:100%;border-radius:8px"><div class="amt-big">${nominal}</div><div class="hint">Pindai QRIS, lalu ketik nominal <b>tepat ${tot}</b>. Kode unik ikut masuk ke saldo Anda.</div></div>`}
      ${manual ? `<div class="sec"><h2>${t.ada_bukti ? "Bukti terkirim" : "Langkah terakhir: unggah bukti"}</h2></div>${t.ada_bukti ? `<div class="info">${ic("check", 20)}<span>Admin akan memeriksa, lalu saldo Anda bertambah dan kami kabari lewat WhatsApp.</span></div>`
        : `${t.ada_klaim ? `<div class="info">${ic("check", 20)}<span>Konfirmasi Anda sudah kami terima. Unggah bukti bila sempat, agar lebih cepat diperiksa.</span></div>` : ""}
        <label class="upload wajib" for="bukti">${ic("upload", 24)}<br><b style="color:var(--ink)">Unggah bukti pembayaran</b><br>Foto atau tangkapan layar<input type="file" id="bukti" accept="image/*"></label>${buktiGagalBox()}
        ${t.ada_klaim ? "" : `<button class="btn ghost block" style="margin-top:10px" id="klaim">${ic("check", 18)} Saya sudah membayar, bukti tidak bisa diunggah</button>`}`}
        <div class="info">${ic("shield", 20)}<span>Pastikan penerima atas nama <b>Wahdah Inspirasi Zakat</b>. WIZ tidak pernah meminta transfer ke rekening pribadi.</span></div>` : ""}
      ${kontakAdmin(`Assalamu'alaikum admin WIZ ${CFG.cabang}, saya sudah membayar top up Saldo Sedekah ${tot} (No. ${t.id}).`)}${kembali}
      ${t.status === "pending" && !t.ada_bukti && !t.ada_klaim ? `<button class="btn plain block" id="tp_batal" style="color:var(--danger)">Batalkan top up ini</button>` : ""}`);
    $$("[data-rek]").forEach((b) => (b.onclick = () => copy(b.dataset.rek, "No. rekening")));
    const up = $("#bukti"); if (up) up.onchange = () => { const f = up.files[0]; up.value = ""; if (f) unggahBukti(id, f, async () => draw(await cek()), base); };
    $$("#klaim, #klaim2").forEach((b) => (b.onclick = () => sdKirim(b, null, "Mengirim…", async () => { await api(base + "/klaim", { method: "POST" }); toast("Terima kasih, admin akan mencocokkan pembayaran Anda."); draw(await cek()); })));
    $("#tp_batal")?.addEventListener("click", (e) => sdKirim(e.currentTarget, null, "Membatalkan…", async () => { await api(base + "/batal", { method: "POST" }); toast("Top up dibatalkan"); location.hash = "#/saldo/" + token; }));
  };
  const t = await cek(); draw(t);
  if (t.status === "pending") payTimer = setInterval(async () => { try { const n = await cek(); if (n.status !== "pending") { clearInterval(payTimer); draw(n); } } catch {} }, t.metode === "gateway" ? 5000 : 15000);
});

/* ---------- Status pembayaran & kuitansi ---------- */
route(/^#\/(?:bayar|kuitansi)\/(\w+)$/, async (id) => {
  header("Status donasi", "#/riwayat"); nav("");
  const draw = async (d) => {
    if (d.status === "paid") {
      const z = d.jenis_dana === "zakat";
      view(`<div class="success"><div class="ck">${ic("check", 40)}</div>
          <h2>Jazakallahu khairan${d.anonim || !d.nama ? "" : ", " + esc(d.sapaan || "") + " " + esc(d.nama.split(" ")[0])}!</h2>
          <p>${z ? "Zakat" : "Donasi"} Anda sebesar <b style="color:var(--ink)">${rp(d.total)}</b> telah kami terima.</p></div>
        <div class="doa"><div class="ar">آجَرَكَ اللهُ فِيمَا أَعْطَيْتَ، وَبَارَكَ لَكَ فِيمَا أَبْقَيْتَ، وَجَعَلَهُ لَكَ طَهُورًا</div>
          <div class="tr">Semoga Allah memberi pahala atas apa yang engkau berikan, memberkahi harta yang engkau sisakan, dan menjadikannya penyuci bagimu.</div></div>
        ${receipt(d)}
        <a class="btn green block" style="margin-top:12px" target="_blank" rel="noopener" href="${waLink("", `Alhamdulillah, saya baru saja ${z ? "menunaikan zakat" : "berdonasi"} untuk "${d.campaign.judul}" lewat WIZ Cabang ${CFG.cabang}. Yuk ikut berbagi:\n${origin}/${refNow() ? "?ref=" + refNow() : ""}#/c/${d.campaign.slug}`)}">${ic("share", 20)} Ajak keluarga & teman</a>
        <a class="btn plain block" href="#/">Kembali ke beranda</a>`);
      return;
    }
    if (d.status === "expired" && d.metode !== "gateway" && !d.ada_bukti) {
      view(`<div class="statusbox"><span class="st failed">Kedaluwarsa</span><h2 style="margin:10px 0 4px">${rp(d.total)}</h2><p style="color:var(--muted);margin:0">Bukti transfer tidak diunggah dalam 24 jam.</p></div>
        <div class="sec"><h2>Sudah terlanjur transfer?</h2></div>
        <label class="upload wajib" for="bukti">${ic("upload", 24)}<br><b style="color:var(--ink)">Unggah bukti transfer</b><br>Donasi akan diperiksa kembali oleh admin<input type="file" id="bukti" accept="image/*"></label>
        ${buktiGagalBox()}
        <button class="btn ghost block" style="margin-top:10px" id="klaim">${ic("check", 18)} Saya sudah transfer, bukti tidak bisa diunggah</button>
        <a class="btn primary block" style="margin-top:12px" href="#/c/${d.campaign.slug}">Buat donasi baru</a>`);
      const upx = $("#bukti");
      upx.onchange = () => { const f = upx.files[0]; upx.value = ""; if (f) unggahBukti(id, f, async () => draw(await api("public/donations/" + id))); };
      $$("#klaim, #klaim2").forEach((b) => b.onclick = async () => { b.disabled = true;
        try { await api(`public/donations/${id}/klaim`, { method: "POST" }); toast("Terima kasih, admin akan mencocokkan transfer Anda."); draw(await api("public/donations/" + id)); } catch (x) { b.disabled = false; toast(x.message); } });
      return;
    }
    if (d.status !== "pending") {
      view(`<div class="statusbox"><span class="st failed">${d.status === "expired" ? "Kedaluwarsa" : d.status === "cancelled" ? "Dibatalkan" : "Gagal"}</span><h2 style="margin:10px 0 4px">${rp(d.total)}</h2><p style="color:var(--muted);margin:0">Pembayaran untuk "${esc(d.campaign.judul)}" tidak selesai.</p></div>
        <a class="btn primary block" style="margin-top:12px" href="#/c/${d.campaign.slug}">Coba donasi lagi</a>`); return;
    }
    const tot = rp(d.total);
    let body = "";
    if (d.metode === "gateway") body = `<p style="color:var(--muted);font-size:14px">Selesaikan pembayaran di halaman pembayaran. Status di sini berubah otomatis setelah pembayaran berhasil.</p>
      ${d.payment_url ? `<a class="btn primary block" href="${d.payment_url}">${ic("bolt", 20)} Lanjutkan pembayaran</a>` : ""}`;
    else if (d.metode === "transfer") body = `<p style="color:var(--muted);font-size:14px;margin:0 0 4px">Transfer <b style="color:var(--ink)">tepat</b> sejumlah berikut, termasuk 3 digit kode unik:</p>
      <div class="copyrow"><div><small>Total transfer</small><b>${tot.slice(0, -3)}<span class="unique">${tot.slice(-3)}</span></b></div><button onclick="copy('${d.total}','Nominal')">${ic("copy", 16)} Salin</button></div>
      ${(d.rekening || []).map((r) => `<div class="copyrow"><div><small>${esc(r.bank)} a.n. ${esc(r.an)}</small><b>${esc(r.no)}</b></div><button onclick="copy('${esc(r.no)}','No. rekening')">${ic("copy", 16)} Salin</button></div>`).join("")}`;
    else body = `<div class="qrbox"><img src="${d.qris}" alt="QRIS WIZ Cabang ${esc(CFG.cabang)}" style="width:240px;max-width:100%;border-radius:8px"><div class="amt-big">${tot.slice(0, -3)}<span class="unique">${tot.slice(-3)}</span></div>
      <div class="hint">Pindai QRIS, lalu ketik nominal <b>tepat ${tot}</b> (termasuk kode unik).</div></div>`;
    const manual = d.metode !== "gateway";
    view(`<div class="statusbox"><span class="st">${ic("clock", 16)} Menunggu pembayaran</span><h2 style="margin:10px 0 2px">${tot}</h2><p style="margin:0;color:var(--muted);font-size:13.5px">${esc(d.campaign.judul)} · No. ${esc(d.id)}</p></div>
      <div style="margin-top:12px">${body}</div>
      ${manual ? `<div class="sec"><h2>${d.ada_bukti ? "Bukti terkirim" : "Langkah terakhir: unggah bukti"}</h2></div>
        ${d.ada_bukti ? `<div class="info">${ic("check", 20)}<span>Bukti transfer sudah kami terima. Admin akan memverifikasi, lalu kuitansi dikirim ke WhatsApp Anda.</span></div>`
        : `${d.ada_klaim ? `<div class="info">${ic("check", 20)}<span>Konfirmasi Anda sudah kami terima. Admin akan mencocokkan transfer <b>${tot}</b> dengan mutasi rekening, lalu kuitansi dikirim ke WhatsApp Anda. Bila sempat, unggah bukti di bawah untuk mempercepat.</span></div>` : ""}
        <label class="upload wajib" for="bukti">${ic("upload", 24)}<br><b style="color:var(--ink)">Unggah bukti transfer</b><br>Foto atau tangkapan layar struk/mutasi<input type="file" id="bukti" accept="image/*"></label>
        ${buktiGagalBox()}
        ${d.ada_klaim ? "" : `<div class="hint"><b>Donasi Anda baru tercatat setelah bukti diunggah</b> atau Anda menekan "Saya sudah transfer". Batas 24 jam sejak donasi dibuat. Kuitansi dikirim ke WhatsApp setelah admin memverifikasi.</div>
        <button class="btn ghost block" style="margin-top:10px" id="klaim">${ic("check", 18)} Saya sudah transfer, bukti tidak bisa diunggah</button>`}`}` : ""}
      <div class="info">${ic("shield", 20)}<span>Pastikan penerima atas nama <b>Wahdah Inspirasi Zakat</b>. WIZ tidak pernah meminta transfer ke rekening pribadi.</span></div>
      ${kontakAdmin(`Assalamu'alaikum admin WIZ ${CFG.cabang}, saya sudah ${d.metode === "qris" ? "membayar lewat QRIS" : "transfer"} ${tot} untuk "${d.campaign.judul}" (No. ${d.id}). Berikut bukti transfernya:`)}
      <button class="btn ghost block" style="margin-top:12px" id="cek">${ic("repeat", 18)} Cek status</button>`);
    $("#cek").onclick = async () => { const n = await api(`public/donations/${id}/check`, { method: "POST" }); if (n.status !== "pending") draw(n); else toast("Belum terkonfirmasi. Status diperiksa otomatis."); };
    const up = $("#bukti");
    if (up) up.onchange = () => { const f = up.files[0]; up.value = ""; if (f) unggahBukti(id, f, async () => draw(await api("public/donations/" + id))); };
    $$("#klaim, #klaim2").forEach((b) => b.onclick = async () => {
      b.disabled = true;
      try { await api(`public/donations/${id}/klaim`, { method: "POST" }); toast("Terima kasih, admin akan mencocokkan transfer Anda."); draw(await api("public/donations/" + id)); }
      catch (x) { b.disabled = false; toast(x.message); }
    });
  };
  const d = await api("public/donations/" + id);
  const ids = store.get("riwayat", []); if (!ids.includes(id)) { ids.push(id); store.set("riwayat", ids.slice(-100)); }
  await draw(d);
  if (d.status === "pending") payTimer = setInterval(async () => {
    try { const n = await api(`public/donations/${id}/check`, { method: "POST" }); if (n.status !== "pending") { clearInterval(payTimer); draw(n); } } catch {}
  }, d.metode === "gateway" ? 5000 : 15000);
});
// Kotak saat unggah gagal: penyebab + jalan keluar
const buktiGagalBox = () => `<div class="bukti-err" id="bukti_err" hidden><b>Bukti belum terkirim</b><span></span>
  <small>Tidak apa-apa. Tekan tombol di bawah, admin akan mencocokkan transfer Anda lewat nominal unik. Atau kirim foto bukti lewat WhatsApp admin.</small>
  <button class="btn primary block" id="klaim2">${ic("check", 18)} Saya sudah transfer</button></div>`;
function receipt(d) {
  return `<div class="receipt">
    <div class="rr"><span>No. transaksi</span><b>${esc(d.id)}</b></div>
    <div class="rr"><span>Jenis dana</span><b><span class="tag ${d.jenis_dana === "zakat" ? "z" : "i"}">${esc(d.jenis_dana.toUpperCase())}</span></b></div>
    <div class="rr"><span>Program</span><b>${esc(d.campaign.judul)}</b></div>
    ${d.rincian ? `<div class="rr"><span>Rincian</span><b>${esc(d.rincian)}</b></div>` : ""}
    <div class="rr"><span>Atas nama</span><b>${d.anonim || !d.nama ? "Hamba Allah" : esc((d.sapaan || "") + " " + d.nama)}</b></div>
    <div class="rr"><span>Nominal</span><b>${rp(d.total)}</b></div>
    <div class="rr"><span>Metode</span><b>${{ gateway: "Pembayaran otomatis", transfer: "Transfer bank", qris: "QRIS", tunai: "Tunai", kotak: "Kotak amal", pundi: "Pundi", saldo: "Saldo sedekah" }[d.metode] || esc(d.metode)}</b></div>
    ${d.fundraiser ? `<div class="rr"><span>Diajak oleh</span><b>${esc(d.fundraiser)}</b></div>` : ""}
    ${d.pundi_kode ? `<div class="rr"><span>Kode pundi</span><b>${esc(d.pundi_kode)}</b></div>` : ""}
    ${d.kotak_kode ? `<div class="rr"><span>Kotak amal</span><b>${esc(d.kotak_kode)}</b></div>` : ""}
    <div class="rr"><span>Waktu</span><b>${tgl(d.paid_at, { dateStyle: "medium", timeStyle: "short" })}</b></div></div>`;
}

/* ---------- Lembar donasi ---------- */
let D = null;
function openDonate(slug, nominal = null, extra = {}) {
  const c = CAMPS.find((x) => x.slug === slug) || CAMPS.find((x) => x.slug === "infak-terbaik") || CAMPS[0];
  if (!c) { toast("Program belum dimuat. Coba lagi."); return; }
  const zak = c.jenis_dana === "zakat";
  D = { step: 1, c, nominal: nominal || (zak ? 0 : 50000), sapaan: profile.sapaan, nama: profile.nama, wa: profile.wa, anonim: false, doa: "",
    metode: CFG.gateway ? "gateway" : (CFG.rekening || []).length ? "transfer" : "qris", pundi: extra.pundi || "",
    // Rincian hitungan (fitrah/fidyah) hanya ikut bila nominal dan programnya tidak diubah
    rinci: extra.catatan ? { teks: extra.catatan, nominal, slug: c.slug } : null };
  if (extra.catatan) D.step = 2;
  $("#sheetBg").hidden = false; document.body.style.overflow = "hidden"; drawSheet();
}
function closeSheet() { $("#sheetBg").hidden = true; document.body.style.overflow = ""; }
$("#sheetBg").addEventListener("click", (e) => { if (e.target.id === "sheetBg") closeSheet(); });
addEventListener("keydown", (e) => { if (e.key === "Escape" && !$("#sheetBg").hidden) closeSheet(); });
function sheetHead(title) {
  return `<div class="sheet-h"><div class="grab"></div><div class="r">${D.step > 1 ? `<button class="x" aria-label="Kembali" onclick="D.step--;drawSheet()">${ic("back", 18)}</button>` : ""}
    <h3 id="sheetTitle">${title}</h3><button class="x" aria-label="Tutup" onclick="closeSheet()">${ic("x", 18)}</button></div>
    <div class="steps">${[1, 2].map((i) => `<i class="${i <= D.step ? "on" : ""}"></i>`).join("")}</div></div>`;
}
const rinciAktif = () => (D.rinci && D.rinci.nominal === D.nominal && D.rinci.slug === D.c.slug ? D.rinci.teks : "");
function pill() {
  const [fg, bg] = kc(D.c);
  return `<div class="prog-pill"><span class="pi" style="background:${bg};color:${fg}">${ic(D.c.ikon, 20)}</span><div>${D.c.jenis_dana === "zakat" ? "Zakat untuk" : D.c.jenis_dana === "fidyah" ? "Membayar" : "Berdonasi untuk"}<b>${esc(D.c.judul)}</b>${rinciAktif() ? `<small>${esc(rinciAktif())}</small>` : ""}</div>${D.step === 1 && !D.pundi ? `<button onclick="pickProg()">Ganti</button>` : ""}</div>`;
}
function pickProg() {
  $("#sheet").innerHTML = sheetHead("Pilih program") + `<div class="sheet-b" style="padding-top:12px">${CAMPS.map((c) => { const [fg, bg] = kc(c); return `<button class="prog" data-s="${c.slug}">
    <span class="pi" style="background:${bg};color:${fg}">${ic(c.ikon, 24)}</span><span class="tx"><h3>${esc(c.judul)}</h3><p>${esc(c.ringkas || "")}</p></span><span class="tag ${c.jenis_dana === "zakat" ? "z" : "i"}">${esc(c.jenis_dana)}</span></button>`; }).join("")}</div>`;
  $$("[data-s]").forEach((b) => (b.onclick = () => { D.c = CAMPS.find((x) => x.slug === b.dataset.s); drawSheet(); }));
}
function drawSheet() {
  const s = $("#sheet"), zak = D.c.jenis_dana === "zakat", min = CFG.min_donasi || 10000;
  if (D.step === 1) {
    const presets = zak ? [100000, 250000, 500000, 1000000, 2500000, 5000000] : [10000, 25000, 50000, 100000, 250000, 500000], pop = zak ? 500000 : 50000;
    s.innerHTML = sheetHead(zak ? "Tunaikan zakat" : D.c.jenis_dana === "fidyah" ? "Bayar fidyah" : "Infak & sedekah") + `<div class="sheet-b">${pill()}
      <label class="f">Pilih nominal</label>
      <div class="chips">${presets.map((v) => `<button class="chip ${D.nominal === v ? "on" : ""}" data-v="${v}">${v >= 1e6 ? (v / 1e6).toLocaleString("id-ID") + "jt" : v / 1000 + "rb"}${v === pop ? '<span class="pop">sering dipilih</span>' : ""}</button>`).join("")}</div>
      <label class="f" for="d_nom">Atau masukkan nominal lain</label>
      <div class="inp"><span>Rp</span><input id="d_nom" inputmode="numeric" value="${D.nominal ? D.nominal.toLocaleString("id-ID") : ""}" placeholder="Minimal ${min.toLocaleString("id-ID")}"></div>
      <div class="err" id="d_err" hidden>Minimal donasi ${rp(min)}.</div>
      ${D.c.jenis_dana === "fidyah" ? `<a class="btn ghost block" style="margin-top:12px" href="#/fidyah" onclick="closeSheet()">${ic("calc", 18)} Hitung dari jumlah hari</a>` : ""}
      ${zak ? `<a class="btn ghost block" style="margin-top:12px" href="#/zakat" onclick="closeSheet()">${ic("calc", 18)} Belum tahu jumlahnya? Hitung dulu</a>` : ""}
      </div><div class="sheet-f"><div class="sumbar"><span>Total</span><b id="d_tot">${rp(D.nominal)}</b></div><button class="btn primary block" id="d_next">Lanjutkan</button></div>`;
    const inp = $("#d_nom"); fmtInput(inp);
    inp.addEventListener("input", () => { D.nominal = num(inp.value); $("#d_tot").textContent = rp(D.nominal); $("#d_err").hidden = true; $$(".chip").forEach((c) => c.classList.toggle("on", +c.dataset.v === D.nominal)); });
    $$(".chip").forEach((c) => (c.onclick = () => { inp.value = (+c.dataset.v).toLocaleString("id-ID"); inp.dispatchEvent(new Event("input")); }));
    $("#d_next").onclick = () => { if (D.nominal < min) { $("#d_err").hidden = false; inp.focus(); return; } D.step = 2; drawSheet(); };
    return;
  }
  const methods = [];
  if (CFG.gateway) methods.push(["gateway", "Bayar otomatis", "QRIS, virtual account bank, GoPay, OVO, DANA, ShopeePay · terkonfirmasi instan", "bolt", true]);
  if ((CFG.rekening || []).length) methods.push(["transfer", "Transfer bank", CFG.rekening.map((r) => r.bank).join(", ") + " · pakai kode unik", "bank"]);
  if (CFG.qris) methods.push(["qris", "QRIS cabang", "Pindai QRIS lalu ketik nominal tepat", "qr"]);
  if (!methods.find((m) => m[0] === D.metode) && methods[0]) D.metode = methods[0][0];
  s.innerHTML = sheetHead("Data & pembayaran") + `<div class="sheet-b">${pill()}
    <label class="f">Sapaan</label><div class="seg">${["Bapak", "Ibu", "Kak"].map((x) => `<button class="${D.sapaan === x ? "on" : ""}" data-sp="${x}">${x}</button>`).join("")}</div>
    <label class="f" for="d_nama">Nama <small>(opsional)</small></label><div class="inp"><input id="d_nama" value="${esc(D.nama)}" placeholder="Nama Anda" ${D.anonim ? "disabled" : ""}></div>
    <div class="toggle"><span>Sembunyikan nama saya<br><small style="color:var(--muted)">Tampil sebagai "Hamba Allah". Nomor WhatsApp tetap wajib.</small></span><button class="sw ${D.anonim ? "on" : ""}" id="d_anon" role="switch" aria-checked="${D.anonim}" aria-label="Sembunyikan nama"></button></div>
    <label class="f" for="d_wa">Nomor WhatsApp <small style="color:var(--danger)">(wajib)</small></label><div class="inp"><span>+62</span><input id="d_wa" inputmode="tel" autocomplete="tel" required value="${esc(D.wa)}" placeholder="812xxxxxxx"></div>
    <div class="hint" style="margin-top:4px">Wajib, agar Anda menerima <b>instruksi pembayaran</b>, <b>pesan konfirmasi & kuitansi</b> saat donasi dikonfirmasi admin, dan agar admin bisa menghubungi Anda bila ada kendala (misalnya bukti transfer belum terkirim). Nomor tidak ditampilkan ke publik.</div>
    <div class="err" id="d_werr" hidden>Isi nomor WhatsApp yang aktif, contoh 812 3456 7890.</div>
    <label class="f" for="d_doa">Doa atau pesan <small>(opsional, tampil di halaman program)</small></label><div class="inp"><textarea id="d_doa" placeholder="Semoga menjadi amal jariyah untuk orang tua kami">${esc(D.doa)}</textarea></div>
    <label class="f">Metode pembayaran</label>
    ${methods.length ? methods.map(([id, t, sub, icn, best]) => `<button class="pay ${D.metode === id ? "on" : ""}" data-m="${id}"><span class="pl">${ic(icn, 20)}</span><span><b>${t}${best ? ' <span class="tag i" style="margin-left:4px">Tercepat</span>' : ""}</b><small>${sub}</small></span><span class="rd"></span></button>`).join("")
      : `<div class="err">Metode pembayaran belum diatur oleh admin cabang.</div>`}
    <div class="err" id="d_perr" hidden></div>
    ${kontakAdmin(`Assalamu'alaikum admin WIZ ${CFG.cabang}, saya ingin bertanya tentang donasi "${D.c.judul}".`)}
    </div><div class="sheet-f"><div class="sumbar"><span>${esc(D.c.judul)}</span><b>${rp(D.nominal)}</b></div><button class="btn primary block" id="d_pay" ${methods.length ? "" : "disabled"}>Bayar ${rp(D.nominal)}</button></div>`;
  const keep = () => { const n = $("#d_nama"); if (n && !n.disabled) D.nama = n.value.trim(); D.wa = cleanWA($("#d_wa").value); D.doa = $("#d_doa").value.trim(); };
  $$("[data-sp]").forEach((b) => (b.onclick = () => { keep(); D.sapaan = b.dataset.sp; drawSheet(); }));
  $("#d_anon").onclick = () => { keep(); D.anonim = !D.anonim; drawSheet(); };
  $$("[data-m]").forEach((b) => (b.onclick = () => { keep(); D.metode = b.dataset.m; drawSheet(); }));
  $("#d_wa").oninput = () => ($("#d_werr").hidden = true);
  $("#d_pay").onclick = async () => {
    keep();
    if (!/^8\d{8,12}$/.test(D.wa || "")) { $("#d_werr").hidden = false; $("#d_wa").focus(); $("#d_wa").scrollIntoView({ block: "center" }); return; }
    const btn = $("#d_pay"); btn.disabled = true; btn.textContent = "Memproses…";
    try {
      const r = await api("public/donations", { method: "POST", body: { campaign: D.c.slug, nominal: D.nominal, sapaan: D.sapaan, nama: D.anonim ? "" : D.nama, wa: D.wa, anonim: D.anonim, doa: D.doa,
        metode: D.metode, ref: refNow(), kotak_kode: kotakNow?.kode || "", pundi_kode: D.pundi, catatan: rinciAktif() } });
      profile.sapaan = D.sapaan; if (!D.anonim && D.nama) profile.nama = D.nama; if (D.wa) profile.wa = D.wa; store.set("profil", profile);
      const ids = store.get("riwayat", []); ids.push(r.id); store.set("riwayat", ids.slice(-100));
      closeSheet();
      if (r.payment_url) { location.href = r.payment_url; return; }
      location.hash = "#/bayar/" + r.id;
    } catch (x) { const e = $("#d_perr"); e.textContent = x.message; e.hidden = false; btn.disabled = false; btn.textContent = "Bayar " + rp(D.nominal); }
  };
}

/* ---------- Mulai ---------- */
(async function start() {
  try { [CFG, CAMPS] = await Promise.all([api("public/config"), api("public/campaigns")]); }
  catch (e) { view(`<div class="err-page">${ic("info", 40)}<p>Tidak bisa memuat aplikasi. Periksa koneksi internet Anda.</p><button class="btn ghost" onclick="location.reload()">Muat ulang</button></div>`); return; }
  document.title = `WIZ Cabang ${CFG.cabang} – Zakat, Infak & Sedekah`;
  if (!CFG.gateway && !(CFG.rekening || []).length && !CFG.qris) { const b = $("#demoBar"); b.textContent = "Aplikasi sedang disiapkan: metode pembayaran belum diatur oleh admin."; b.hidden = false; }
  if (refNow()) refInfo = await api("public/fundraiser/" + refNow()).catch(() => null);
  router();
})();

/* ---------- Slip setoran & surat persetujuan digital (tautan dari WhatsApp) ---------- */
let dokP = null;
function loadDok() {
  if (typeof DOK !== "undefined") return Promise.resolve();
  return dokP ||= new Promise((ok, no) => { const s = document.createElement("script"); s.src = "/assets/dokumen.js"; s.onload = ok; s.onerror = () => { dokP = null; no(new Error("Gagal memuat dokumen. Periksa sinyal.")); }; document.head.appendChild(s); });
}
async function dokPage(judul, data, render, nama, ket) {
  header(judul, "#/"); nav("");
  view(`<div class="card" style="text-align:center"><div class="skel" style="height:200px"></div><p class="hint">Menyiapkan dokumen…</p></div>`);
  await loadDok();
  const cv = await render(data);
  view(`<div class="card">${ket}</div><div class="dokprev"><img src="${cv.toDataURL("image/png")}" alt="${esc(judul)}"></div>
    <div class="row" style="display:flex;gap:8px;margin-top:12px"><button class="btn ghost" style="flex:1" id="dk_dl">${ic("download", 20)} Unduh</button><button class="btn primary" style="flex:1" id="dk_sh">${ic("share", 20)} Bagikan</button></div>
    <p class="hint" style="text-align:center;margin-top:14px">Dokumen resmi WIZ Cabang ${esc(CFG.cabang)}. Pertanyaan? <a href="${waLink(CFG.wa_admin, "Assalamu'alaikum, saya ingin bertanya tentang " + judul.toLowerCase() + ".")}" target="_blank" rel="noopener">Chat admin</a></p>`);
  $("#dk_dl").onclick = () => DOK.download(cv, nama);
  $("#dk_sh").onclick = () => DOK.share(cv, nama, judul + " WIZ Cabang " + CFG.cabang);
}
route(/^#\/slip\/([\w-]+)$/, async (token) => {
  const s = await api("public/slip/" + token);
  await dokPage("Slip setoran ZIS", s, (d) => DOK.slip(d), `slip-${s.no}.png`,
    `<b>Jazakumullahu khairan, ${esc(s.nama)}.</b><p class="hint" style="margin:4px 0 0">Setoran No. ${esc(s.no)} sebesar <b>${rp(s.total)}</b> telah diterima petugas ${esc(s.petugas || "")}.${s.batal ? " <b style='color:#B42318'>Slip ini dibatalkan.</b>" : ""}</p>`);
});
route(/^#\/surat\/([\w-]+)$/, async (token) => {
  const s = await api("public/surat/" + token);
  await dokPage("Surat persetujuan", s, (d) => DOK.surat(d), `surat-persetujuan-${s.kode}.png`,
    `<b>Ahlan wa sahlan, ${esc(s.nama)}.</b><p class="hint" style="margin:4px 0 0">Anda terdaftar sebagai Donatur Pundi Sedekah dengan kode <b>${esc(s.kode)}</b>. Pundi dijemput petugas setiap bulan dan slip setoran dikirim ke WhatsApp Anda.</p>`);
});

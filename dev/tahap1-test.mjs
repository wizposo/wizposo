// Uji Donasi Saya, kabar penyaluran otomatis, dan sedekah Ramadan. Jalankan setelah api-test.mjs pada server MOCK=1 yang sama.
const HOST = "http://localhost:8788", B = HOST + "/api/";
const call = async (method, path, body, cookie = "", h = {}) => {
  const r = await fetch(B + path, { method, headers: { "content-type": "application/json", cookie, origin: HOST, ...h }, body: body ? JSON.stringify(body) : undefined });
  const t = await r.text(); let data; try { data = JSON.parse(t); } catch { data = t; }
  return { s: r.status, data, sc: (r.headers.get("set-cookie") || "").split(";")[0], raw: r.headers.get("set-cookie") || "" };
};
let gagal = 0; const ok = (c, m) => { console.log((c ? "✓ " : "✗ ") + m); if (!c) { gagal++; process.exitCode = 1; } };
const post = (p, b) => fetch(HOST + p, { method: "POST", body: JSON.stringify(b) });
const sql = (s, ...args) => post("/__sql", { sql: s, args });
const get = async (s, ...args) => (await post("/__get", { sql: s, args })).json();
const besok = (t) => new Date(Date.parse(t) + 864e5).toISOString().slice(0, 10);
const cron = async (tgl, jam) => (await post("/__saldo", { tgl, besok: besok(tgl), jam, hari: ((new Date(tgl).getUTCDay() + 6) % 7) + 1 })).json();
const sent = async () => (await fetch(HOST + "/__sent")).json();
const tidur = (ms) => new Promise((r) => setTimeout(r, ms));
const adm = (await call("POST", "admin/login", { email: "admin@wiz.id", password: "rahasia123" })).sc;
await call("PUT", "admin/settings", { wa_admin: "081299990000", fonnte_token: "tok", notif_donatur: true, notif_admin: false, notif_pundi: false, rekening: [{ bank: "BSI", no: "7123", an: "Wahdah Inspirasi Zakat" }], ramadan_mulai: "2027-02-08", ramadan_lebaran: "2027-03-10", ramadan_aktif: true }, adm);
await sql("INSERT OR REPLACE INTO settings(key,value) VALUES('situs_url',?)", JSON.stringify("https://wizposo.pages.dev"));
const camps = (await call("GET", "public/campaigns")).data, infak = camps.filter((c) => c.jenis_dana === "infak"), P = infak[0], P2 = infak[1], Z = camps.find((c) => c.jenis_dana === "zakat"), F = camps.find((c) => c.jenis_dana === "fidyah");
const lunas = async (wa, nama, camp, nominal, x = {}) => { const r = await call("POST", "admin/donations", { campaign_id: camp.id, nominal, metode: "tunai", nama, wa, sapaan: "Ibu", ...x }, adm); if (r.s >= 300) throw new Error(JSON.stringify(r.data)); return r.data.id; };

/* ---------- Donasi Saya ---------- */
const A = "081366660001", A62 = "6281366660001", BB = "081366660002";
const d1 = await lunas(A, "Aminah {x|y}", P, 100000), d2 = await lunas(A, "Aminah {x|y}", Z, 250000), d3 = await lunas(BB, "Budi", P, 77000);
await sql("UPDATE donations SET paid_at='2025-12-31 17:00:00' WHERE id=?", d2);
const kodeDari = async (wa) => { await tidur(150); const m = (await sent()).filter((x) => x.t === wa && /Kode masuk/.test(x.m)).at(-1); return m?.m.match(/\*(\d{6})\*/)?.[1]; };
let r = await call("GET", "donatur/saya"); ok(r.s === 401, "tanpa masuk: ditolak");
r = await call("POST", "donatur/kode", { wa: "123" }); ok(r.s === 400, "nomor tidak sah ditolak");
r = await call("POST", "donatur/kode", { wa: "081399998888" }); const jwb = JSON.stringify(r); await tidur(150);
ok(r.s === 200 && !(await sent()).some((m) => m.t === "6281399998888"), "nomor tak dikenal: tidak dikirimi WA");
r = await call("POST", "donatur/kode", { wa: "+62 813-6666-0001" }); ok(JSON.stringify(r) === jwb, "jawaban sama untuk nomor dikenal dan tidak");
let k = await kodeDari(A62); ok(/^\d{6}$/.test(k || ""), "kode 6 angka terkirim ke WhatsApp");
ok(!(await get("SELECT pesan FROM wa_antrean WHERE label='Kode masuk donatur'")).some((x) => x.pesan.includes(k)), "kode disamarkan di riwayat pesan admin");
ok(!(await get("SELECT hash FROM donatur_kode")).some((x) => x.hash.includes(k)), "kode disimpan sebagai hash");
const n0 = (await sent()).length; await call("POST", "donatur/kode", { wa: A }); await tidur(150); ok((await sent()).length === n0, "minta ulang dalam 60 detik tidak mengirim lagi");
r = await call("POST", "donatur/masuk", { wa: BB, kode: k }); ok(r.s === 400 && !r.sc, "kode nomor lain tidak berlaku");
r = await call("POST", "donatur/masuk", { wa: A, kode: k === "111111" ? "222222" : "111111" }); ok(r.s === 400, "kode salah ditolak");
r = await call("POST", "donatur/masuk", { wa: A, kode: k }); const ck = r.sc; ok(r.s === 200 && ck.startsWith("wiz_dn=") && /HttpOnly/.test(r.raw), "kode benar: masuk dengan cookie HttpOnly");
r = await call("POST", "donatur/masuk", { wa: A, kode: k }); ok(r.s === 400, "kode hanya sekali pakai");
r = await call("GET", "donatur/saya", null, ck); const saya = r.data;
ok(saya.donasi.length === 2 && saya.donasi.every((d) => [d1, d2].includes(d.id)) && !JSON.stringify(saya).includes("77000"), "hanya donasi milik sendiri yang tampil");
ok(saya.tahun.some((t) => t.tahun === "2026" && t.jenis === "zakat" && t.total === 250000), "tahun dihitung memakai WITA (31 Des 17.00 UTC = 1 Jan)");
ok(!JSON.stringify(saya).includes(A62) && /••••/.test(saya.wa), "nomor lengkap tidak dikirim ke halaman");
ok((await call("GET", "admin/dashboard", null, ck)).s === 401 && (await call("GET", "fr/me", null, ck)).s === 401, "sesi donatur tidak bisa membuka admin atau portal afiliator");
ok((await call("GET", "donatur/saya", null, adm.replace("wiz_adm", "wiz_dn"))).s === 401, "sesi admin tidak bisa dipakai sebagai donatur");
ok((await call("GET", "donatur/saya", null, ck.slice(0, -3) + "abc")).s === 401, "cookie yang diubah ditolak");
ok((await call("POST", "donatur/masuk", { wa: A, kode: k }, "", { origin: "https://jahat.example" })).s === 403, "permintaan dari situs lain ditolak");
await sql("UPDATE donatur_kode SET dibuat=datetime('now','-2 minutes')"); await call("POST", "donatur/kode", { wa: BB }); k = await kodeDari("6281366660002");
await Promise.all(Array.from({ length: 12 }, () => call("POST", "donatur/masuk", { wa: BB, kode: k === "000001" ? "000002" : "000001" })));
r = await call("POST", "donatur/masuk", { wa: BB, kode: k }); ok(r.s === 400, "setelah 5 kali salah (serentak), kode benar pun hangus");
await sql("UPDATE donatur_kode SET dibuat=datetime('now','-2 minutes')"); await call("POST", "donatur/kode", { wa: BB }); k = await kodeDari("6281366660002");
await sql("UPDATE donatur_kode SET dibuat=datetime('now','-11 minutes')"); ok((await call("POST", "donatur/masuk", { wa: BB, kode: k })).s === 400, "kode lewat 10 menit kedaluwarsa");
for (let i = 0; i < 6; i++) { r = await call("POST", "donatur/kode", { wa: BB }); await sql("UPDATE donatur_kode SET dibuat=datetime('now','-2 minutes')"); }
ok(r.s === 429, "maksimal 6 kode per nomor per hari");
for (let i = 0; i < 41; i++) r = await call("POST", "donatur/kode", { wa: "0813555" + String(10000 + i) }, "", { "cf-connecting-ip": "9.9.9.9" }); ok(r.s === 429, "permintaan berlebihan dari satu jaringan dibatasi");
r = await call("POST", "donatur/keluar", {}, ck); ok((await call("GET", "donatur/saya", null, r.sc)).s === 401, "keluar menghapus sesi");

/* ---------- Kabar otomatis ---------- */
const C = "6281366660003", Dd = "6281366660004";
await lunas("081366660003", "Cici", P2, 50000); await lunas("081366660003", "Cici", P2, 60000); await lunas("081366660004", "Dodi", P2, 50000);
await sql("INSERT INTO wa_berhenti(wa,status) VALUES(?, 'menunggu')", Dd);
const kbr = async (wa) => (await get("SELECT * FROM wa_antrean WHERE label='Kabar penyaluran' AND wa=?", wa));
r = await call("GET", "admin/kabar/" + P2.id, null, adm); const jml = r.data.n; ok(jml >= 1 && r.data.wa_siap, "admin melihat jumlah penerima: " + jml);
ok((await call("GET", "admin/kabar/" + P2.id)).s === 401, "jumlah penerima hanya untuk pengurus");
const art = { judul: "Sembako {a|b} untuk *Lansia*", campaign_id: P2.id, lokasi: "Poso Kota", blocks: [{ t: "p", text: "Alhamdulillah 20 paket tersalur." }] };
r = await call("POST", "admin/articles", { ...art, status: "draf", kabari: true }, adm); const aid = r.data.id; ok(!r.data.kabar && !(await kbr(C)).length, "draf tidak mengirim kabar");
r = await call("PUT", "admin/articles/" + aid, { ...art, status: "terbit", kabari: true }, adm); await tidur(400);
let q = await kbr(C); ok(r.data.kabar.n === jml && q.length === 1, "terbit: tiap donatur dapat satu pesan walau donasinya beberapa kali");
ok(q[0].pesan.includes("Cici") && q[0].pesan.includes("/berita/" + r.data.slug) && !/[{}|]/.test(q[0].pesan) && /BERHENTI/.test(q[0].pesan), "pesan berisi nama, tautan laporan, dan cara berhenti");
ok(q[0].status === "terkirim", "pesan langsung dikirim di latar belakang"); ok(!(await kbr(Dd)).length, "nomor yang minta berhenti tidak dikirimi"); ok(!(await kbr(A62)).length, "donatur program lain tidak dikirimi");
r = await call("PUT", "admin/articles/" + aid, { ...art, status: "terbit", kabari: true }, adm); ok(r.data.kabar.n === 0 && (await kbr(C)).length === 1, "simpan ulang tidak mengirim dua kali");
r = await call("POST", "admin/articles", { ...art, status: "terbit" }, adm); ok(!r.data.kabar && (await kbr(C)).length === 1, "tanpa centang: tidak ada pesan");
const rr = await Promise.all([1, 2, 3].map(() => call("PUT", "admin/articles/" + r.data.id, { ...art, status: "terbit", kabari: true }, adm))); ok(rr.filter((x) => x.data.kabar?.n > 0).length === 1 && (await kbr(C)).length === 2, "klik ganda serentak hanya mengirim sekali");
r = await call("POST", "admin/articles", { ...art, campaign_id: "", status: "terbit", kabari: true }, adm); ok(r.s === 201 && r.data.kabar.n === 0, "laporan tanpa program: terbit tanpa pesan");
r = await call("POST", `admin/campaigns/${P2.id}/updates`, { judul: "Tahap 2 berjalan", isi: "Penyaluran berikutnya Jumat.", kabari: true }, adm); ok(r.data.kabar.n === jml && (await kbr(C)).some((x) => x.pesan.includes("/c/" + P2.slug)), "kabar singkat program juga terkirim");
await fetch(HOST + "/__fonnte?mati=1"); r = await call("POST", "admin/articles", { ...art, status: "terbit", kabari: true }, adm); await tidur(300); await sql("UPDATE wa_antrean SET status='menunggu' WHERE kabar_id=(SELECT MAX(id) FROM kabar)");
await call("DELETE", "admin/articles/" + r.data.id, null, adm); ok(!(await get("SELECT 1 x FROM wa_antrean WHERE status='menunggu' AND kabar_id IS NOT NULL")).length, "laporan dihapus: pesan yang belum terkirim ikut dibatalkan"); await fetch(HOST + "/__fonnte?mati=0");
r = await call("GET", "donatur/saya", null, ck); ok(Array.isArray(r.data.kabar) && !r.data.kabar.some((x) => x.campaign_id === P2.id), "kabar di Donasi Saya hanya untuk program yang dibantu");

/* ---------- Rincian fidyah & fitrah ---------- */
r = await call("POST", "public/donations", { campaign: F.slug, nominal: 130000, metode: "transfer", nama: "Eka", wa: "081366660005", catatan: "Fidyah 2 hari × Rp65.000: Ibu Siti" }); ok(r.s === 201 && r.data.rincian?.includes("Ibu Siti"), "rincian fidyah tersimpan dan tampil di kuitansi");
r = await call("POST", "public/donations", { campaign: P.slug, nominal: 30000, metode: "transfer", nama: "Eka", wa: "081366660005", catatan: "catatan bebas" }); ok(r.data.rincian === null, "catatan lain tidak tampil ke publik");

/* ---------- Ramadan ---------- */
const info = (await call("GET", "public/saldo")).data, cfg = (await call("GET", "public/config")).data;
ok(info.ramadan?.hari === 30 && info.ramadan.sisa.ramadan["04:00"] === 30 && info.ramadan.sisa.ramadan10["21:00"] === 10 && cfg.ramadan, "musim Ramadan terbuka: 30 dan 10 malam");
ok((await call("PUT", "admin/settings", { ramadan_mulai: "2027-02-08", ramadan_lebaran: "2027-03-15" }, adm)).s === 400, "tanggal Ramadan 35 hari ditolak");
const dsr = { nama: "Fatimah", sapaan: "Ibu", metode: "transfer", campaign_id: info.program[0].id, setuju: true };
r = await call("POST", "public/saldo/daftar", { ...dsr, wa: "081366660006", nominal: 300000, nominal_sedekah: 10000, pola: "ramadan", jam: "05:00" }); ok(r.s === 400, "jam selain 04.00/21.00 ditolak");
const daftar = async (wa, pola, jam, nominal, n) => { const x = await call("POST", "public/saldo/daftar", { ...dsr, wa, nominal, nominal_sedekah: n, pola, jam }); await call("POST", `admin/saldo/topup/${x.data.topup.id}/lunas`, {}, adm); await sql("UPDATE saldo_jadwal SET mulai_tgl='2026-12-01' WHERE akun_id=(SELECT id FROM saldo_akun WHERE token=?)", x.data.token); return x.data.token; };
const s30 = await daftar("081366660007", "ramadan", "04:00", 300000, 10000), s10 = await daftar("081366660008", "ramadan10", "21:00", 100000, 10000), sK = await daftar("081366660009", "ramadan", "21:00", 50000, 10000);
await sql("UPDATE saldo_jadwal SET status='jeda' WHERE pola NOT LIKE 'ramadan%'");
const saldo = async (t) => (await call("GET", "public/saldo/" + t)).data, kali = async (t) => (await saldo(t)).kali;
await cron("2027-02-07", "05:00"); ok(await kali(s30) === 0, "sahur sebelum 1 Ramadan: belum dipotong");
await cron("2027-02-06", "22:00"); ok(await kali(sK) === 0, "dua malam sebelumnya: belum dipotong");
await cron("2027-02-07", "21:00"); ok(await kali(sK) === 1 && await kali(s10) === 0, "malam sebelum 1 Ramadan pukul 21.00 = malam ke-1");
await cron("2027-02-08", "04:00"); await cron("2027-02-08", "04:15"); ok(await kali(s30) === 1, "sahur 1 Ramadan = malam ke-1, sekali saja");
ok((await sent()).some((m) => m.t.includes("6281366660007") && /Malam ke-1 |Malam ke-\{var5\}/.test(m.m)), "donatur menerima kabar malam ke-1");
for (let d = "2027-02-08"; d < "2027-02-27"; d = besok(d)) { await cron(d, "04:00"); await cron(d, "21:00"); }
ok(await kali(s10) === 0, "10 malam terakhir belum mulai sampai malam ke-20"); await cron("2027-02-27", "21:00"); ok(await kali(s10) === 1, "27 Februari pukul 21.00 = malam ke-21, mulai tersalur");
for (let d = "2027-02-27"; d < "2027-03-10"; d = besok(d)) { await cron(d, "04:00"); await cron(d, "21:00"); }
let a = await saldo(s30), b = await saldo(s10); ok(a.kali === 30 && a.jadwal[0].malam.isi.length === 30, "30 malam tersalur penuh: " + a.kali); ok(b.kali === 10 && b.jadwal[0].malam.isi.join() === "21,22,23,24,25,26,27,28,29,30", "10 malam terakhir tersalur: " + b.kali);
ok(a.saldo >= 0 && a.saldo < 500, "sisa hanya kode unik: " + a.saldo);
const psn = await get("SELECT wa,label,COUNT(*) n FROM wa_antrean WHERE wa IN ('6281366660007','6281366660008','6281366660009') GROUP BY 1,2");
ok(!psn.some((x) => x.wa !== "6281366660009" && /hampir|habis|tidak cukup/.test(x.label)), "saldo cukup sampai akhir: tidak ada peringatan top up"); ok(psn.some((x) => x.wa === "6281366660009" && /hampir|habis|tidak cukup/.test(x.label)), "saldo kurang: tetap diperingatkan");
await cron("2027-03-10", "04:00"); ok((await saldo(s30)).jadwal[0].status === "selesai" && await kali(s30) === 30, "Idul Fitri: tidak dipotong, jadwal selesai");
await cron("2027-03-10", "21:00"); await cron("2027-03-11", "04:00"); const rk = await get("SELECT wa,pesan FROM wa_antrean WHERE label='Sedekah Ramadan: rekap'"); ok(rk.filter((x) => x.wa === "6281366660007").length === 1 && rk.some((x) => x.pesan.includes("30 malam") && x.pesan.includes("Rp300.000")), "rekap akhir Ramadan dikirim sekali");
r = await call("PUT", `public/saldo/${s30}/jadwal/${a.jadwal[0].id}`, { aksi: "lanjut" }); ok(r.s === 400, "jadwal selesai tidak bisa dihidupkan lagi"); r = await call("DELETE", `public/saldo/${s30}/jadwal/${a.jadwal[0].id}`); ok(r.s === 200, "jadwal selesai bisa dihapus");
const buku = await get("SELECT (SELECT SUM(-jumlah) FROM saldo_mutasi WHERE jenis='sedekah') m, (SELECT SUM(total) FROM donations WHERE metode='saldo' AND status='paid') d"); ok(buku[0].m === buku[0].d, "buku saldo cocok dengan donasi");
// Batas top up 25% dilonggarkan hanya selama ada jadwal Ramadan
{ const x = await call("POST", "public/saldo/daftar", { ...dsr, wa: "081366660011", nominal: 200000, nominal_sedekah: 1000, pola: "harian", jam: "04:30" }), t = x.data.token; await call("POST", `admin/saldo/topup/${x.data.topup.id}/lunas`, {}, adm);
  const up = () => call("POST", `public/saldo/${t}/topup`, { nominal: 100000, metode: "transfer" });
  ok(!(await saldo(t)).boleh_topup && (await up()).s === 400, "tanpa jadwal Ramadan: batas 25% tetap berlaku");
  await call("POST", `public/saldo/${t}/jadwal`, { campaign_id: dsr.campaign_id, nominal_sedekah: 10000, pola: "ramadan", jam: "04:00" });
  const y = await saldo(t); ok(y.boleh_topup && y.ramadan_butuh === 300000, "ada jadwal Ramadan: top up terbuka, kebutuhan Rp300.000 dihitung"); const u = await up(); ok(u.s === 201, "top up Ramadan diterima walau saldo masih banyak");
  await call("POST", `public/saldo/${t}/topup/${u.data.id}/batal`); await call("DELETE", `public/saldo/${t}/jadwal/${y.jadwal.find((j) => j.pola === "ramadan").id}`); ok(!(await saldo(t)).boleh_topup && (await up()).s === 400, "jadwal Ramadan dihapus: batas kembali berlaku"); }
// Penetapan berubah: Ramadan mundur sehari dan 29 hari
const g = await daftar("081366660010", "ramadan", "04:00", 290000, 10000); await sql("UPDATE settings SET value='\"2027-02-09\"' WHERE key='ramadan_mulai'");
for (let d = "2027-02-08"; d < "2027-03-12"; d = besok(d)) await cron(d, "04:00"); a = await saldo(g); ok(a.kali === 29 && a.jadwal[0].status === "selesai", "tanggal diubah admin: jadwal menyesuaikan jadi 29 malam (" + a.kali + ")");
await call("PUT", "admin/settings", { ramadan_mulai: "2027-02-08", ramadan_lebaran: "2027-03-10" }, adm); await sql("UPDATE saldo_jadwal SET status='aktif' WHERE status='jeda'");
console.log(gagal ? `\n${gagal} gagal` : "\nSemua lulus");

// Uji Saldo Sedekah Terjadwal. Jalankan setelah api-test.mjs pada server MOCK=1 yang sama.
const HOST = "http://localhost:8788", B = HOST + "/api/";
const call = async (method, path, body, cookie = "") => {
  const r = await fetch(B + path, { method, headers: { "content-type": "application/json", cookie, origin: HOST }, body: body ? JSON.stringify(body) : undefined });
  const t = await r.text(); let data; try { data = JSON.parse(t); } catch { data = t; }
  return { s: r.status, data, sc: (r.headers.get("set-cookie") || "").split(";")[0] };
};
let gagal = 0; const ok = (c, m) => { console.log((c ? "✓ " : "✗ ") + m); if (!c) { gagal++; process.exitCode = 1; } };
const post = (p, b) => fetch(HOST + p, { method: "POST", body: JSON.stringify(b) });
const sql = (s, ...args) => post("/__sql", { sql: s, args });
const get = async (s, ...args) => (await post("/__get", { sql: s, args })).json();
const cron = async (tgl, jam, hari = 3) => (await post("/__saldo", { tgl, besok: "x", jam, hari })).json();
const sent = async () => (await fetch(HOST + "/__sent")).json();
const png = "data:image/png;base64,iVBORw0KGgoAAAANSUhEUgAAAAEAAAABCAYAAAAfFcSJAAAADUlEQVR42mP8z8BQDwAEhQGAhKmMIQAAAABJRU5ErkJggg==";
const adm = (await call("POST", "admin/login", { email: "admin@wiz.id", password: "rahasia123" })).sc;
await call("PUT", "admin/settings", { wa_admin: "081299990000", wa_pundi: "", upah_afiliator_persen: 5, fonnte_token: "tok", notif_donatur: true, notif_admin: true, notif_fundraiser: true, rekening: [{ bank: "BSI", no: "7123", an: "Wahdah Inspirasi Zakat" }] }, adm);
await sql("INSERT OR REPLACE INTO settings(key,value) VALUES('situs_url',?)", JSON.stringify("https://wizposo.pages.dev"));
const kode = (await call("POST", "fr/register", { nama: "Afiliator Saldo", wa: "081377770001", pin: "123456", kota: "Poso" })).data.kode;
const info = (await call("GET", "public/saldo")).data, camps = (await call("GET", "public/campaigns")).data;
const P = info.program[0].id, P2 = info.program[1].id, zakat = camps.find((c) => c.jenis_dana === "zakat").id;
ok(info.buka && info.min_sedekah === 1000 && !info.program.some((p) => p.id === zakat), "info publik: terbuka, minimal Rp1.000, program zakat tidak ditawarkan");
const saldoTok = async (t) => (await call("GET", "public/saldo/" + t)).data;
const mulaiSekarang = () => sql("UPDATE saldo_jadwal SET mulai_tgl='2027-01-01'");
const dasar = { nama: "Ahmad, Saleh", sapaan: "Bapak", nominal: 30000, metode: "transfer", campaign_id: P, nominal_sedekah: 1000, pola: "harian", jam: "04:30", setuju: true };

/* Pendaftaran & validasi */
let r = await call("POST", "public/saldo/daftar", { ...dasar, wa: "081377770010", setuju: false }); ok(r.s === 400 && /wakalah/.test(r.data.error), "wajib menyetujui akad wakalah");
r = await call("POST", "public/saldo/daftar", { ...dasar, wa: "081377770010", campaign_id: zakat }); ok(r.s === 400 && /zakat/.test(r.data.error), "program zakat ditolak");
r = await call("POST", "public/saldo/daftar", { ...dasar, wa: "081377770010", nominal_sedekah: 999 }); ok(r.s === 400, "nominal sedekah di bawah Rp1.000 ditolak");
r = await call("POST", "public/saldo/daftar", { ...dasar, wa: "081377770010", jam: "04:37" }); ok(r.s === 400, "jam di luar kelipatan 15 menit ditolak");
r = await call("POST", "public/saldo/daftar", { ...dasar, wa: "081377770010", pola: "mingguan", hari: [] }); ok(r.s === 400, "jadwal mingguan tanpa hari ditolak");
r = await call("POST", "public/saldo/daftar", { ...dasar, wa: "081377770010", nominal: 5000 }); ok(r.s === 400, "top up di bawah minimum ditolak");
ok(!(await get("SELECT 1 FROM saldo_akun")).length, "pendaftaran gagal tidak meninggalkan akun");
r = await call("POST", "public/saldo/daftar", { ...dasar, wa: "081377770010", ref: kode });
const tok = r.data.token, tp = r.data.topup;
ok(r.s === 201 && /^[A-Z0-9]{24}$/.test(tok) && tp.total === 30000 + tp.kode_unik && tp.kode_unik > 0, "pendaftaran berhasil, top up memakai kode unik");
ok((await sent()).some((m) => m.t === "6281377770010" && m.m.includes(tok) && m.m.includes("7123")), "donatur menerima instruksi transfer dan tautan pribadi");
let s = await saldoTok(tok); ok(s.saldo === 0 && s.jadwal[0].status === "tunggu", "sebelum lunas: saldo 0, jadwal menunggu");
r = await call("POST", `public/saldo/${tok}/topup`, { nominal: 30000, metode: "transfer" }); ok(r.s === 400, "tidak bisa membuat dua top up tertunda");
r = await call("POST", "public/saldo/daftar", { ...dasar, nama: "Orang Lain", wa: "+62 813-7777-0010" }); ok(r.data.sudah && !r.data.token, "nomor terdaftar: token tidak dibocorkan ke pendaftar");
s = await call("GET", "public/saldo/" + tok); ok(s.s === 404, "akun yang belum terisi mendapat tautan baru, tautan pendaftar pertama mati");
let T = (await get("SELECT token FROM saldo_akun"))[0].token;
r = await call("GET", "public/saldo/AAAAAAAAAAAAAAAAAAAAAAAA"); ok(r.s === 404, "tautan asal tebak ditolak");

/* Top up manual */
r = await call("POST", `public/saldo/${T}/topup/${tp.id}/bukti`, { gambar: png }); ok(r.s === 200, "bukti diunggah");
ok((await sent()).some((m) => m.t === "6281299990000" && m.m.includes("#saldo?topup=" + tp.id)), "admin menerima WA bukti top up");
r = await call("POST", `admin/saldo/topup/${tp.id}/lunas`, {}); ok(r.s === 401, "tanpa login admin tidak bisa menandai lunas");
const sebelum = (await call("GET", "admin/dashboard", null, adm)).data; ok(sebelum.topupTunggu === 1, "ringkasan admin menampilkan top up menunggu");
const dobel = await Promise.all([1, 2, 3].map(() => call("POST", `admin/saldo/topup/${tp.id}/lunas`, {}, adm)));
s = await saldoTok(T); ok(dobel.every((x) => x.s === 200) && s.saldo === tp.total && s.mutasi.length === 1, "tiga klik Tandai lunas bersamaan: saldo hanya bertambah sekali");
ok(s.jadwal[0].status === "aktif" && !s.boleh_topup && s.batas_topup === Math.floor(tp.total / 4), "jadwal langsung aktif; top up terkunci sampai sisa 25%");
const sesudah = (await call("GET", "admin/dashboard", null, adm)).data; ok(sesudah.semua.total === sebelum.semua.total, "top up tidak dihitung sebagai donasi");
r = await call("POST", `public/saldo/${T}/topup`, { nominal: 30000, metode: "transfer" }); ok(r.s === 400 && /25%/.test(r.data.error), "top up saat saldo masih banyak ditolak");

/* Pemotongan */
await mulaiSekarang();
r = await cron("2027-01-05", "04:15"); ok(r.berhasil === 0, "belum jamnya: tidak dipotong");
const nSent = (await sent()).length;
r = await cron("2027-01-05", "04:30"); s = await saldoTok(T); ok(r.berhasil === 1 && s.saldo === tp.total - 1000, "tepat jam 04:30: terpotong Rp1.000");
const wa = (await sent()).slice(nSent);
ok(wa.length === 3 && wa.some((m) => m.t === "6281377770010" && m.m.includes("Rp1.000") && m.m.includes(T) && !/[{}]/.test(m.m)), "donatur dikabari lewat WA");
ok(wa.some((m) => m.t === "6281299990000" && m.m.includes("Berhasil: *1*") && m.m.includes("05/01/2027 04:30")), "admin menerima rekap");
ok(wa.some((m) => m.t === "6281377770001" && m.m.includes("Rp50*")), "afiliator dikabari beserta komisi Rp50 (5%)");
r = await Promise.all([cron("2027-01-05", "04:30"), cron("2027-01-05", "04:45"), cron("2027-01-05", "23:45")]);
s = await saldoTok(T); ok(s.saldo === tp.total - 1000 && (await sent()).length === nSent + 3, "cron berulang di hari sama: tidak dipotong atau dikabari dua kali");
let d = (await get("SELECT * FROM donations WHERE metode='saldo'"))[0];
ok(d.status === "paid" && d.jenis_dana === "infak" && d.komisi_persen === 5 && d.fundraiser_id && d.donor_id, "donasi tercatat lunas dengan komisi afiliator");
r = await call("GET", "public/donations/" + d.id); ok(r.data.status === "paid" && r.data.total === 1000, "kuitansi bisa dibuka");
r = await call("GET", "admin/donations", null, adm); ok(!r.data.rows.some((x) => x.metode === "saldo"), "daftar Donasi biasa tidak dipenuhi sedekah terjadwal");
r = await call("GET", "admin/donations?sumber=saldo", null, adm); ok(r.data.rows.length === 1, "filter Sedekah terjadwal menampilkannya");

/* Pembatalan oleh admin */
r = await call("POST", `admin/donations/${d.id}/status`, { status: "pending" }, adm); ok(r.s === 400, "donasi saldo tidak bisa diubah manual ke menunggu");
await Promise.all([1, 2].map(() => call("POST", `admin/donations/${d.id}/status`, { status: "cancelled", alasan: "uji" }, adm)));
s = await saldoTok(T); ok(s.saldo === tp.total && s.mutasi[0].jenis === "kembali", "donasi dibatalkan: dana kembali ke saldo tepat sekali");
r = await call("POST", `admin/donations/${d.id}/status`, { status: "paid" }, adm); ok(r.s === 400, "donasi batal tidak bisa dihidupkan tanpa memotong saldo");
await call("DELETE", `admin/donations/${d.id}`, null, adm); ok((await saldoTok(T)).saldo === tp.total, "hapus donasi yang sudah batal tidak mengubah saldo");

/* Jadwal mingguan, beberapa jadwal, jeda */
r = await call("POST", `public/saldo/${T}/jadwal`, { campaign_id: P2, nominal_sedekah: 5000, pola: "mingguan", hari: [5, 1], jam: "05:00" }); ok(r.s === 201, "menambah jadwal Senin & Jumat");
s = await saldoTok(T); const jM = s.jadwal[1]; ok(jM.teks === "setiap Senin, Jumat pukul 05:00 WITA", "teks jadwal benar: " + jM.teks);
await mulaiSekarang();
r = await cron("2027-01-07", "05:00", 4); ok(r.berhasil === 1, "hari Kamis: hanya jadwal harian yang jalan");
r = await cron("2027-01-08", "05:00", 5); ok(r.berhasil === 2, "hari Jumat: dua jadwal jalan");
s = await saldoTok(T); ok(s.saldo === tp.total - 7000, "saldo berkurang sesuai jumlah kedua jadwal");
await call("PUT", `public/saldo/${T}/jadwal/${jM.id}`, { aksi: "jeda" }); r = await cron("2027-01-11", "05:00", 1); ok(r.berhasil === 1, "jadwal dijeda tidak dipotong");
await call("PUT", `public/saldo/${T}/jadwal/${jM.id}`, { aksi: "lanjut" });
s = await saldoTok(T); ok(s.jadwal[1].status === "aktif", "jadwal dilanjutkan");
ok(s.jadwal[1].mulai_tgl >= new Date(Date.now() + 8 * 36e5).toISOString().slice(0, 10), "jadwal yang dilanjutkan tidak memotong jam yang sudah lewat");
await call("DELETE", `public/saldo/${T}/jadwal/${jM.id}`); ok((await saldoTok(T)).jadwal.length === 1, "jadwal dihapus");

/* Hampir habis, kurang, habis */
const J = (await saldoTok(T)).jadwal[0].id, akun = (await get("SELECT id FROM saldo_akun WHERE token=?", T))[0].id;
let sisa = (await saldoTok(T)).saldo;
await call("PUT", `public/saldo/${T}/jadwal/${J}`, { campaign_id: P, nominal_sedekah: sisa - 7000, pola: "harian", jam: "04:30" }); await mulaiSekarang();
await cron("2027-01-12", "04:30"); let w = (await sent()).at(-3) && (await sent()).filter((m) => m.t === "6281377770010").at(-1);
ok(/hampir|tinggal/.test(w.m) && w.m.includes("Rp7.000"), "sisa <= 25%: pesan peringatan berisi tautan top up");
await call("PUT", `public/saldo/${T}/jadwal/${J}`, { campaign_id: P, nominal_sedekah: 1000, pola: "harian", jam: "04:30" }); await mulaiSekarang();
await cron("2027-01-13", "04:30"); w = (await sent()).filter((m) => m.t === "6281377770010").at(-1); ok(!/tinggal/.test(w.m), "peringatan hampir habis hanya sekali per top up");
await call("PUT", `public/saldo/${T}/jadwal/${J}`, { campaign_id: P, nominal_sedekah: 10000, pola: "harian", jam: "04:30" }); await mulaiSekarang();
r = await cron("2027-01-14", "04:30"); s = await saldoTok(T); w = (await sent()).filter((m) => m.t === "6281377770010").at(-1);
ok(r.berhasil === 0 && r.kurang === 1 && s.saldo === 6000 && /Salurkan semua sisa/.test(w.m) && w.m.includes("Rp6.000"), "saldo kurang: tidak dipotong, ada pilihan salurkan semua / top up");
const n1 = (await sent()).filter((m) => m.t === "6281377770010").length; await cron("2027-01-15", "04:30");
ok((await sent()).filter((m) => m.t === "6281377770010").length === n1, "saldo tetap kurang esok harinya: tidak dikirimi pesan berulang");
r = await call("POST", `public/saldo/${T}/salurkan`, { campaign_id: P2, saldo: 5999 }); ok(r.s === 400, "salurkan ditolak bila jumlah berbeda dari yang dilihat donatur");
r = await call("POST", `public/saldo/${T}/salurkan`, { campaign_id: zakat, saldo: 6000 }); ok(r.s === 400, "salurkan ke zakat ditolak");
const sl = await Promise.all([1, 2].map(() => call("POST", `public/saldo/${T}/salurkan`, { campaign_id: P2, saldo: 6000 })));
s = await saldoTok(T); ok(sl.filter((x) => x.s === 200).length === 1 && s.saldo === 0 && s.jadwal[0].status === "tunggu", "salurkan semua (klik ganda): sekali saja, saldo 0, jadwal berhenti");
d = (await get("SELECT * FROM donations WHERE id=?", sl.find((x) => x.s === 200).data.donasi_id))[0]; ok(d.total === 6000 && d.campaign_id === P2 && d.komisi_persen === 5, "sisa saldo tercatat sebagai donasi dengan komisi");
r = await cron("2027-01-16", "04:30"); ok(r.berhasil + r.kurang === 0, "saldo habis: jadwal tidak diproses lagi");

/* Top up Midtrans, webhook ganda */
r = await call("POST", `public/saldo/${T}/topup`, { nominal: 30000, metode: "gateway" }); const g = r.data; ok(r.s === 201 && g.payment_url && g.total === 30000, "top up otomatis tanpa kode unik");
await Promise.all([1, 2].map(() => fetch(`${HOST}/__pay?order=${g.id}&amount=30000`))); s = await saldoTok(T);
ok(s.saldo === 30000 && s.jadwal[0].status === "aktif", "webhook Midtrans ganda: saldo bertambah sekali, jadwal aktif lagi");
await call("PUT", `public/saldo/${T}/jadwal/${J}`, { campaign_id: P, nominal_sedekah: 15000, pola: "harian", jam: "04:30" }); await mulaiSekarang();
await cron("2027-01-20", "04:30"); r = await cron("2027-01-21", "04:30"); s = await saldoTok(T); w = (await sent()).filter((m) => m.t === "6281377770010").at(-1);
ok(s.saldo === 0 && s.jadwal[0].status === "tunggu" && /kini habis/.test(w.m) && w.m.includes(T), "saldo pas habis: berhenti otomatis, dikirimi tautan top up");

/* Koreksi top up oleh admin */
r = await call("POST", `public/saldo/${T}/topup`, { nominal: 20000, metode: "transfer" }); const k = r.data; await call("POST", `admin/saldo/topup/${k.id}/lunas`, {}, adm);
r = await call("POST", `admin/saldo/topup/${k.id}/batal`, {}, adm); ok(r.s === 400, "pembatalan wajib beralasan");
r = await call("POST", `admin/saldo/topup/${k.id}/batal`, { alasan: "dana tidak masuk" }, adm); ok(r.s === 200 && (await saldoTok(T)).saldo === 0, "top up salah tandai: saldo dikoreksi");
r = await call("POST", `admin/saldo/topup/${k.id}/lunas`, {}, adm); ok(r.s === 400 && (await saldoTok(T)).saldo === 0, "top up batal tidak bisa dilunaskan lagi");
r = await call("POST", `admin/saldo/topup/${g.id}/batal`, { alasan: "uji" }, adm); ok(r.s === 400, "top up yang dananya sudah tersalur tidak bisa dibatalkan");

/* Program ditutup, dua jadwal bersamaan dengan saldo terbatas */
r = await call("POST", "public/saldo/daftar", { ...dasar, nama: "Siti", sapaan: "Ibu", wa: "081377770020", nominal: 10000, metode: "gateway", nominal_sedekah: 6000 }); const T2 = r.data.token;
await call("POST", `public/saldo/${T2}/jadwal`, { campaign_id: P2, nominal_sedekah: 6000, pola: "harian", jam: "04:30" }); await fetch(`${HOST}/__pay?order=${r.data.topup.id}&amount=10000`); await mulaiSekarang();
r = await cron("2027-02-01", "04:30"); s = await saldoTok(T2); ok(r.berhasil === 1 && r.kurang === 1 && s.saldo === 4000, "dua jadwal bersamaan: saldo tidak pernah minus");
await sql("UPDATE campaigns SET status='tutup' WHERE id=?", P); await sql("UPDATE saldo_jadwal SET nominal=1000 WHERE status='aktif'");
r = await cron("2027-02-02", "04:30"); s = await saldoTok(T2); w = (await sent()).filter((m) => m.t === "6281377770020");
ok(r.tutup === 1 && r.berhasil === 1 && s.saldo === 3000 && s.jadwal[0].status === "jeda" && w.some((m) => /sudah selesai/.test(m.m)), "program ditutup: tidak dipotong, jadwal dijeda, donatur dikabari");
await sql("UPDATE campaigns SET status='aktif' WHERE id=?", P);

/* Transaksi batal di tengah jalan: tidak ada potongan tanpa donasi */
await sql("CREATE TRIGGER uji_gagal BEFORE INSERT ON donations WHEN NEW.metode='saldo' BEGIN SELECT RAISE(ABORT,'uji gagal'); END");
r = await cron("2027-02-03", "04:30"); ok(r.error && (await saldoTok(T2)).saldo === 3000, "gagal mencatat donasi: potongan ikut dibatalkan");
await sql("DROP TRIGGER uji_gagal"); r = await cron("2027-02-03", "04:45"); ok(r.berhasil === 1 && (await saldoTok(T2)).saldo === 2000, "putaran berikutnya mengulang dengan benar");

/* WhatsApp mati, preferensi, berhenti */
await fetch(HOST + "/__fonnte?mati=1"); await cron("2027-02-04", "04:30"); ok((await get("SELECT COUNT(*) n FROM wa_antrean WHERE status='menunggu' AND label LIKE 'Saldo sedekah%'"))[0].n >= 1, "Fonnte mati: donasi tetap jalan, pesan masuk antrean ulang");
await fetch(HOST + "/__fonnte?mati=0"); const n2 = (await sent()).length; await fetch(HOST + "/__cron"); ok((await sent()).slice(n2).some((m) => m.t === "6281377770020"), "pesan tertunda terkirim di putaran berikutnya");

/* Banyak donatur sekaligus */
for (let i = 0; i < 60; i++) { await sql("INSERT INTO saldo_akun(id,token,wa,nama) VALUES(?,?,?,?)", 1000 + i, ("Z" + i).padEnd(24, "A"), "62813888" + (10000 + i), "Donatur " + i); await sql("INSERT INTO saldo_mutasi(akun_id,jenis,jumlah,kunci) VALUES(?,'topup',50000,?)", 1000 + i, "uji:" + i); await sql("INSERT INTO saldo_topup(id,akun_id,nominal,total,metode,status,paid_at) VALUES(?,?,50000,50000,'transfer','paid','2027-01-01')", "TUJI" + i, 1000 + i); await sql("INSERT INTO saldo_jadwal(akun_id,campaign_id,nominal,pola,jam,status,mulai_tgl) VALUES(?,?,1000,'harian','18:00','aktif','2027-01-01')", 1000 + i, P); }
await sql("UPDATE saldo_akun SET notif_wa=0 WHERE id=1000"); await sql("INSERT INTO wa_berhenti(wa,status) VALUES('6281388810001','dikonfirmasi')");
const n3 = (await sent()).length; r = await cron("2027-03-01", "18:00"); const m3 = (await sent()).slice(n3).filter((m) => m.t.startsWith("62813888"));
const n60 = (await get("SELECT COUNT(*) n FROM saldo_mutasi WHERE akun_id>=1000 AND jenis='sedekah'"))[0].n;
ok(n60 === 60 && m3.length === 58, "60 donatur satu putaran: semua terpotong; yang mematikan kabar / BERHENTI tidak dikirimi");
ok(m3.every((m) => !/[{}]/.test(m.m)) && m3.find((m) => m.t === "6281388810007").m.includes(("Z7").padEnd(24, "A")), "pesan massal memuat tautan milik masing-masing donatur");

/* Neraca */
const [nr] = await get("SELECT (SELECT SUM(jumlah) FROM saldo_mutasi WHERE jenis='sedekah') keluar,(SELECT SUM(jumlah) FROM saldo_mutasi WHERE jenis='kembali') kembali,(SELECT SUM(total) FROM donations WHERE metode='saldo' AND status='paid') donasi,(SELECT MIN(s) FROM (SELECT SUM(jumlah) s FROM saldo_mutasi GROUP BY akun_id)) terendah");
ok(-nr.keluar - nr.kembali === nr.donasi && nr.terendah >= 0, `neraca cocok: dana keluar ${-nr.keluar - nr.kembali} = donasi ${nr.donasi}, tidak ada saldo minus`);
r = await call("GET", "admin/saldo", null, adm); const tot = (await get("SELECT SUM(jumlah) t FROM saldo_mutasi"))[0].t; ok(r.s === 200 && r.data.titipan === tot && r.data.akun.length === 62 && !JSON.stringify(r.data).includes(T), "halaman admin: titipan cocok, token donatur tidak ditampilkan");
// Cadangan & pemulihan: saldo kembali persis, tidak pernah bertambah dua kali
const cad = {}; for (const t of ["saldo_akun", "saldo_topup", "saldo_mutasi", "saldo_jadwal", "saldo_eksekusi"]) { cad[t] = await get("SELECT * FROM " + t); await sql("DELETE FROM " + t); }
for (let k = 0; k < 2; k++) for (const t in cad) await call("POST", "admin/restore", { table: t, rows: cad[t].map(({ token, ...x }) => x) }, adm);
const pul = (await get("SELECT SUM(jumlah) t, COUNT(*) n FROM saldo_mutasi"))[0]; T = (await get("SELECT token FROM saldo_akun WHERE wa='6281377770010'"))[0].token;
ok(pul.t === tot && pul.n === cad.saldo_mutasi.length && /^[A-Z0-9]{24}$/.test(T), "pulihkan cadangan dua kali: saldo kembali persis, tautan pribadi diganti");
await call("PUT", "admin/settings", { saldo_aktif: false }, adm); r = await call("POST", "public/saldo/daftar", { ...dasar, wa: "081377770030" }); ok(r.s === 400 && (await call("GET", "public/saldo/" + T)).s === 200, "pendaftaran bisa ditutup admin tanpa mengganggu donatur lama");
await call("PUT", "admin/settings", { saldo_aktif: true }, adm);
console.log(gagal ? `\n${gagal} GAGAL` : "\nSEMUA LULUS");

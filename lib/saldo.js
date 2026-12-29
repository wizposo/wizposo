// Saldo Sedekah Terjadwal: donatur menitipkan dana (wakalah), lalu WIZ menyalurkannya otomatis ke program
// infak/sedekah pilihan donatur pada hari dan jam yang ia tentukan (WITA).
//
// Aturan inti:
// 1. saldo_mutasi adalah buku besar. Saldo SELALU dihitung dari jumlah mutasi, tidak disimpan di tempat lain.
// 2. Kolom `kunci` unik: satu top up / satu jadwal per tanggal hanya bisa tercatat sekali, walau proses diulang.
// 3. Pemotongan saldo dan pencatatan donasi berada dalam satu transaksi (DB.batch): berhasil semua atau batal semua.
// 4. Top up BUKAN donasi. Dana baru masuk laporan donasi & komisi saat disalurkan, sehingga tidak terhitung dua kali.
import { sendWA, midtransCreate, midtransCheck, midtransStatus } from "./integrations.js";
import { rp } from "./util.js";
import { ramadan, RAMADAN_POLA, RAMADAN_JAM } from "./ramadan.js";

export const MIN_SEDEKAH = 1000;      // nominal terkecil per penyaluran
export const BATAS_TOPUP = 25;        // top up dibuka saat sisa saldo <= 25% dari setoran terakhir
const MAKS_JADWAL = 5;                // jadwal per donatur
const MAKS_PROSES = 400;              // pemberitahuan per putaran cron
const WA_PER_KIRIM = 25;              // penerima per permintaan Fonnte
const MAKS_KIRIM = 16;                // permintaan Fonnte per putaran (sisanya lewat antrean biasa)
const HARI = ["", "Senin", "Selasa", "Rabu", "Kamis", "Jumat", "Sabtu", "Ahad"];

const pad = (n) => String(n).padStart(2, "0");
// Waktu Poso (WITA, UTC+8). hari: 1 = Senin … 7 = Ahad
export const witaKini = (d = new Date()) => {
  const x = new Date(d.getTime() + 8 * 3600e3), ymd = (t) => t.toISOString().slice(0, 10);
  return { tgl: ymd(x), besok: ymd(new Date(x.getTime() + 864e5)), jam: `${pad(x.getUTCHours())}:${pad(x.getUTCMinutes())}`, hari: ((x.getUTCDay() + 6) % 7) + 1 };
};
const teksJadwal = (j) => `${j.pola === "ramadan" ? "setiap malam Ramadan" : j.pola === "ramadan10" ? "10 malam terakhir Ramadan" : j.pola === "harian" ? "setiap hari" : "setiap " + String(j.hari).split(",").map((h) => HARI[+h]).join(", ")} pukul ${j.jam} WITA`;
const SALDO = (akun) => `(SELECT COALESCE(SUM(sm.jumlah),0) FROM saldo_mutasi sm WHERE sm.akun_id=${akun})`;
// Setoran lunas terakhir: dasar perhitungan batas 25%
const DASAR = (akun) => `(SELECT st.total FROM saldo_topup st WHERE st.akun_id=${akun} AND st.status='paid' ORDER BY st.paid_at DESC, st.rowid DESC LIMIT 1)`;
const TERKECIL = (akun) => `(SELECT MIN(sj.nominal) FROM saldo_jadwal sj WHERE sj.akun_id=${akun} AND sj.status IN ('aktif','tunggu'))`;
// Khusus Ramadan: selama ada jadwal malam Ramadan yang belum selesai, top up terbuka kapan saja (keputusan pengelola 30 Des 2026)
const ADA_RAMADAN = (akun) => `EXISTS(SELECT 1 FROM saldo_jadwal sr WHERE sr.akun_id=${akun} AND sr.pola IN ('ramadan','ramadan10') AND sr.status IN ('aktif','tunggu'))`;
// Top up boleh bila belum pernah menyetor, sisa <= 25%, atau sisa tidak cukup untuk satu kali sedekah
export const bolehTopup = (saldo, dasar, terkecil) => !dasar || saldo * 100 <= dasar * BATAS_TOPUP || (terkecil > 0 && saldo < terkecil);
const nm = (a) => `${a.sapaan || ""} ${a.nama || ""}`.trim() || "Bapak/Ibu";

export function saldoRoutes(R, H) {
  const { one, all, run, settings, requireAdmin, upsertDonor, notifWA, json, bad, HttpError, str, int, waFull, randomId, nowIso, saveMedia, pickUniqueCode, cariFr, gatewayOn } = H;
  const latar = (ctx, p) => { const t = Promise.resolve(p).catch((e) => console.error("saldo", e)); return ctx?.waitUntil ? ctx.waitUntil(t) : t; };
  const ST = (env, sql, ...a) => env.DB.prepare(sql).bind(...a);
  const asal = (req) => new URL(req.url).origin;
  const tautan = (origin, token) => `${origin}/#/saldo/${token}`;

  /* ================= Pembaca ================= */
  const programList = (env) => all(env, "SELECT id,slug,judul,ringkas,kategori,ikon,cover_id FROM campaigns WHERE status='aktif' AND jenis_dana='infak' ORDER BY unggulan DESC, urutan, id");
  const programSah = async (env, id) => {
    const c = await one(env, "SELECT id,judul FROM campaigns WHERE id=? AND status='aktif' AND jenis_dana='infak'", int(id));
    if (!c) throw bad("Pilih program infak atau sedekah yang tersedia. Saldo tidak bisa dipakai untuk zakat.");
    return c;
  };
  const akunToken = async (env, token) => {
    const a = /^[A-Z0-9]{24}$/.test(String(token)) ? await one(env, `SELECT a.*, ${SALDO("a.id")} saldo, ${DASAR("a.id")} dasar, ${TERKECIL("a.id")} terkecil, ${ADA_RAMADAN("a.id")} ramadan FROM saldo_akun a WHERE a.token=?`, token) : null;
    if (!a) throw new HttpError(404, "Tautan saldo tidak dikenali atau sudah diganti. Minta tautan baru dengan nomor WhatsApp Anda.");
    return a;
  };
  const jadwalOut = (j) => ({ id: j.id, campaign_id: j.campaign_id, program: j.judul, program_aktif: j.cstatus === "aktif" && j.cjenis === "infak", nominal: j.nominal, pola: j.pola, hari: j.hari || "", jam: j.jam, status: j.status, mulai_tgl: j.mulai_tgl, teks: teksJadwal(j) });
  // Malam yang sudah tersalur, untuk kisi 30 malam di halaman donatur
  const malamOut = async (env, j, rm) => (RAMADAN_POLA[j.pola] && rm ? { awal: RAMADAN_POLA[j.pola], hari: rm.hari, isi: (await all(env, "SELECT tanggal FROM saldo_eksekusi WHERE jadwal_id=? AND status='berhasil'", j.id)).map((e) => rm.malamKe(e.tanggal, j.jam)).filter((n) => n > 0 && n <= rm.hari) } : undefined);
  const jadwalList = async (env, akunId) => (await all(env, "SELECT j.*, c.judul, c.status cstatus, c.jenis_dana cjenis FROM saldo_jadwal j LEFT JOIN campaigns c ON c.id=j.campaign_id WHERE j.akun_id=? AND j.status!='hapus' ORDER BY j.id", akunId)).map(jadwalOut);
  const topupOut = (t, cfg) => ({ id: t.id, status: t.status, nominal: t.nominal, kode_unik: t.kode_unik, total: t.total, metode: t.metode, created_at: t.created_at, paid_at: t.paid_at,
    ada_bukti: !!t.bukti_id, ada_klaim: !!t.klaim_at, payment_url: t.status === "pending" ? t.payment_url : null,
    rekening: t.metode === "transfer" ? (cfg.rekening || []).filter((r) => r.no) : undefined, qris: t.metode === "qris" && cfg.qris_media_id ? `/api/media/${cfg.qris_media_id}` : undefined });
  const mutasiList = (env, akunId, n = 60) => all(env, `SELECT m.id, m.jenis, m.jumlah, m.donasi_id, m.keterangan, m.created_at, c.judul program FROM saldo_mutasi m LEFT JOIN donations d ON d.id=m.donasi_id LEFT JOIN campaigns c ON c.id=d.campaign_id WHERE m.akun_id=? ORDER BY m.id DESC LIMIT ?`, akunId, n);
  // Dana yang masih diperlukan sampai malam Ramadan terakhir
  const butuhRamadan = async (env, akunId, rm) => (rm ? (await all(env, "SELECT pola,jam,nominal FROM saldo_jadwal WHERE akun_id=? AND pola IN ('ramadan','ramadan10') AND status IN ('aktif','tunggu')", akunId)).reduce((t, j) => t + j.nominal * rm.sisa(j.pola, j.jam, witaKini()), 0) : 0);
  async function akunOut(env, a, cfg) {
    const stat = await one(env, "SELECT COUNT(*) kali, COALESCE(SUM(total),0) total FROM donations WHERE id IN (SELECT donasi_id FROM saldo_mutasi WHERE akun_id=? AND donasi_id IS NOT NULL) AND status='paid'", a.id);
    const topup = await all(env, "SELECT * FROM saldo_topup WHERE akun_id=? ORDER BY created_at DESC, rowid DESC LIMIT 20", a.id);
    return { nama: a.nama, sapaan: a.sapaan, wa: "+" + String(a.wa).replace(/^(\d{5})\d+(\d{3})$/, "$1••••$2"), anonim: !!a.anonim, notif_wa: !!a.notif_wa, saldo: a.saldo, dasar: a.dasar || 0,
      batas_topup: a.dasar ? Math.floor(a.dasar * BATAS_TOPUP / 100) : null, boleh_topup: (!!a.ramadan || bolehTopup(a.saldo, a.dasar, a.terkecil)), tersalur: stat.total, kali: stat.kali,
      ramadan_butuh: a.ramadan ? await butuhRamadan(env, a.id, ramadan(cfg)) : 0,
      jadwal: await Promise.all((await jadwalList(env, a.id)).map(async (j) => ({ ...j, malam: await malamOut(env, j, ramadan(cfg)) }))), topup: topup.map((t) => topupOut(t, cfg)), mutasi: await mutasiList(env, a.id) };
  }

  /* ================= Validasi jadwal ================= */
  async function bacaJadwal(env, b) {
    const c = await programSah(env, b.campaign_id);
    const nominal = int(b.nominal_sedekah);
    if (nominal < MIN_SEDEKAH) throw bad(`Nominal sedekah minimal ${rp(MIN_SEDEKAH)}.`);
    if (nominal > 100_000_000) throw bad("Nominal sedekah terlalu besar. Hubungi admin.");
    const pola = ["mingguan", "harian"].includes(b.pola) || Object.hasOwn(RAMADAN_POLA, b.pola) ? b.pola : "";
    if (!pola) throw bad("Pilih jadwal: setiap hari atau hari tertentu.");
    const hari = pola === "mingguan" ? [...new Set((Array.isArray(b.hari) ? b.hari : String(b.hari || "").split(",")).map(Number).filter((h) => Number.isInteger(h) && h >= 1 && h <= 7))].sort().join(",") : "";
    if (pola === "mingguan" && !hari) throw bad("Pilih minimal satu hari.");
    const jam = str(b.jam, 5);
    if (!/^([01]\d|2[0-3]):(00|15|30|45)$/.test(jam)) throw bad("Pilih jam penyaluran (kelipatan 15 menit).");
    if (RAMADAN_POLA[pola]) {
      const rm = ramadan(await settings(env)), kini = witaKini();
      if (!rm || !rm.buka(kini.tgl)) throw bad("Sedekah malam Ramadan belum dibuka atau sudah selesai.");
      if (!RAMADAN_JAM.includes(jam)) throw bad("Pilih waktu sahur (04:00) atau malam (21:00).");
      if (!rm.sisa(pola, jam, kini)) throw bad("Malam Ramadan untuk waktu ini sudah selesai.");
    }
    return { campaign_id: c.id, judul: c.judul, nominal, pola, hari, jam };
  }
  // Jadwal yang jamnya sudah lewat hari ini baru berlaku besok, agar tidak langsung terpotong saat dibuat/diaktifkan
  const mulai = (jam) => { const n = witaKini(); return jam <= n.jam ? n.besok : n.tgl; };
  const aktifkanTunggu = (env, akunId) => { const n = witaKini(); return ST(env, "UPDATE saldo_jadwal SET status='aktif', kurang_at=NULL, mulai_tgl=CASE WHEN jam<=? THEN ? ELSE ? END WHERE akun_id=? AND status='tunggu'", n.jam, n.besok, n.tgl, akunId); };

  /* ================= Top up ================= */
  const kedaluwarsa = (env) => run(env, "UPDATE saldo_topup SET status='expired' WHERE status='pending' AND bukti_id IS NULL AND klaim_at IS NULL AND datetime(created_at) < datetime('now','-24 hours')");

  async function buatTopup(env, ctx, req, a, b, { baru = false } = {}) {
    const cfg = await settings(env), min = Math.max(cfg.min_donasi || 10000, a.terkecil || 0), nominal = int(b.nominal);
    await kedaluwarsa(env);
    const ada = await one(env, "SELECT id FROM saldo_topup WHERE akun_id=? AND status='pending'", a.id);
    if (ada) throw bad("Masih ada top up yang belum selesai. Selesaikan atau batalkan dulu.");
    if (!(a.ramadan || bolehTopup(a.saldo, a.dasar, a.terkecil))) throw bad(`Top up dibuka setelah sisa saldo ${rp(Math.floor(a.dasar * BATAS_TOPUP / 100))} atau kurang (25% dari setoran terakhir). Saldo Anda sekarang ${rp(a.saldo)}.`);
    if (nominal < min) throw bad(`Top up minimal ${rp(min)}.`);
    if (nominal > 1_000_000_000) throw bad("Nominal terlalu besar. Hubungi admin untuk top up besar.");
    const metode = str(b.metode, 20);
    if (!["gateway", "transfer", "qris"].includes(metode)) throw bad("Pilih metode pembayaran.");
    if (metode === "gateway" && !gatewayOn(cfg)) throw bad("Pembayaran otomatis belum aktif. Pilih transfer bank.");
    if (metode === "transfer" && !(cfg.rekening || []).some((r) => r.no)) throw bad("Rekening cabang belum diatur. Hubungi admin.");
    if (metode === "qris" && !cfg.qris_media_id) throw bad("QRIS cabang belum diatur. Pilih metode lain.");
    const kode = metode === "gateway" ? 0 : await pickUniqueCode(env, nominal), id = "T" + randomId(11), total = nominal + kode, origin = asal(req);
    try { await run(env, "INSERT INTO saldo_topup(id,akun_id,nominal,kode_unik,total,metode,created_at) VALUES(?,?,?,?,?,?,?)", id, a.id, nominal, kode, total, metode, nowIso()); }
    catch { throw bad("Masih ada top up yang belum selesai. Selesaikan atau batalkan dulu."); }
    if (metode === "gateway") {
      try {
        const pay = await midtransCreate(cfg, { id, total, campaign_id: 0, nama: a.nama, wa: a.wa, anonim: a.anonim }, "Saldo Sedekah WIZ", `${tautan(origin, a.token)}/topup/${id}`);
        await run(env, "UPDATE saldo_topup SET payment_url=? WHERE id=?", pay.url, id);
      } catch (e) {
        await run(env, "UPDATE saldo_topup SET status='failed', catatan=? WHERE id=?", String(e.message).slice(0, 200), id);
        throw bad("Pembayaran otomatis sedang bermasalah. Coba lagi atau pilih transfer bank.");
      }
    }
    if (cfg.notif_donatur) {
      const rek = (cfg.rekening || []).filter((r) => r.no).map((r) => `• ${r.bank} ${r.no} a.n. ${r.an}`).join("\n");
      const cara = metode === "transfer" ? `Silakan transfer *${rp(total)}* (tepat, termasuk kode unik) ke:\n${rek}` : metode === "qris" ? `Silakan bayar lewat *QRIS WIZ* sebesar *${rp(total)}* (tepat, termasuk kode unik).` : `Selesaikan pembayaran *${rp(total)}* di halaman pembayaran.`;
      latar(ctx, notifWA(env, cfg, a.wa, `Assalamu'alaikum ${nm(a)},\n\n${baru ? "Pendaftaran *Saldo Sedekah* Anda sudah kami terima. Jadwal sedekah mulai berjalan setelah saldo terisi." : "Permintaan top up *Saldo Sedekah* Anda sudah kami terima."}\n\n${cara}\n\n` +
        `${metode === "gateway" ? "Lanjutkan pembayaran" : "Setelah membayar, unggah bukti"} di sini:\n${tautan(origin, a.token)}/topup/${id}\n\n*Tautan pribadi Anda* untuk melihat saldo dan mengatur jadwal (simpan, jangan dibagikan):\n${tautan(origin, a.token)}`, "Saldo sedekah: instruksi top up"));
    }
    return topupOut(await one(env, "SELECT * FROM saldo_topup WHERE id=?", id), cfg);
  }

  // Tandai lunas (idempoten) → saldo bertambah dan jadwal yang menunggu saldo langsung aktif
  async function lunasTopup(env, ctx, req, id, oleh = null) {
    const t = await one(env, "SELECT * FROM saldo_topup WHERE id=?", id);
    if (!t || t.status === "paid") return false;
    const hasil = await env.DB.batch([
      ST(env, "UPDATE saldo_topup SET status='paid', paid_at=datetime('now'), oleh=? WHERE id=? AND status!='paid' AND NOT EXISTS(SELECT 1 FROM saldo_mutasi WHERE kunci='topup:'||saldo_topup.id)", oleh, id),
      ST(env, "INSERT OR IGNORE INTO saldo_mutasi(akun_id,jenis,jumlah,kunci,keterangan) SELECT akun_id,'topup',total,'topup:'||id,'Top up '||id FROM saldo_topup WHERE id=? AND status='paid'", id),
      ST(env, "UPDATE saldo_akun SET tipis_at=NULL WHERE id=?", t.akun_id),
      ST(env, "UPDATE saldo_jadwal SET kurang_at=NULL WHERE akun_id=?", t.akun_id),
      aktifkanTunggu(env, t.akun_id),
    ]);
    if (!hasil[1].meta.changes) return false;
    const cfg = await settings(env), origin = asal(req);
    const a = await one(env, `SELECT a.*, ${SALDO("a.id")} saldo, f.nama fr_nama FROM saldo_akun a LEFT JOIN fundraisers f ON f.id=a.fundraiser_id WHERE a.id=?`, t.akun_id);
    const jadwal = (await jadwalList(env, a.id)).filter((j) => j.status === "aktif");
    latar(ctx, (async () => {
      if (cfg.notif_donatur) await notifWA(env, cfg, a.wa, `Assalamu'alaikum ${nm(a)},\n\n✅ Alhamdulillah, titipan *${rp(t.total)}* sudah masuk ke Saldo Sedekah Anda.\nSaldo sekarang: *${rp(a.saldo)}*\n\n` +
        (jadwal.length ? `Jadwal aktif:\n${jadwal.map((j) => `• ${rp(j.nominal)} untuk ${j.program}, ${j.teks}`).join("\n")}` : "Belum ada jadwal aktif. Atur jadwalnya di tautan berikut.") +
        `\n\nLihat saldo & atur jadwal:\n${tautan(origin, a.token)}\n\nSemoga Allah menjaga keistiqamahan kita.`, "Saldo sedekah: top up berhasil");
      if (cfg.notif_admin && cfg.wa_admin && !oleh) await notifWA(env, cfg, cfg.wa_admin, `💰 Top up Saldo Sedekah lunas – WIZ ${cfg.cabang}\n${a.nama} (+${a.wa})\nNominal: *${rp(t.total)}*${a.fr_nama ? "\nLewat afiliator: " + a.fr_nama : ""}\n\nDana ini titipan, baru tercatat sebagai donasi saat disalurkan.\n${origin}/admin#saldo`, "Info admin: top up saldo");
    })());
    return true;
  }
  async function statusGateway(env, ctx, req, id, n) {
    const st = midtransStatus(n);
    if (st === "paid") return lunasTopup(env, ctx, req, id);
    if (st !== "pending") await run(env, "UPDATE saldo_topup SET status=? WHERE id=? AND status='pending'", st, id);
    return false;
  }
  async function kabariBukti(env, ctx, req, a, t, klaim) {
    const cfg = await settings(env);
    if (!cfg.notif_admin || !cfg.wa_admin) return;
    latar(ctx, notifWA(env, cfg, cfg.wa_admin, `${klaim ? "🕒 Donatur menyatakan SUDAH TRANSFER top up (tanpa bukti)" : "📎 Bukti top up Saldo Sedekah"} – WIZ ${cfg.cabang}\n${a.nama} (+${a.wa})\n${t.metode === "qris" ? "QRIS" : "Transfer"}: *${rp(t.total)}* (kode unik ${t.kode_unik})\n\nCocokkan mutasi, lalu tekan Tandai lunas:\n${asal(req)}/admin#saldo?topup=${t.id}`, klaim ? "Info admin: konfirmasi top up" : "Info admin: bukti top up"));
  }

  /* ================= Rute donatur ================= */
  R("GET", "public/saldo", async ({ env }) => {
    const cfg = await settings(env), rm = ramadan(cfg), kini = witaKini();
    const rmd = rm && rm.buka(kini.tgl) ? { mulai: rm.mulai, lebaran: rm.lebaran, hari: rm.hari, jalan: kini.tgl >= rm.mulai, menuju: Math.max(0, 1 - rm.malamKe(kini.tgl, "04:00")),
      sisa: Object.fromEntries(Object.keys(RAMADAN_POLA).map((p) => [p, Object.fromEntries(RAMADAN_JAM.map((j) => [j, rm.sisa(p, j, kini)]))])) } : null;
    return json({ ramadan: rmd, buka: !!cfg.saldo_aktif, min_topup: cfg.min_donasi || 10000, min_sedekah: MIN_SEDEKAH, maks_jadwal: MAKS_JADWAL,
      program: (await programList(env)).map((c) => ({ id: c.id, slug: c.slug, judul: c.judul, ringkas: c.ringkas, kategori: c.kategori, ikon: c.ikon, cover: c.cover_id ? `/api/media/${c.cover_id}` : null })) });
  });
  R("POST", "public/saldo/daftar", async ({ env, ctx, req, body }) => {
    const cfg = await settings(env);
    if (!cfg.saldo_aktif) throw bad("Pendaftaran Saldo Sedekah belum dibuka.");
    const nama = str(body.nama, 80), sapaan = str(body.sapaan, 10), wa = waFull(body.wa);
    if (!nama) throw bad("Nama wajib diisi.");
    if (!/^628\d{7,12}$/.test(wa)) throw bad("Nomor WhatsApp belum benar. Contoh: 0812 3456 7890.");
    if (!body.setuju) throw bad("Centang persetujuan akad titipan (wakalah) terlebih dahulu.");
    const j = await bacaJadwal(env, body), origin = asal(req);
    // Alamat situs dipakai cron untuk menyusun tautan di pesan WhatsApp
    if (!cfg.situs_url && !/localhost|127\.0\.0\.1/.test(origin)) await run(env, "INSERT INTO settings(key,value) VALUES('situs_url',?) ON CONFLICT(key) DO UPDATE SET value=excluded.value", JSON.stringify(origin));
    if (int(body.nominal) < Math.max(cfg.min_donasi || 10000, j.nominal)) throw bad(`Top up minimal ${rp(Math.max(cfg.min_donasi || 10000, j.nominal))}.`);
    if (await one(env, "SELECT id FROM saldo_akun WHERE wa=?", wa)) { await kirimTautan(env, ctx, req, wa); return json({ sudah: true }); }
    const fr = body.ref ? await cariFr(env, body.ref) : null, donorId = await upsertDonor(env, wa, { nama, sapaan }), token = randomId(24);
    let r;
    try { r = await run(env, "INSERT INTO saldo_akun(token,wa,nama,sapaan,anonim,donor_id,fundraiser_id,setuju_at) VALUES(?,?,?,?,?,?,?,?)", token, wa, nama, sapaan, body.anonim ? 1 : 0, donorId, fr?.id || null, nowIso()); }
    catch { await kirimTautan(env, ctx, req, wa); return json({ sudah: true }); }
    await run(env, "INSERT INTO saldo_jadwal(akun_id,campaign_id,nominal,pola,hari,jam,status,mulai_tgl) VALUES(?,?,?,?,?,?,'tunggu',?)", r.meta.last_row_id, j.campaign_id, j.nominal, j.pola, j.hari, j.jam, mulai(j.jam));
    // Akun tetap tersimpan bila pembayaran gagal dibuat; donatur mengulang top up dari halaman saldonya
    try { return json({ token, topup: await buatTopup(env, ctx, req, await akunToken(env, token), body, { baru: true }) }, 201); }
    catch (e) { return json({ token, peringatan: e instanceof HttpError ? e.message : "Top up belum berhasil dibuat. Coba lagi dari halaman saldo." }, 201); }
  });
  // Kirim tautan pribadi ke nomor pemilik. Akun yang belum pernah terisi mendapat token baru, agar pendaftar iseng
  // yang memakai nomor orang lain tidak bisa ikut mengatur saldo pemilik nomor yang sebenarnya.
  async function kirimTautan(env, ctx, req, wa) {
    const a = await one(env, `SELECT a.*, ${DASAR("a.id")} dasar FROM saldo_akun a WHERE a.wa=?`, wa);
    if (!a) return;
    const jeda = await run(env, "UPDATE saldo_akun SET tautan_at=datetime('now') WHERE id=? AND (tautan_at IS NULL OR tautan_at < datetime('now','-2 minutes'))", a.id);
    if (!jeda.meta.changes) return;
    const cfg = await settings(env); let token = a.token;
    if (!a.dasar && cfg.fonnte_token) { token = randomId(24); await run(env, "UPDATE saldo_akun SET token=? WHERE id=?", token, a.id); }
    latar(ctx, notifWA(env, cfg, a.wa, `Assalamu'alaikum ${nm(a)},\n\nBerikut tautan pribadi *Saldo Sedekah* Anda untuk melihat saldo, top up, dan mengatur jadwal:\n${tautan(asal(req), token)}\n\nJangan bagikan tautan ini. Bila Anda tidak memintanya, abaikan pesan ini.`, "Saldo sedekah: tautan pribadi"));
  }
  R("POST", "public/saldo/tautan", async ({ env, ctx, req, body }) => {
    const wa = waFull(body.wa);
    if (!/^628\d{7,12}$/.test(wa)) throw bad("Nomor WhatsApp belum benar. Contoh: 0812 3456 7890.");
    await kirimTautan(env, ctx, req, wa);
    return json({ ok: true }); // jawaban sama untuk nomor terdaftar maupun tidak
  });
  R("GET", "public/saldo/:token", async ({ env, p }) => { await kedaluwarsa(env); return json(await akunOut(env, await akunToken(env, p.token), await settings(env))); });
  R("PUT", "public/saldo/:token", async ({ env, p, body }) => {
    const a = await akunToken(env, p.token);
    await run(env, "UPDATE saldo_akun SET notif_wa=?, anonim=? WHERE id=?", body.notif_wa === undefined ? a.notif_wa : body.notif_wa ? 1 : 0, body.anonim === undefined ? a.anonim : body.anonim ? 1 : 0, a.id);
    return json({ ok: true });
  });

  R("POST", "public/saldo/:token/topup", async ({ env, ctx, req, p, body }) => json(await buatTopup(env, ctx, req, await akunToken(env, p.token), body), 201));
  const topupMilik = async (env, p) => {
    const a = await akunToken(env, p.token), t = await one(env, "SELECT * FROM saldo_topup WHERE id=? AND akun_id=?", p.id, a.id);
    if (!t) throw new HttpError(404, "Top up tidak ditemukan.");
    return { a, t };
  };
  R("POST", "public/saldo/:token/topup/:id/check", async ({ env, ctx, req, p }) => {
    const { t } = await topupMilik(env, p), cfg = await settings(env);
    if (t.metode === "gateway" && t.status !== "paid" && t.status !== "cancelled" && gatewayOn(cfg)) { try { const n = await midtransCheck(cfg, t.id); if (n.transaction_status) await statusGateway(env, ctx, req, t.id, n); } catch {} }
    return json(topupOut(await one(env, "SELECT * FROM saldo_topup WHERE id=?", t.id), cfg));
  });
  const manualTerbuka = (t) => ["transfer", "qris"].includes(t.metode) && ["pending", "expired"].includes(t.status);
  const hidupkan = async (env, sql, ...a) => { try { await run(env, sql, ...a); } catch { throw bad("Ada top up lain yang masih menunggu. Batalkan dulu yang itu, atau hubungi admin."); } };
  R("POST", "public/saldo/:token/topup/:id/bukti", async ({ env, ctx, req, p, body }) => {
    const { a, t } = await topupMilik(env, p);
    if (!manualTerbuka(t)) throw bad("Bukti tidak bisa diunggah untuk top up ini.");
    const mid = await saveMedia(env, body.gambar, 1);
    await hidupkan(env, "UPDATE saldo_topup SET bukti_id=?, status='pending' WHERE id=? AND status IN ('pending','expired')", mid, t.id);
    if (!t.bukti_id && !t.klaim_at) await kabariBukti(env, ctx, req, a, t, false);
    return json({ ok: true });
  });
  R("POST", "public/saldo/:token/topup/:id/bukti-gagal", async ({ env, p, body }) => {
    const { t } = await topupMilik(env, p);
    await run(env, "UPDATE saldo_topup SET catatan=? WHERE id=? AND bukti_id IS NULL AND status='pending'", "Kendala unggah: " + str(body.alasan, 180), t.id); return json({ ok: true });
  });
  R("POST", "public/saldo/:token/topup/:id/klaim", async ({ env, ctx, req, p }) => {
    const { a, t } = await topupMilik(env, p);
    if (!manualTerbuka(t)) throw bad("Top up ini tidak bisa dikonfirmasi.");
    if (!t.klaim_at) {
      await hidupkan(env, "UPDATE saldo_topup SET klaim_at=?, status='pending' WHERE id=? AND status IN ('pending','expired')", nowIso(), t.id);
      if (!t.bukti_id) await kabariBukti(env, ctx, req, a, t, true);
    }
    return json({ ok: true });
  });
  R("POST", "public/saldo/:token/topup/:id/batal", async ({ env, p }) => {
    const { t } = await topupMilik(env, p);
    if (t.bukti_id || t.klaim_at) throw bad("Top up ini sudah dikonfirmasi dan sedang diperiksa admin. Hubungi admin untuk membatalkan.");
    // Pembayaran otomatis yang telanjur dibayar setelah dibatalkan tetap masuk ke saldo lewat webhook
    await run(env, "UPDATE saldo_topup SET status='cancelled' WHERE id=? AND status='pending' AND bukti_id IS NULL AND klaim_at IS NULL", t.id);
    return json({ ok: true });
  });

  R("POST", "public/saldo/:token/jadwal", async ({ env, p, body }) => {
    const a = await akunToken(env, p.token), j = await bacaJadwal(env, body);
    const r = await run(env, `INSERT INTO saldo_jadwal(akun_id,campaign_id,nominal,pola,hari,jam,status,mulai_tgl) SELECT ?,?,?,?,?,?,?,? WHERE (SELECT COUNT(*) FROM saldo_jadwal WHERE akun_id=? AND status NOT IN ('hapus','selesai')) < ${MAKS_JADWAL}`,
      a.id, j.campaign_id, j.nominal, j.pola, j.hari, j.jam, a.saldo > 0 ? "aktif" : "tunggu", mulai(j.jam), a.id);
    if (!r.meta.changes) throw bad(`Maksimal ${MAKS_JADWAL} jadwal. Hapus salah satu dulu.`);
    return json({ ok: true }, 201);
  });
  const jadwalMilik = async (env, p) => {
    const a = await akunToken(env, p.token), j = await one(env, "SELECT * FROM saldo_jadwal WHERE id=? AND akun_id=? AND status!='hapus'", int(p.id), a.id);
    if (!j) throw new HttpError(404, "Jadwal tidak ditemukan.");
    return { a, j };
  };
  R("PUT", "public/saldo/:token/jadwal/:id", async ({ env, p, body }) => {
    const { a, j } = await jadwalMilik(env, p);
    if (j.status === "selesai") throw bad("Jadwal ini sudah selesai. Buat jadwal baru untuk melanjutkan.");
    if (body.aksi === "jeda") { await run(env, "UPDATE saldo_jadwal SET status='jeda' WHERE id=?", j.id); return json({ ok: true }); }
    const baru = a.saldo > 0 ? "aktif" : "tunggu";
    if (body.aksi === "lanjut") { await programSah(env, j.campaign_id); await run(env, "UPDATE saldo_jadwal SET status=?, mulai_tgl=?, kurang_at=NULL WHERE id=?", baru, mulai(j.jam), j.id); return json({ ok: true }); }
    const b = await bacaJadwal(env, body);
    await run(env, "UPDATE saldo_jadwal SET campaign_id=?, nominal=?, pola=?, hari=?, jam=?, status=?, mulai_tgl=?, kurang_at=NULL WHERE id=?", b.campaign_id, b.nominal, b.pola, b.hari, b.jam, j.status === "jeda" && !body.aktifkan ? "jeda" : baru, mulai(b.jam), j.id);
    return json({ ok: true });
  });
  R("DELETE", "public/saldo/:token/jadwal/:id", async ({ env, p }) => { const { j } = await jadwalMilik(env, p); await run(env, "UPDATE saldo_jadwal SET status='hapus' WHERE id=?", j.id); return json({ ok: true }); });

  // Donasi dari saldo. Semua kolom diambil di dalam SQL agar pemotongan dan pencatatannya satu transaksi.
  const KOLOM_DONASI = "id,campaign_id,jenis_dana,nominal,kode_unik,total,donor_id,sapaan,nama,wa,anonim,metode,kanal,status,fundraiser_id,komisi_persen,notified,catatan,created_at,paid_at";
  const KOMISI = "CASE WHEN f.id IS NULL THEN NULL ELSE COALESCE(c.komisi_persen,f.komisi_persen,?) END";
  // Salurkan seluruh sisa saldo sekarang ke satu program
  R("POST", "public/saldo/:token/salurkan", async ({ env, ctx, req, p, body }) => {
    const a = await akunToken(env, p.token), c = await programSah(env, body.campaign_id), cfg = await settings(env);
    if (a.saldo <= 0) throw bad("Saldo Anda sudah habis.");
    // `saldo` yang dilihat donatur harus sama dengan saldo saat ini, supaya jumlah yang disalurkan persis yang ia setujui
    const id = "W" + randomId(11), jml = int(body.saldo);
    const h = await env.DB.batch([
      ST(env, `INSERT INTO saldo_mutasi(akun_id,jenis,jumlah,kunci,donasi_id,keterangan) SELECT ?,'sedekah',-?,'salur:'||?,?,'Salurkan semua sisa saldo' WHERE ${SALDO("?")}=? AND ?>0`, a.id, jml, id, id, a.id, jml, jml),
      ST(env, `INSERT INTO donations(${KOLOM_DONASI}) SELECT m.donasi_id,c.id,'infak',-m.jumlah,0,-m.jumlah,a.donor_id,a.sapaan,a.nama,a.wa,a.anonim,'saldo','online','paid',f.id,${KOMISI},1,'Sisa saldo sedekah',datetime('now'),datetime('now')
        FROM saldo_mutasi m JOIN saldo_akun a ON a.id=m.akun_id JOIN campaigns c ON c.id=? LEFT JOIN fundraisers f ON f.id=a.fundraiser_id AND f.status='aktif' WHERE m.kunci='salur:'||?`, cfg.upah_afiliator_persen, c.id, id),
      ST(env, "INSERT OR IGNORE INTO sync_queue(entity,ref) SELECT 'donasi',id FROM donations WHERE id=?", id),
      ST(env, `UPDATE saldo_jadwal SET status='tunggu' WHERE akun_id=? AND status='aktif' AND ${SALDO("?")}<=0`, a.id, a.id),
    ]);
    if (!h[0].meta.changes) throw bad("Saldo baru saja berubah. Muat ulang halaman lalu coba lagi.");
    const origin = asal(req);
    latar(ctx, (async () => {
      if (cfg.notif_donatur) await notifWA(env, cfg, a.wa, `Assalamu'alaikum ${nm(a)},\n\n✅ Seluruh sisa saldo Anda *${rp(jml)}* sudah disalurkan untuk *${c.judul}*.\nKuitansi: ${origin}/#/kuitansi/${id}\n\nSaldo Anda sekarang Rp0, sehingga jadwal otomatis berhenti. Untuk melanjutkan, silakan top up:\n${tautan(origin, a.token)}\n\nJazakumullahu khairan.`, "Saldo sedekah: sisa disalurkan");
      if (cfg.notif_admin && cfg.wa_admin) await notifWA(env, cfg, cfg.wa_admin, `🌅 Sisa Saldo Sedekah disalurkan – WIZ ${cfg.cabang}\n${a.nama} (+${a.wa})\nProgram: ${c.judul}\nNominal: *${rp(jml)}*\n${origin}/admin#donasi?id=${id}`, "Info admin: sedekah terjadwal");
      const d = await one(env, "SELECT d.komisi_persen, f.nama, f.wa FROM donations d JOIN fundraisers f ON f.id=d.fundraiser_id WHERE d.id=?", id);
      if (cfg.notif_fundraiser && d) await notifWA(env, cfg, d.wa, `Assalamu'alaikum ${d.nama},\n\nDonatur yang Anda ajak menyalurkan *${rp(jml)}* dari Saldo Sedekah untuk "${c.judul}".${d.komisi_persen > 0 ? `\nKomisi: *${rp(Math.round(jml * d.komisi_persen / 100))}*` : ""}\n\n${origin}/#/mitra`, "Info afiliator: sedekah terjadwal");
    })());
    return json({ ok: true, donasi_id: id });
  });

  /* ================= Rute admin ================= */
  R("GET", "admin/saldo", async ({ env, req }) => {
    await requireAdmin(env, req); await kedaluwarsa(env);
    const now = witaKini();
    const akun = await all(env, `SELECT a.id,a.nama,a.wa,a.created_at,f.nama fr_nama, ${SALDO("a.id")} saldo, ${DASAR("a.id")} dasar,
      (SELECT COUNT(*) FROM saldo_jadwal j WHERE j.akun_id=a.id AND j.status='aktif') jadwal_aktif FROM saldo_akun a LEFT JOIN fundraisers f ON f.id=a.fundraiser_id ORDER BY a.id DESC LIMIT 500`);
    const topup = await all(env, "SELECT t.*, a.nama, a.wa FROM saldo_topup t JOIN saldo_akun a ON a.id=t.akun_id WHERE t.status IN ('pending','paid') OR t.created_at > datetime('now','-7 days') ORDER BY t.status='pending' DESC, t.created_at DESC LIMIT 60");
    const titipan = await one(env, "SELECT COALESCE(SUM(jumlah),0) total FROM saldo_mutasi");
    const jumlah = await one(env, "SELECT (SELECT COUNT(*) FROM saldo_akun) akun, (SELECT COUNT(DISTINCT akun_id) FROM saldo_jadwal WHERE status='aktif') aktif");
    const hari = await one(env, "SELECT COALESCE(SUM(status='berhasil'),0) berhasil, COALESCE(SUM(CASE WHEN status='berhasil' THEN nominal END),0) total, COALESCE(SUM(status IN ('kurang','tutup')),0) gagal FROM saldo_eksekusi WHERE tanggal=?", now.tgl);
    const salur = await one(env, "SELECT COALESCE(SUM(total),0) total, COUNT(*) n FROM donations WHERE metode='saldo' AND status='paid'");
    return json({ titipan: titipan.total, akun_total: jumlah.akun, akun_aktif: jumlah.aktif, hari, tersalur: salur, akun, topup: topup.map((t) => ({ id: t.id, nama: t.nama, wa: t.wa, total: t.total, nominal: t.nominal, kode_unik: t.kode_unik, metode: t.metode, status: t.status, bukti_id: t.bukti_id, klaim_at: t.klaim_at, catatan: t.catatan, oleh: t.oleh, created_at: t.created_at, paid_at: t.paid_at })) });
  });
  // Uang yang SUDAH diterima lebih dulu (transfer/QRIS/tunai, tanpa kode unik): admin mencatat nominal apa adanya,
  // langsung lunas, dan bisa sekaligus membuatkan jadwalnya. Batas 25% tidak berlaku karena uangnya sudah di WIZ.
  const mungkinDobel = async (env, wa, nominal) => {
    if (!nominal) return [];
    const d = await all(env, "SELECT id,total,created_at FROM donations WHERE wa=? AND metode!='saldo' AND status IN ('paid','pending') AND total BETWEEN ? AND ? AND created_at > datetime('now','-45 days') ORDER BY created_at DESC LIMIT 3", wa, nominal, nominal + 999);
    const t = await all(env, "SELECT t.id,t.total,t.status,t.created_at FROM saldo_topup t JOIN saldo_akun a ON a.id=t.akun_id WHERE a.wa=? AND ((t.status='pending') OR (t.status='paid' AND t.total BETWEEN ? AND ? AND t.paid_at > datetime('now','-7 days'))) ORDER BY t.created_at DESC LIMIT 3", wa, nominal, nominal + 999);
    return [...d.map((x) => `Donasi ${x.id} sebesar ${rp(x.total)} sudah ada di menu Donasi. Bila itu uang yang sama, batalkan dulu donasinya agar tidak tercatat dua kali.`),
      ...t.map((x) => (x.status === "pending" ? `Ada top up ${x.id} sebesar ${rp(x.total)} yang masih menunggu. Bila itu uang yang sama, cukup tekan Tandai lunas di sana.` : `Top up ${x.id} sebesar ${rp(x.total)} baru saja dicatat lunas.`))];
  };
  R("GET", "admin/saldo/cari", async ({ env, req }) => {
    await requireAdmin(env, req, "keuangan");
    const u = new URL(req.url).searchParams, wa = waFull(u.get("wa"));
    if (!/^628\d{7,12}$/.test(wa)) return json({ sah: false });
    const a = await one(env, `SELECT a.id,a.nama,a.sapaan,a.setuju_at, ${SALDO("a.id")} saldo FROM saldo_akun a WHERE a.wa=?`, wa), d = a ? null : await one(env, "SELECT nama,sapaan FROM donors WHERE wa=?", wa);
    return json({ sah: true, wa, akun: a && { id: a.id, nama: a.nama, sapaan: a.sapaan, saldo: a.saldo, setuju: !!a.setuju_at, jadwal: (await jadwalList(env, a.id)).filter((j) => j.status !== "selesai") }, donatur: d, dobel: await mungkinDobel(env, wa, int(u.get("nominal"))) });
  });
  const tambahJadwal = (env, akunId, j) => ST(env, `INSERT INTO saldo_jadwal(akun_id,campaign_id,nominal,pola,hari,jam,status,mulai_tgl) SELECT ?,?,?,?,?,?,CASE WHEN ${SALDO("?")}>0 THEN 'aktif' ELSE 'tunggu' END,? WHERE (SELECT COUNT(*) FROM saldo_jadwal WHERE akun_id=? AND status NOT IN ('hapus','selesai')) < ${MAKS_JADWAL}`,
    akunId, j.campaign_id, j.nominal, j.pola, j.hari, j.jam, akunId, mulai(j.jam), akunId);
  const penuh = async (env, akunId) => (await one(env, "SELECT COUNT(*) n FROM saldo_jadwal WHERE akun_id=? AND status NOT IN ('hapus','selesai')", akunId)).n >= MAKS_JADWAL;
  const CARA = { transfer: "transfer bank", qris: "QRIS", tunai: "tunai" };
  R("POST", "admin/saldo/manual", async ({ env, ctx, req, body }) => {
    const me = await requireAdmin(env, req, "keuangan"), cfg = await settings(env), origin = asal(req);
    const kunci = str(body.kunci, 11), id = "T" + kunci, wa = waFull(body.wa), nominal = int(body.nominal), metode = str(body.metode, 10), tgl = str(body.tanggal, 10), hariIni = witaKini().tgl;
    if (!/^[A-Z0-9]{11}$/.test(kunci)) throw bad("Formulir tidak lengkap. Muat ulang halaman lalu coba lagi.");
    if (await one(env, "SELECT id FROM saldo_topup WHERE id=?", id)) return json({ ok: true, info: "Dana ini sudah tercatat." }); // klik ganda / kirim ulang
    if (!/^628\d{7,12}$/.test(wa)) throw bad("Nomor WhatsApp belum benar. Contoh: 0812 3456 7890.");
    if (nominal < MIN_SEDEKAH) throw bad(`Nominal yang diterima minimal ${rp(MIN_SEDEKAH)}.`);
    if (nominal > 1_000_000_000) throw bad("Nominal terlalu besar. Periksa lagi angkanya.");
    if (!Object.hasOwn(CARA, metode)) throw bad("Pilih cara uang diterima.");
    if (!/^\d{4}-\d\d-\d\d$/.test(tgl) || isNaN(Date.parse(tgl)) || new Date(tgl).toISOString().slice(0, 10) !== tgl) throw bad("Isi tanggal uang diterima.");
    if (tgl > hariIni) throw bad("Tanggal uang diterima tidak boleh di masa depan.");
    let a = await one(env, `SELECT a.*, ${DASAR("a.id")} dasar FROM saldo_akun a WHERE a.wa=?`, wa);
    const nama = str(body.nama, 80), sapaan = str(body.sapaan, 10);
    if (!a && !nama) throw bad("Nama donatur wajib diisi.");
    if (!a?.setuju_at && !body.setuju) throw bad("Pastikan donatur sudah setuju dananya dititipkan (wakalah), lalu centang pernyataannya.");
    const j = body.jadwal ? await bacaJadwal(env, body.jadwal) : null;
    if (j && j.nominal > nominal + (a ? (await one(env, `SELECT ${SALDO("?")} s`, a.id)).s : 0)) throw bad("Nominal tiap sedekah lebih besar dari dana yang tersedia.");
    if (j && a && (await penuh(env, a.id))) throw bad(`Donatur ini sudah punya ${MAKS_JADWAL} jadwal. Hapus salah satu dulu, atau catat dananya tanpa jadwal baru.`);
    const fr = !a && body.ref ? await cariFr(env, body.ref) : null;
    if (!a && body.ref && !fr) throw bad("Kode afiliator tidak ditemukan.");
    const dobel = body.tetap ? [] : await mungkinDobel(env, wa, nominal);
    if (dobel.length) return json({ ok: false, dobel });
    if (!cfg.situs_url && !/localhost|127\.0\.0\.1/.test(origin)) await run(env, "INSERT INTO settings(key,value) VALUES('situs_url',?) ON CONFLICT(key) DO UPDATE SET value=excluded.value", JSON.stringify(origin));
    if (!a) {
      const donorId = await upsertDonor(env, wa, { nama, sapaan });
      await run(env, "INSERT OR IGNORE INTO saldo_akun(token,wa,nama,sapaan,anonim,donor_id,fundraiser_id,setuju_at) VALUES(?,?,?,?,?,?,?,?)", randomId(24), wa, nama, sapaan, body.anonim ? 1 : 0, donorId, fr?.id || null, nowIso());
      a = await one(env, "SELECT * FROM saldo_akun WHERE wa=?", wa);
    } else {
      if (!a.setuju_at) await run(env, "UPDATE saldo_akun SET setuju_at=? WHERE id=?", nowIso(), a.id);
      // Akun yang belum pernah terisi bisa saja didaftarkan orang lain: tautan lamanya dimatikan sebelum dana masuk
      if (!a.dasar && cfg.fonnte_token) { a.token = randomId(24); await run(env, "UPDATE saldo_akun SET token=? WHERE id=?", a.token, a.id); }
    }
    const tglId = tgl.split("-").reverse().join("/"), cat = [`Dicatat manual ${me.nama}, diterima ${tglId} (${CARA[metode]})`, str(body.catatan, 150)].filter(Boolean).join(" · ");
    // Satu transaksi. Kunci formulir unik: bila sudah pernah masuk, seluruhnya batal dan tidak ada yang tercatat dua kali.
    try { await env.DB.batch([
      ST(env, "INSERT INTO saldo_topup(id,akun_id,nominal,kode_unik,total,metode,status,catatan,oleh,created_at,paid_at) VALUES(?,?,?,0,?,?,'paid',?,?,?,datetime('now'))", id, a.id, nominal, nominal, metode, cat, me.nama, nowIso()),
      ST(env, "INSERT INTO saldo_mutasi(akun_id,jenis,jumlah,kunci,keterangan) SELECT akun_id,'topup',total,'topup:'||id,? FROM saldo_topup WHERE id=?", `Dana diterima ${tglId} (${CARA[metode]})`, id),
      ...(j ? [ST(env, `INSERT INTO saldo_jadwal(akun_id,campaign_id,nominal,pola,hari,jam,status,mulai_tgl) VALUES(?,?,?,?,?,?,'aktif',?)`, a.id, j.campaign_id, j.nominal, j.pola, j.hari, j.jam, mulai(j.jam))] : []),
      ST(env, "UPDATE saldo_akun SET tipis_at=NULL WHERE id=?", a.id),
      ST(env, "UPDATE saldo_jadwal SET kurang_at=NULL WHERE akun_id=?", a.id),
      aktifkanTunggu(env, a.id),
    ]); } catch (e) { if (await one(env, "SELECT id FROM saldo_topup WHERE id=?", id)) return json({ ok: true, info: "Dana ini sudah tercatat." }); throw e; }
    const saldo = (await one(env, `SELECT ${SALDO("?")} s`, a.id)).s, kabar = body.kabari !== false && cfg.notif_donatur;
    if (kabar) {
      const aktif = (await jadwalList(env, a.id)).filter((x) => x.status === "aktif");
      latar(ctx, notifWA(env, cfg, wa, `Assalamu'alaikum ${nm(a)},\n\n✅ Alhamdulillah, dana Anda *${rp(nominal)}* yang kami terima ${tglId} (${CARA[metode]}) sudah dicatat sebagai *Saldo Sedekah*.\nSaldo sekarang: *${rp(saldo)}*\n\n` +
        (aktif.length ? `Jadwal penyaluran:\n${aktif.map((x) => `• ${rp(x.nominal)} untuk ${x.program}, ${x.teks}`).join("\n")}` : "Belum ada jadwal. Anda bisa mengaturnya di tautan berikut.") +
        `\n\n*Tautan pribadi Anda* untuk melihat saldo dan mengubah jadwal (simpan, jangan dibagikan):\n${tautan(origin, a.token)}\n\nBila ada yang tidak sesuai, balas pesan ini.`, "Saldo sedekah: dana dicatat admin"));
    }
    return json({ ok: true, akun_id: a.id, saldo, info: `${rp(nominal)} masuk ke saldo ${a.nama}${j ? " dan jadwalnya sudah aktif" : ""}.${kabar ? " Donatur dikabari lewat WhatsApp." : ""}` }, 201);
  });
  // Admin membantu donatur mengatur jadwal; setiap perubahan dikabarkan ke donatur
  const akunAdmin = async (env, id) => { const a = await one(env, "SELECT * FROM saldo_akun WHERE id=?", int(id)); if (!a) throw new HttpError(404, "Akun saldo tidak ditemukan."); return a; };
  const kabarJadwal = async (env, ctx, req, a, kata, j) => {
    const cfg = await settings(env);
    if (cfg.notif_donatur) latar(ctx, notifWA(env, cfg, a.wa, `Assalamu'alaikum ${nm(a)},\n\nJadwal sedekah Anda ${kata} admin WIZ:\n• ${rp(j.nominal)} untuk ${j.program || j.judul}, ${teksJadwal(j)}\n\nLihat atau ubah jadwal:\n${tautan(asal(req), a.token)}\n\nBila tidak sesuai, balas pesan ini.`, "Saldo sedekah: jadwal diatur admin"));
  };
  R("POST", "admin/saldo/:id/jadwal", async ({ env, ctx, req, p, body }) => {
    await requireAdmin(env, req, "keuangan"); const a = await akunAdmin(env, p.id), j = await bacaJadwal(env, body);
    const [r] = await env.DB.batch([tambahJadwal(env, a.id, j)]);
    if (!r.meta.changes) throw bad(`Maksimal ${MAKS_JADWAL} jadwal. Hapus salah satu dulu.`);
    await kabarJadwal(env, ctx, req, a, "ditambahkan", j); return json({ ok: true, info: "Jadwal ditambahkan dan donatur dikabari." }, 201);
  });
  R("DELETE", "admin/saldo/:id/jadwal/:jid", async ({ env, ctx, req, p }) => {
    await requireAdmin(env, req, "keuangan"); const a = await akunAdmin(env, p.id);
    const j = await one(env, "SELECT j.*, c.judul FROM saldo_jadwal j LEFT JOIN campaigns c ON c.id=j.campaign_id WHERE j.id=? AND j.akun_id=? AND j.status!='hapus'", int(p.jid), a.id);
    if (!j) throw new HttpError(404, "Jadwal tidak ditemukan.");
    await run(env, "UPDATE saldo_jadwal SET status='hapus' WHERE id=?", j.id);
    await kabarJadwal(env, ctx, req, a, "dihapus", j); return json({ ok: true, info: "Jadwal dihapus. Saldonya tetap utuh." });
  });
  R("GET", "admin/saldo/:id", async ({ env, req, p }) => {
    await requireAdmin(env, req);
    const a = await one(env, `SELECT a.*, ${SALDO("a.id")} saldo, ${DASAR("a.id")} dasar, ${TERKECIL("a.id")} terkecil, ${ADA_RAMADAN("a.id")} ramadan FROM saldo_akun a WHERE a.id=?`, int(p.id));
    if (!a) throw new HttpError(404, "Akun saldo tidak ditemukan.");
    return json({ ...(await akunOut(env, a, await settings(env))), id: a.id, wa: a.wa, created_at: a.created_at });
  });
  R("POST", "admin/saldo/:id/tautan", async ({ env, ctx, req, p }) => {
    await requireAdmin(env, req, "crm");
    const a = await one(env, "SELECT id,wa FROM saldo_akun WHERE id=?", int(p.id)); if (!a) throw new HttpError(404, "Akun saldo tidak ditemukan.");
    await run(env, "UPDATE saldo_akun SET tautan_at=NULL WHERE id=?", a.id); await kirimTautan(env, ctx, req, a.wa); return json({ ok: true });
  });
  R("POST", "admin/saldo/topup/:id/lunas", async ({ env, ctx, req, p }) => {
    const me = await requireAdmin(env, req, "keuangan"), t = await one(env, "SELECT status FROM saldo_topup WHERE id=?", p.id);
    if (!t) throw new HttpError(404, "Top up tidak ditemukan.");
    if (t.status === "cancelled") throw bad("Top up ini sudah dibatalkan. Minta donatur membuat top up baru.");
    return json({ ok: true, info: (await lunasTopup(env, ctx, req, p.id, me.nama)) ? "Top up lunas. Saldo donatur bertambah dan ia dikabari lewat WhatsApp." : "Sudah lunas sebelumnya." });
  });
  R("POST", "admin/saldo/topup/:id/batal", async ({ env, ctx, req, p, body }) => {
    const me = await requireAdmin(env, req, "keuangan"), alasan = str(body.alasan, 120);
    const t = await one(env, "SELECT t.*, a.wa, a.nama, a.sapaan FROM saldo_topup t JOIN saldo_akun a ON a.id=t.akun_id WHERE t.id=?", p.id);
    if (!t) throw new HttpError(404, "Top up tidak ditemukan.");
    if (t.status === "cancelled") throw bad("Top up ini sudah dibatalkan.");
    if (!alasan) throw bad("Isi alasan pembatalan.");
    const cat = `Dibatalkan ${me.nama}: ${alasan}`;
    if (t.status === "paid") {
      // Koreksi salah tandai lunas: hanya bila saldo masih utuh untuk ditarik kembali
      const h = await env.DB.batch([
        ST(env, `INSERT OR IGNORE INTO saldo_mutasi(akun_id,jenis,jumlah,kunci,keterangan) SELECT akun_id,'koreksi',-total,'batal-topup:'||id,? FROM saldo_topup WHERE id=? AND status='paid' AND ${SALDO("saldo_topup.akun_id")}>=total`, cat, t.id),
        ST(env, "UPDATE saldo_topup SET status='cancelled', catatan=? WHERE id=? AND EXISTS(SELECT 1 FROM saldo_mutasi WHERE kunci='batal-topup:'||?)", cat, t.id, t.id),
        ST(env, `UPDATE saldo_jadwal SET status='tunggu' WHERE akun_id=? AND status='aktif' AND ${SALDO("?")}<=0`, t.akun_id, t.akun_id),
      ]);
      if (!h[0].meta.changes) throw bad("Sebagian dana top up ini sudah disalurkan, jadi tidak bisa dibatalkan. Batalkan dulu donasinya di menu Donasi.");
    } else {
      const r = await run(env, "UPDATE saldo_topup SET status='cancelled', catatan=? WHERE id=? AND status NOT IN ('paid','cancelled')", cat, t.id);
      if (!r.meta.changes) throw bad("Status top up baru saja berubah. Muat ulang halaman.");
    }
    const cfg = await settings(env);
    if (cfg.notif_donatur) latar(ctx, notifWA(env, cfg, t.wa, `Assalamu'alaikum ${nm(t)},\n\nTop up Saldo Sedekah *${rp(t.total)}* dibatalkan admin.\nAlasan: ${alasan}\n\nBila ada kekeliruan, silakan hubungi admin WIZ.`, "Saldo sedekah: top up dibatalkan"));
    return json({ ok: true, info: "Top up dibatalkan." });
  });

  /* ================= Pemotongan terjadwal (cron tiap 15 menit) ================= */
  async function proses(env, kini = witaKini()) {
    const cfg = await settings(env), rm = ramadan(cfg);
    const rmSql = rm ? Object.keys(RAMADAN_POLA).flatMap((p) => RAMADAN_JAM.filter((j) => rm.jalan(p, kini.tgl, j)).map((j) => ` OR (j.pola='${p}' AND j.jam='${j}')`)).join("") : "";
    // 1. Catat semua jadwal yang jatuh tempo hari ini. Kunci (jadwal, tanggal) membuat pengulangan aman.
    await run(env, `INSERT OR IGNORE INTO saldo_eksekusi(jadwal_id,tanggal,akun_id,campaign_id,nominal,donasi_id) SELECT j.id,?,j.akun_id,j.campaign_id,j.nominal,'W'||hex(randomblob(7)) FROM saldo_jadwal j
      WHERE j.status='aktif' AND j.jam<=? AND j.mulai_tgl<=? AND (j.pola='harian' OR (j.pola='mingguan' AND instr(','||j.hari||',', ?)>0)${rmSql})`, kini.tgl, kini.jam, kini.tgl, `,${kini.hari},`);
    // 2. Proses satu jadwal per donatur di tiap putaran, agar dua jadwal bersamaan tidak memakai saldo yang sama
    for (let i = 0; i <= MAKS_JADWAL; i++) {
      if (!(await one(env, "SELECT 1 x FROM saldo_eksekusi WHERE status='antre' LIMIT 1"))) break;
      await env.DB.batch([
        ST(env, `UPDATE saldo_eksekusi SET status=CASE WHEN NOT EXISTS(SELECT 1 FROM campaigns c WHERE c.id=saldo_eksekusi.campaign_id AND c.status='aktif' AND c.jenis_dana='infak') THEN 'tutup'
            WHEN ${SALDO("saldo_eksekusi.akun_id")} >= nominal THEN 'potong' ELSE 'kurang' END
          WHERE status='antre' AND id IN (SELECT MIN(id) FROM saldo_eksekusi WHERE status='antre' GROUP BY akun_id)`),
        ST(env, "INSERT INTO saldo_mutasi(akun_id,jenis,jumlah,kunci,donasi_id,keterangan) SELECT akun_id,'sedekah',-nominal,'jadwal:'||jadwal_id||':'||tanggal,donasi_id,'Sedekah terjadwal' FROM saldo_eksekusi WHERE status='potong'"),
        ST(env, `INSERT INTO donations(${KOLOM_DONASI}) SELECT e.donasi_id,c.id,'infak',e.nominal,0,e.nominal,a.donor_id,a.sapaan,a.nama,a.wa,a.anonim,'saldo','online','paid',f.id,${KOMISI},1,'Sedekah terjadwal',datetime('now'),datetime('now')
          FROM saldo_eksekusi e JOIN saldo_akun a ON a.id=e.akun_id JOIN campaigns c ON c.id=e.campaign_id LEFT JOIN fundraisers f ON f.id=a.fundraiser_id AND f.status='aktif' WHERE e.status='potong'`, cfg.upah_afiliator_persen),
        ST(env, "INSERT OR IGNORE INTO sync_queue(entity,ref) SELECT 'donasi',donasi_id FROM saldo_eksekusi WHERE status='potong'"),
        ST(env, "UPDATE saldo_jadwal SET status='jeda' WHERE id IN (SELECT jadwal_id FROM saldo_eksekusi WHERE status='tutup' AND diberitahu=0)"),
        ST(env, `UPDATE saldo_eksekusi SET status=CASE status WHEN 'potong' THEN 'berhasil' ELSE status END, sisa=${SALDO("saldo_eksekusi.akun_id")} WHERE sisa IS NULL AND status IN ('potong','kurang','tutup')`),
        // Saldo habis: jadwal otomatis berhenti sampai donatur top up
        ST(env, `UPDATE saldo_jadwal SET status='tunggu' WHERE status='aktif' AND akun_id IN (SELECT akun_id FROM saldo_eksekusi WHERE diberitahu=0 AND sisa<=0) AND ${SALDO("saldo_jadwal.akun_id")}<=0`),
      ]);
    }
    const hasil = await kabari(env, cfg, kini, rm);
    if (rm && rm.lewat(kini.tgl)) await tutupRamadan(env, cfg).catch((e) => console.error("ramadan", e));
    return hasil;
  }

  // Setelah Idul Fitri: jadwal Ramadan ditandai selesai dan donatur menerima rekap sekali
  async function tutupRamadan(env, cfg) {
    const rows = await all(env, `SELECT j.id,a.token,a.wa,a.nama,a.sapaan,${SALDO("a.id")} saldo,(SELECT COUNT(*) FROM saldo_eksekusi e WHERE e.jadwal_id=j.id AND e.status='berhasil') n,(SELECT COALESCE(SUM(e.nominal),0) FROM saldo_eksekusi e WHERE e.jadwal_id=j.id AND e.status='berhasil') total,
      EXISTS(SELECT 1 FROM wa_berhenti b WHERE b.wa=a.wa) berhenti FROM saldo_jadwal j JOIN saldo_akun a ON a.id=j.akun_id WHERE j.pola IN ('ramadan','ramadan10') AND j.status IN ('aktif','tunggu','jeda') ORDER BY j.id LIMIT 200`);
    if (!rows.length) return;
    const base = cfg.situs_url || "";
    await env.DB.batch(rows.flatMap((r) => [
      // Pesan hanya masuk bila status benar-benar berubah pada transaksi ini
      ...(r.n && cfg.notif_donatur && !r.berhenti ? [ST(env, "INSERT INTO wa_antrean(wa,nama,pesan,label) SELECT ?,?,?,'Sedekah Ramadan: rekap' FROM saldo_jadwal WHERE id=? AND status!='selesai'", r.wa, r.nama,
        `Assalamu'alaikum ${nm(r)},\n\n🌙 Alhamdulillah, *${r.n} malam* sedekah Ramadan Anda sudah tersalurkan, total *${rp(r.total)}*. Semoga Allah menerima amal kita semua.\n\n${r.saldo > 0 ? `Sisa saldo Anda *${rp(r.saldo)}*. Anda bisa menyalurkannya sekarang atau melanjutkannya sebagai sedekah subuh:` : "Ingin kebiasaan baik ini berlanjut? Atur sedekah subuh Anda di sini:"}\n${tautan(base, r.token)}`, r.id)] : []),
      ST(env, "UPDATE saldo_jadwal SET status='selesai' WHERE id=?", r.id),
    ]));
  }

  // Pemberitahuan hasil: pesan sejenis digabung dalam satu permintaan Fonnte memakai variabel {name}, {var1}, …
  async function kabari(env, cfg, kini, rm) {
    await run(env, "UPDATE wa_antrean SET status='menunggu', alasan=NULL WHERE status='saldo' AND created_at < datetime('now','-10 minutes')");
    const rows = await all(env, `SELECT e.id,e.status,e.nominal,e.sisa,e.jadwal_id,e.akun_id,a.token,a.wa,a.nama,a.sapaan,a.notif_wa,a.tipis_at,j.kurang_at,j.pola,j.jam,e.tanggal,(SELECT COUNT(*) FROM saldo_jadwal x WHERE x.akun_id=e.akun_id AND x.id!=j.id AND x.status IN ('aktif','tunggu')) lain,c.judul,${DASAR("e.akun_id")} dasar,${TERKECIL("e.akun_id")} terkecil,
      EXISTS(SELECT 1 FROM wa_berhenti b WHERE b.wa=a.wa) berhenti, f.id fr_id,f.nama fr_nama,f.wa fr_wa,d.komisi_persen
      FROM saldo_eksekusi e JOIN saldo_akun a ON a.id=e.akun_id JOIN saldo_jadwal j ON j.id=e.jadwal_id LEFT JOIN campaigns c ON c.id=e.campaign_id LEFT JOIN donations d ON d.id=e.donasi_id LEFT JOIN fundraisers f ON f.id=d.fundraiser_id
      WHERE e.diberitahu=0 AND e.status IN ('berhasil','kurang','tutup') ORDER BY e.id LIMIT ${MAKS_PROSES}`);
    if (!rows.length) return { berhasil: 0, kurang: 0, tutup: 0, terkirim: 0 };
    const base = cfg.situs_url || "", kel = {}, tipis = new Set(), kurang = new Set();
    const tambah = (k, wa, nama, v) => (kel[k] ||= []).push({ wa, nama, v });
    // Bila satu donatur punya beberapa hasil sekaligus, kabar saldo habis/tipis cukup di yang terakhir
    const akhir = new Map(rows.filter((r) => r.status === "berhasil").map((r) => [r.akun_id, r.id]));
    for (const r of rows) {
      const diam = r.berhenti || !cfg.notif_donatur, link = `${base}/#/saldo/${r.token}`, prog = r.judul || "program Anda", terakhir = akhir.get(r.akun_id) === r.id;
      if (r.status === "berhasil") {
        // Sedekah Ramadan yang saldonya cukup sampai malam terakhir tidak perlu peringatan top up
        const ke = rm && RAMADAN_POLA[r.pola] ? rm.malamKe(r.tanggal, r.jam) : 0;
        if (ke && !r.lain && r.sisa >= r.nominal * Math.max(0, rm.hari - ke)) { if (!diam && r.notif_wa) tambah("ramadan", r.wa, nm(r), [rp(r.nominal), prog, rp(r.sisa), link, String(ke)]); continue; }
        const habis = terakhir && r.sisa <= 0, tp = terakhir && !habis && !r.tipis_at && bolehTopup(r.sisa, r.dasar, r.terkecil);
        if (tp) tipis.add(r.akun_id);
        if (diam || (!r.notif_wa && !habis && !tp)) continue;
        tambah(habis ? "habis" : tp ? "tipis" : "ok", r.wa, nm(r), [rp(r.nominal), prog, rp(r.sisa), link]);
      } else if (r.status === "kurang") {
        if (r.sisa <= 0 || r.kurang_at) continue; // sudah dikabari
        kurang.add(r.jadwal_id); if (!diam) tambah("kurang", r.wa, nm(r), [rp(r.nominal), prog, rp(r.sisa), link]);
      } else if (!diam) tambah("tutup", r.wa, nm(r), [rp(r.nominal), prog, rp(r.sisa), link]);
    }
    const ok = rows.filter((r) => r.status === "berhasil");
    if (cfg.notif_fundraiser) {
      const per = new Map();
      for (const r of ok) if (r.fr_id) { const x = per.get(r.fr_id) || { nama: r.fr_nama, wa: r.fr_wa, n: 0, t: 0, k: 0 }; x.n++; x.t += r.nominal; x.k += r.komisi_persen > 0 ? Math.round(r.nominal * r.komisi_persen / 100) : 0; per.set(r.fr_id, x); }
      for (const x of per.values()) tambah("afiliator", x.wa, x.nama, [String(x.n), rp(x.t), rp(x.k), `${base}/#/mitra`]);
    }
    if (cfg.notif_admin && cfg.wa_admin) {
      const g = rows.filter((r) => r.status === "kurang").length, tt = rows.filter((r) => r.status === "tutup").length, total = rp(ok.reduce((s, r) => s + r.nominal, 0));
      const nomor = [waFull(cfg.wa_admin), ...(cfg.notif_pundi && cfg.wa_pundi && waFull(cfg.wa_pundi) !== waFull(cfg.wa_admin) ? [waFull(cfg.wa_pundi)] : [])];
      if (ok.length || tt || kurang.size) for (const w of nomor) tambah("admin", w, "Admin", [String(ok.length), total, String(g), String(tt), `${base}/admin#saldo`, `${kini.tgl.split("-").reverse().join("/")} ${kini.jam}`]);
    }
    // Simpan pesan + tandai sudah diberitahu dalam satu transaksi, baru kirim. Gagal kirim → antrean biasa mencoba lagi.
    const paket = [], isi = [], cap = `s${Date.now().toString(36)}`;
    for (const [k, list] of Object.entries(kel)) for (let i = 0; i < list.length; i += WA_PER_KIRIM) {
      const bag = list.slice(i, i + WA_PER_KIRIM), kunci = `${cap}-${paket.length}`;
      paket.push({ k, bag, kunci });
      for (const x of bag) isi.push({ wa: x.wa, nama: x.nama, pesan: isiVar(TEMPLAT[k][1], x), label: TEMPLAT[k][0], kunci });
    }
    const stmts = [];
    const j = (v) => JSON.stringify(v);
    for (let i = 0; i < isi.length; i += 200) stmts.push(ST(env, "INSERT INTO wa_antrean(wa,nama,pesan,status,label,alasan) SELECT json_extract(value,'$.wa'),json_extract(value,'$.nama'),json_extract(value,'$.pesan'),'saldo',json_extract(value,'$.label'),json_extract(value,'$.kunci') FROM json_each(?)", j(isi.slice(i, i + 200))));
    stmts.push(ST(env, "UPDATE saldo_eksekusi SET diberitahu=1 WHERE id IN (SELECT value FROM json_each(?))", j(rows.map((r) => r.id))));
    if (tipis.size) stmts.push(ST(env, "UPDATE saldo_akun SET tipis_at=datetime('now') WHERE id IN (SELECT value FROM json_each(?))", j([...tipis])));
    if (kurang.size) stmts.push(ST(env, "UPDATE saldo_jadwal SET kurang_at=datetime('now') WHERE id IN (SELECT value FROM json_each(?))", j([...kurang])));
    await env.DB.batch(stmts);
    let terkirim = 0;
    const hasil = [];
    for (const [i, { k, bag, kunci }] of paket.entries()) {
      if (!cfg.fonnte_token) { hasil.push(["gagal", "WhatsApp otomatis belum diatur", kunci]); continue; }
      if (i >= MAKS_KIRIM) { hasil.push(["menunggu", null, kunci]); continue; }
      const satu = bag.length === 1;
      const r = satu ? await sendWA(cfg, bag[0].wa, isiVar(TEMPLAT[k][1], bag[0])) : await sendWA(cfg, bag.map((x) => [x.wa, aman(x.nama), ...x.v.map(aman)].join("|")).join(","), TEMPLAT[k][1], null, { delay: "3-8" });
      if (r.ok) terkirim += bag.length;
      hasil.push([r.ok ? "terkirim" : "menunggu", null, kunci]);
    }
    if (hasil.length) await env.DB.batch(hasil.map(([s, al, kunci]) => ST(env, "UPDATE wa_antrean SET status=?, alasan=?, dikirim_at=CASE WHEN ?='menunggu' THEN NULL ELSE datetime('now') END WHERE status='saldo' AND alasan=?", s, al, s, kunci)));
    return { berhasil: ok.length, kurang: rows.filter((r) => r.status === "kurang").length, tutup: rows.filter((r) => r.status === "tutup").length, terkirim };
  }

  /* ================= Pembatalan donasi dari saldo oleh admin ================= */
  // Uangnya kembali menjadi titipan (bukan tunai). Dipanggil dari batalkanDonasi, satu transaksi dengan perubahan status.
  const stmtKembali = (env, donasiId) => [
    ST(env, "INSERT OR IGNORE INTO saldo_mutasi(akun_id,jenis,jumlah,kunci,keterangan) SELECT m.akun_id,'kembali',-m.jumlah,'kembali:'||m.donasi_id,'Donasi '||m.donasi_id||' dibatalkan admin' FROM saldo_mutasi m JOIN donations d ON d.id=m.donasi_id WHERE m.donasi_id=? AND d.status='paid'", donasiId),
  ];
  async function setelahKembali(env, donasiId) {
    const m = await one(env, "SELECT akun_id FROM saldo_mutasi WHERE donasi_id=?", donasiId);
    if (m) await env.DB.batch([aktifkanTunggu(env, m.akun_id)]);
  }
  return { proses, kedaluwarsa, statusGateway, stmtKembali, setelahKembali };
}

/* ================= Isi pesan ================= */
const aman = (s) => String(s ?? "").replace(/[|,\n\r{}]/g, " ").replace(/\s+/g, " ").trim().slice(0, 120);
const isiVar = (t, x) => t.replace(/\{name\}/g, () => aman(x.nama)).replace(/\{var(\d+)\}/g, (_, n) => aman(x.v[n - 1]));
const TEMPLAT = {
  ramadan: ["Sedekah Ramadan: berhasil", "Assalamu'alaikum {name},\n\n🌙 Malam ke-{var5} Ramadan. Alhamdulillah, sedekah Anda *{var1}* untuk *{var2}* sudah tersalurkan otomatis.\nSisa saldo: *{var3}*\n\nLihat catatan malam Anda: {var4}"],
  ok: ["Saldo sedekah: berhasil", "Assalamu'alaikum {name},\n\n🌅 Alhamdulillah, sedekah Anda *{var1}* untuk *{var2}* sudah tersalurkan otomatis.\nSisa saldo: *{var3}*\n\nSemoga Allah menerima dan menggantinya dengan yang lebih baik.\n\nAtur jadwal: {var4}"],
  tipis: ["Saldo sedekah: hampir habis", "Assalamu'alaikum {name},\n\n🌅 Alhamdulillah, sedekah Anda *{var1}* untuk *{var2}* sudah tersalurkan otomatis.\n\n⚠️ Sisa saldo tinggal *{var3}*. Agar sedekah Anda tidak terputus, silakan top up di sini:\n{var4}"],
  habis: ["Saldo sedekah: habis", "Assalamu'alaikum {name},\n\n🌅 Alhamdulillah, sedekah Anda *{var1}* untuk *{var2}* sudah tersalurkan otomatis.\n\nSaldo Anda kini habis, sehingga sedekah terjadwal berhenti dulu. Untuk melanjutkan, silakan top up. Jadwal Anda langsung aktif lagi:\n{var4}\n\nJazakumullahu khairan atas keistiqamahannya."],
  kurang: ["Saldo sedekah: tidak cukup", "Assalamu'alaikum {name},\n\nSisa saldo Anda *{var3}*, belum cukup untuk sedekah *{var1}* ke *{var2}*, sehingga hari ini belum disalurkan.\n\nBuka tautan ini untuk memilih:\n1. Salurkan semua sisa saldo sekarang\n2. Top up agar jadwal berlanjut\n{var4}"],
  tutup: ["Saldo sedekah: program ditutup", "Assalamu'alaikum {name},\n\nProgram *{var2}* sudah selesai, jadi sedekah *{var1}* hari ini tidak dipotong dan jadwalnya kami jeda. Saldo Anda *{var3}* tetap aman.\n\nSilakan pilih program lain di sini:\n{var4}"],
  afiliator: ["Info afiliator: sedekah terjadwal", "Assalamu'alaikum {name},\n\nAda *{var1}* sedekah terjadwal dari donatur yang Anda ajak, total *{var2}*.\nKomisi Anda: *{var3}*\n\nRincian: {var4}\n\nJazakumullahu khairan atas ajakan kebaikannya."],
  admin: ["Info admin: sedekah terjadwal", "🌅 Sedekah terjadwal {var6} WITA\n\nBerhasil: *{var1}* donasi, total *{var2}*\nSaldo kurang: {var3}\nProgram ditutup: {var4}\n\nRincian: {var5}"],
};

// Donasi Saya (masuk dengan nomor WhatsApp + kode) dan kabar penyaluran otomatis ke donatur program.
import { sendWA } from "./integrations.js";
import { sha512hex } from "./util.js";

const MENIT_KODE = 10, MAKS_SALAH = 5, MAKS_HARI = 6, MAKS_IP_JAM = 40, HARI_SESI = 90;
const WA_SAH = /^628\d{7,12}$/;

export function donaturRoutes(R, H) {
  const { one, all, run, settings, requireAdmin, json, bad, HttpError, str, int, waFull, nowIso, session, setSession, artCard, artCols, footer, kirimLatar } = H;
  const ST = (env, sql, ...a) => env.DB.prepare(sql).bind(...a);
  const latar = (ctx, p) => { const t = Promise.resolve(p).catch((e) => console.error("donatur", e)); return ctx?.waitUntil ? ctx.waitUntil(t) : t; };

  /* ================= Masuk dengan kode WhatsApp ================= */
  const hashKode = (cfg, wa, kode) => sha512hex(`${kode}|${wa}|${cfg._secret}`);
  const dikenal = (env, wa) => one(env, `SELECT 1 x WHERE EXISTS(SELECT 1 FROM donors WHERE wa=?1) OR EXISTS(SELECT 1 FROM donations WHERE wa=?1) OR EXISTS(SELECT 1 FROM saldo_akun WHERE wa=?1) OR EXISTS(SELECT 1 FROM qurban_peserta WHERE wa=?1) OR EXISTS(SELECT 1 FROM pundi WHERE wa=?1)`, wa);
  // Pembatas permintaan: naikkan hitungan pada jendela waktu berjalan, tolak bila lewat batas
  async function batas(env, kunci, jendela, maks) {
    const r = await one(env, "INSERT INTO donatur_batas(kunci,jendela,n) VALUES(?1,?2,1) ON CONFLICT(kunci) DO UPDATE SET n=CASE WHEN jendela=?2 THEN n+1 ELSE 1 END, jendela=?2 RETURNING n", kunci, jendela);
    return r.n <= maks;
  }
  R("POST", "donatur/kode", async ({ env, ctx, req, body }) => {
    const cfg = await settings(env), wa = waFull(body.wa);
    if (!WA_SAH.test(wa)) throw bad("Nomor WhatsApp belum benar. Contoh: 0812 3456 7890.");
    if (!cfg.fonnte_token) throw bad("Pengiriman kode WhatsApp belum diaktifkan. Silakan hubungi admin WIZ.");
    const ip = req.headers.get("cf-connecting-ip"), now = nowIso();
    if (ip && !(await batas(env, "ip:" + ip, now.slice(0, 13), MAKS_IP_JAM))) throw new HttpError(429, "Terlalu banyak permintaan dari jaringan ini. Coba lagi satu jam lagi.");
    // Jawaban sama untuk nomor yang dikenal maupun tidak, agar daftar donatur tidak bisa ditebak
    const jawab = json({ ok: true, menit: MENIT_KODE });
    const lama = await one(env, "SELECT dibuat FROM donatur_kode WHERE wa=? AND dibuat > datetime('now','-60 seconds')", wa);
    if (lama) return jawab;
    if (!(await batas(env, "wa:" + wa, now.slice(0, 10), MAKS_HARI))) throw new HttpError(429, "Kode untuk nomor ini sudah terlalu sering diminta hari ini. Coba lagi besok atau hubungi admin WIZ.");
    const kode = String(100000 + (crypto.getRandomValues(new Uint32Array(1))[0] % 900000));
    await run(env, "INSERT INTO donatur_kode(wa,hash,dibuat,salah) VALUES(?,?,datetime('now'),0) ON CONFLICT(wa) DO UPDATE SET hash=excluded.hash, dibuat=excluded.dibuat, salah=0", wa, await hashKode(cfg, wa, kode));
    latar(ctx, (async () => {
      if (!(await dikenal(env, wa))) return;
      const teks = (k) => `Kode masuk *Donasi Saya* WIZ Cabang ${cfg.cabang}:\n\n*${k}*\n\nBerlaku ${MENIT_KODE} menit. Jangan berikan kode ini kepada siapa pun, termasuk yang mengaku petugas WIZ. Bila Anda tidak memintanya, abaikan pesan ini.`;
      const r = await sendWA(cfg, wa, teks(kode));
      // Kode disamarkan di riwayat agar tidak terbaca pengurus
      await run(env, "INSERT INTO wa_antrean(wa,nama,pesan,status,alasan,dikirim_at,label) VALUES(?,'',?,?,?,?,'Kode masuk donatur')", wa, teks("••••••"), r.ok ? "terkirim" : "gagal", r.ok ? null : String(r.reason || "gagal").slice(0, 200), nowIso());
    })());
    return jawab;
  });
  R("POST", "donatur/masuk", async ({ env, req, body }) => {
    const cfg = await settings(env), wa = waFull(body.wa), kode = String(body.kode || "").replace(/\D/g, "");
    const salah = () => new HttpError(400, "Kode salah atau sudah kedaluwarsa. Periksa lagi, atau minta kode baru.");
    if (!WA_SAH.test(wa) || kode.length !== 6) throw salah();
    // Percobaan dihitung lebih dulu supaya permintaan serentak tidak melewati batas
    const coba = await run(env, `UPDATE donatur_kode SET salah=salah+1 WHERE wa=? AND salah<${MAKS_SALAH} AND dibuat > datetime('now','-${MENIT_KODE} minutes')`, wa);
    if (!coba.meta.changes) throw salah();
    const pakai = await run(env, "DELETE FROM donatur_kode WHERE wa=? AND hash=?", wa, await hashKode(cfg, wa, kode));
    if (!pakai.meta.changes || !(await dikenal(env, wa))) throw salah();
    return json({ ok: true }, 200, { "set-cookie": await setSession(env, req, "wiz_dn", { t: "d", wa }, HARI_SESI) });
  });
  R("POST", "donatur/keluar", async ({ env, req }) => json({ ok: true }, 200, { "set-cookie": await setSession(env, req, "wiz_dn", { t: "x" }, 0) }));

  R("GET", "donatur/saya", async ({ env, req }) => {
    const s = await session(env, req, "wiz_dn");
    if (!s || s.t !== "d" || !WA_SAH.test(s.wa)) throw new HttpError(401, "Silakan masuk dengan nomor WhatsApp.");
    const wa = s.wa, dn = await one(env, "SELECT id,nama,sapaan FROM donors WHERE wa=?", wa), did = dn?.id || 0;
    const MILIK = "(d.donor_id=?1 OR (d.donor_id IS NULL AND d.wa=?2))", JENIS = "CASE WHEN d.qurban_peserta_id IS NOT NULL OR d.jenis_dana='qurban' THEN 'qurban' WHEN d.jenis_dana='zakat' THEN 'zakat' ELSE 'infak' END";
    const rows = await all(env, `SELECT d.id,d.total,d.status,d.metode,d.created_at,d.paid_at,${JENIS} jenis,c.judul,c.ikon FROM donations d LEFT JOIN campaigns c ON c.id=d.campaign_id
      WHERE ${MILIK} AND (d.status IN ('paid','cancelled') OR (d.status='pending' AND (d.bukti_id IS NOT NULL OR d.klaim_at IS NOT NULL OR d.created_at > datetime('now','-1 day')))) ORDER BY COALESCE(d.paid_at,d.created_at) DESC, d.seq DESC LIMIT 400`, did, wa);
    const tahun = await all(env, `SELECT strftime('%Y', datetime(d.paid_at,'+8 hours')) tahun, ${JENIS} jenis, SUM(d.total) total, COUNT(*) n FROM donations d WHERE ${MILIK} AND d.status='paid' GROUP BY 1,2 ORDER BY 1 DESC`, did, wa);
    const saldo = await one(env, "SELECT a.token, (SELECT COALESCE(SUM(jumlah),0) FROM saldo_mutasi WHERE akun_id=a.id) saldo, (SELECT COUNT(*) FROM saldo_jadwal WHERE akun_id=a.id AND status='aktif') jadwal FROM saldo_akun a WHERE a.wa=?", wa);
    const qurban = await all(env, "SELECT q.kode,q.nama,q.target,q.status,m.tahun_hijriah,(SELECT COALESCE(SUM(nominal),0) FROM donations WHERE qurban_peserta_id=q.id AND status='paid') terkumpul FROM qurban_peserta q JOIN qurban_musim m ON m.id=q.musim_id WHERE q.wa=? AND q.status!='batal' ORDER BY q.id DESC LIMIT 10", wa);
    const kabar = await all(env, `SELECT ${artCols} FROM articles a LEFT JOIN campaigns c ON c.id=a.campaign_id WHERE a.status='terbit' AND a.campaign_id IN (SELECT DISTINCT d.campaign_id FROM donations d WHERE ${MILIK} AND d.status='paid') ORDER BY COALESCE(a.tanggal, date(a.created_at)) DESC, a.id DESC LIMIT 8`, did, wa);
    return json({ nama: dn?.nama || "", sapaan: dn?.sapaan || "", wa: "+" + wa.replace(/^(\d{5})\d+(\d{3})$/, "$1••••$2"), tahun, donasi: rows, saldo, qurban, kabar: kabar.map(artCard) });
  });

  /* ================= Kabar penyaluran otomatis ================= */
  const PENERIMA = `SELECT COALESCE(o.wa,d.wa) wa, MAX(TRIM(COALESCE(o.sapaan,d.sapaan,'')||' '||COALESCE(o.nama,d.nama,''))) nama FROM donations d LEFT JOIN donors o ON o.id=d.donor_id
    WHERE d.campaign_id=? AND d.status='paid' AND COALESCE(o.wa,d.wa,'')!='' AND NOT EXISTS(SELECT 1 FROM wa_berhenti b WHERE b.wa=COALESCE(o.wa,d.wa)) GROUP BY 1`;
  const penerima = async (env, campaignId) => (await all(env, PENERIMA, campaignId)).filter((x) => WA_SAH.test(x.wa));
  const bersih = (s, n) => String(s || "").replace(/[{}|]/g, " ").replace(/\*/g, "").replace(/[ \t]+/g, " ").trim().slice(0, n);
  // jenis: 'laporan' (dokumentasi) atau 'kabar' (kabar singkat program). Setiap kabar hanya bisa dikirim sekali.
  async function kabarkan(env, ctx, req, jenis, ref, oleh) {
    const cfg = await settings(env), origin = new URL(req.url).origin;
    const k = jenis === "laporan"
      ? await one(env, "SELECT a.judul,a.ringkas isi,a.lokasi,a.slug,a.campaign_id,c.judul program FROM articles a JOIN campaigns c ON c.id=a.campaign_id WHERE a.id=? AND a.status='terbit'", ref)
      : await one(env, "SELECT u.judul,u.isi,u.campaign_id,c.slug cslug,c.judul program FROM campaign_updates u JOIN campaigns c ON c.id=u.campaign_id WHERE u.id=? AND c.status!='draft'", ref);
    if (!k) return { n: 0, info: jenis === "laporan" ? "Kabar WhatsApp tidak dikirim karena laporan tidak terkait program." : "Kabar WhatsApp tidak dikirim karena program masih draf." };
    if (await one(env, "SELECT 1 x FROM kabar WHERE jenis=? AND ref=?", jenis, ref)) return { n: 0, info: "Kabar ini sudah pernah dikirim ke donatur, jadi tidak dikirim ulang." };
    if (!cfg.fonnte_token) return { n: 0, info: "Kabar WhatsApp belum dikirim karena Fonnte belum diatur." };
    if (!cfg.notif_donatur) return { n: 0, info: "Kabar WhatsApp tidak dikirim karena notifikasi donatur dimatikan di Pengaturan." };
    const list = await penerima(env, k.campaign_id);
    if (!list.length) return { n: 0, info: "Belum ada donatur program ini yang bisa dikabari." };
    const url = jenis === "laporan" ? `${origin}/berita/${k.slug}` : `${origin}/c/${k.cslug}`, isi = bersih(k.isi, 300);
    const templat = `Assalamu'alaikum {nama},\n\n🌿 Ada kabar dari program *${bersih(k.program, 90)}* yang Anda bantu:\n\n*${bersih(k.judul, 160)}*${isi ? "\n" + isi : ""}${k.lokasi ? `\n📍 ${bersih(k.lokasi, 90)}` : ""}\n\n${jenis === "laporan" ? "Lihat foto dan ceritanya" : "Selengkapnya"}:\n${url}\n\nJazakumullahu khairan. Semoga Allah menerima kebaikan Anda.${footer}`;
    const baris = list.map((x) => { const nama = bersih(String(x.nama).replace(/[,\n\r]/g, " "), 60) || "Bapak/Ibu"; return { wa: x.wa, nama, pesan: templat.replaceAll("{nama}", nama) }; });
    const stmts = [ST(env, "INSERT INTO kabar(jenis,ref,campaign_id,n,oleh) VALUES(?,?,?,?,?)", jenis, ref, k.campaign_id, baris.length, oleh || null)];
    for (let i = 0; i < baris.length; i += 100) stmts.push(ST(env, "INSERT INTO wa_antrean(wa,nama,pesan,templat,label,grup,kabar_id) SELECT json_extract(value,'$.wa'),json_extract(value,'$.nama'),json_extract(value,'$.pesan'),?,'Kabar penyaluran',0,(SELECT id FROM kabar WHERE jenis=? AND ref=?) FROM json_each(?)", templat, jenis, ref, JSON.stringify(baris.slice(i, i + 100))));
    try { await env.DB.batch(stmts); } // satu transaksi: kabar ganda ditolak oleh UNIQUE(jenis,ref)
    catch (e) { if (/UNIQUE/i.test(String(e?.message))) return { n: 0, info: "Kabar ini sudah pernah dikirim ke donatur, jadi tidak dikirim ulang." }; throw e; }
    kirimLatar(env, ctx);
    return { n: baris.length, info: `Kabar dikirim bertahap ke WhatsApp ${baris.length} donatur.` };
  }
  // Laporan dihapus / ditarik jadi draf: pesan yang belum terkirim ikut dibatalkan
  const tarikKabar = (env, jenis, ref) => run(env, "DELETE FROM wa_antrean WHERE status='menunggu' AND kabar_id IN (SELECT id FROM kabar WHERE jenis=? AND ref=?)", jenis, ref);
  R("GET", "admin/kabar/:campaign", async ({ env, req, p, u }) => {
    await requireAdmin(env, req); const cfg = await settings(env), ref = int(u.searchParams.get("laporan"));
    return json({ n: (await penerima(env, int(p.campaign))).length, wa_siap: !!cfg.fonnte_token && !!cfg.notif_donatur, terkirim: ref ? (await one(env, "SELECT n,created_at FROM kabar WHERE jenis='laporan' AND ref=?", ref)) || null : null });
  });
  return { kabarkan, tarikKabar };
}

// Skema database D1. Dibuat otomatis saat aplikasi pertama kali dipanggil.
export const SCHEMA = `
CREATE TABLE IF NOT EXISTS settings (key TEXT PRIMARY KEY, value TEXT);
CREATE TABLE IF NOT EXISTS admins (
  id INTEGER PRIMARY KEY AUTOINCREMENT, nama TEXT NOT NULL, email TEXT NOT NULL UNIQUE,
  pass_hash TEXT NOT NULL, role TEXT NOT NULL DEFAULT 'admin', created_at TEXT NOT NULL DEFAULT (datetime('now')));
CREATE TABLE IF NOT EXISTS media (id INTEGER PRIMARY KEY AUTOINCREMENT, mime TEXT NOT NULL, data TEXT NOT NULL, private INTEGER NOT NULL DEFAULT 0, created_at TEXT NOT NULL DEFAULT (datetime('now')));
CREATE TABLE IF NOT EXISTS campaigns (
  id INTEGER PRIMARY KEY AUTOINCREMENT, slug TEXT NOT NULL UNIQUE, judul TEXT NOT NULL, ringkas TEXT, cerita TEXT,
  jenis_dana TEXT NOT NULL DEFAULT 'infak', kategori TEXT, ikon TEXT, target INTEGER NOT NULL DEFAULT 0, batas TEXT,
  cover_id INTEGER, status TEXT NOT NULL DEFAULT 'aktif', unggulan INTEGER NOT NULL DEFAULT 0, urutan INTEGER NOT NULL DEFAULT 100,
  created_at TEXT NOT NULL DEFAULT (datetime('now')), updated_at TEXT NOT NULL DEFAULT (datetime('now')));
CREATE TABLE IF NOT EXISTS campaign_updates (
  id INTEGER PRIMARY KEY AUTOINCREMENT, campaign_id INTEGER NOT NULL, judul TEXT NOT NULL, isi TEXT, created_at TEXT NOT NULL DEFAULT (datetime('now')));
CREATE TABLE IF NOT EXISTS donors (
  id INTEGER PRIMARY KEY AUTOINCREMENT, wa TEXT NOT NULL UNIQUE, nama TEXT, sapaan TEXT, email TEXT, alamat TEXT, kelurahan TEXT,
  kecamatan TEXT, pekerjaan TEXT, kategori TEXT, catatan TEXT, created_at TEXT NOT NULL DEFAULT (datetime('now')), updated_at TEXT NOT NULL DEFAULT (datetime('now')));
CREATE TABLE IF NOT EXISTS fundraisers (
  id INTEGER PRIMARY KEY AUTOINCREMENT, kode TEXT NOT NULL UNIQUE, nama TEXT NOT NULL, wa TEXT NOT NULL UNIQUE, pin_hash TEXT NOT NULL,
  kota TEXT, status TEXT NOT NULL DEFAULT 'aktif', created_at TEXT NOT NULL DEFAULT (datetime('now')));
CREATE TABLE IF NOT EXISTS donations (
  seq INTEGER PRIMARY KEY AUTOINCREMENT, id TEXT NOT NULL UNIQUE, campaign_id INTEGER, jenis_dana TEXT NOT NULL,
  nominal INTEGER NOT NULL, kode_unik INTEGER NOT NULL DEFAULT 0, total INTEGER NOT NULL,
  donor_id INTEGER, sapaan TEXT, nama TEXT, wa TEXT, anonim INTEGER NOT NULL DEFAULT 0, doa TEXT,
  metode TEXT NOT NULL, kanal TEXT NOT NULL DEFAULT 'online', status TEXT NOT NULL DEFAULT 'pending',
  gateway_ref TEXT, payment_url TEXT, fundraiser_id INTEGER, kotak_kode TEXT, pundi_kode TEXT, petugas TEXT, bukti_id INTEGER, catatan TEXT,
  notified INTEGER NOT NULL DEFAULT 0, created_at TEXT NOT NULL DEFAULT (datetime('now')), paid_at TEXT);
CREATE INDEX IF NOT EXISTS ix_don_status ON donations(status, created_at);
CREATE INDEX IF NOT EXISTS ix_don_campaign ON donations(campaign_id, status);
CREATE INDEX IF NOT EXISTS ix_don_fr ON donations(fundraiser_id, status);
CREATE INDEX IF NOT EXISTS ix_don_donor ON donations(donor_id);
CREATE INDEX IF NOT EXISTS ix_don_kotak ON donations(kotak_kode);
CREATE TABLE IF NOT EXISTS pundi (
  id INTEGER PRIMARY KEY AUTOINCREMENT, kode TEXT UNIQUE, nama TEXT NOT NULL, wa TEXT NOT NULL, alamat TEXT, kelurahan TEXT, kecamatan TEXT,
  patokan TEXT, pekerjaan TEXT, jumlah INTEGER NOT NULL DEFAULT 1, waktu_jemput TEXT, status TEXT NOT NULL DEFAULT 'baru', petugas TEXT,
  donor_id INTEGER, created_at TEXT NOT NULL DEFAULT (datetime('now')));
CREATE TABLE IF NOT EXISTS articles (
  id INTEGER PRIMARY KEY AUTOINCREMENT, slug TEXT NOT NULL UNIQUE, judul TEXT NOT NULL, ringkas TEXT, cover_id INTEGER, campaign_id INTEGER,
  blocks TEXT NOT NULL DEFAULT '[]', lokasi TEXT, tanggal TEXT, penerima INTEGER NOT NULL DEFAULT 0, tersalur INTEGER NOT NULL DEFAULT 0,
  status TEXT NOT NULL DEFAULT 'draf', penulis TEXT, created_at TEXT NOT NULL DEFAULT (datetime('now')), updated_at TEXT NOT NULL DEFAULT (datetime('now')));
CREATE INDEX IF NOT EXISTS ix_art ON articles(status, campaign_id);
CREATE TABLE IF NOT EXISTS sync_queue (entity TEXT NOT NULL, ref TEXT NOT NULL, PRIMARY KEY(entity, ref));
CREATE TABLE IF NOT EXISTS media_sync (media_id INTEGER PRIMARY KEY, drive_id TEXT, file_url TEXT);
CREATE TABLE IF NOT EXISTS kotak (
  id INTEGER PRIMARY KEY AUTOINCREMENT, kode TEXT NOT NULL UNIQUE, nama_lokasi TEXT NOT NULL, alamat TEXT, pemilik TEXT, wa_pemilik TEXT,
  pj TEXT, status TEXT NOT NULL DEFAULT 'aktif', created_at TEXT NOT NULL DEFAULT (datetime('now')));
CREATE TABLE IF NOT EXISTS slips (
  no TEXT PRIMARY KEY, token TEXT NOT NULL UNIQUE, tanggal TEXT NOT NULL, donor_id INTEGER, nama TEXT NOT NULL, alamat TEXT, kab TEXT, provinsi TEXT,
  wa TEXT, pekerjaan TEXT, rincian TEXT NOT NULL, cara TEXT NOT NULL, cara_lain TEXT, total INTEGER NOT NULL, sumber TEXT NOT NULL, sumber_kode TEXT,
  petugas_id INTEGER, petugas TEXT, ttd_penyetor INTEGER, png_id INTEGER, wa_status TEXT, batal INTEGER NOT NULL DEFAULT 0, created_at TEXT NOT NULL DEFAULT (datetime('now')));
CREATE INDEX IF NOT EXISTS ix_slip_pet ON slips(petugas_id, created_at);
CREATE INDEX IF NOT EXISTS ix_slip_src ON slips(sumber, sumber_kode);
CREATE TABLE IF NOT EXISTS amplop (
  id INTEGER PRIMARY KEY AUTOINCREMENT, kode TEXT NOT NULL UNIQUE, periode TEXT NOT NULL, relawan_id INTEGER, status TEXT NOT NULL DEFAULT 'stok',
  nama TEXT, wa TEXT, alamat TEXT, kelurahan TEXT, kecamatan TEXT, lat REAL, lng REAL, akurasi INTEGER, donor_id INTEGER,
  dibagikan_at TEXT, kembali_at TEXT, nominal INTEGER NOT NULL DEFAULT 0, slip_no TEXT, created_at TEXT NOT NULL DEFAULT (datetime('now')));
CREATE INDEX IF NOT EXISTS ix_amp ON amplop(relawan_id, status);
CREATE TABLE IF NOT EXISTS login_fail (k TEXT PRIMARY KEY, n INTEGER NOT NULL DEFAULT 0, until INTEGER NOT NULL DEFAULT 0);
CREATE TABLE IF NOT EXISTS qurban_musim (
  id INTEGER PRIMARY KEY AUTOINCREMENT, tahun_hijriah TEXT NOT NULL, tanggal_idul_adha TEXT NOT NULL, batas_pelunasan TEXT NOT NULL,
  harga_kambing INTEGER NOT NULL DEFAULT 0, harga_sapi_bagian INTEGER NOT NULL DEFAULT 0, kuota INTEGER NOT NULL DEFAULT 0,
  min_setoran INTEGER NOT NULL DEFAULT 50000, komisi_persen REAL, status TEXT NOT NULL DEFAULT 'buka', catatan TEXT,
  created_at TEXT NOT NULL DEFAULT (datetime('now')));
CREATE TABLE IF NOT EXISTS qurban_peserta (
  id INTEGER PRIMARY KEY AUTOINCREMENT, musim_id INTEGER NOT NULL, kode TEXT UNIQUE, jenis TEXT NOT NULL, bagian INTEGER NOT NULL DEFAULT 1,
  target INTEGER NOT NULL DEFAULT 0, nama TEXT NOT NULL, wa TEXT NOT NULL, kota TEXT, atas_nama TEXT, fundraiser_id INTEGER,
  pengingat_tgl INTEGER NOT NULL DEFAULT 1, pengingat_aktif INTEGER NOT NULL DEFAULT 1, status TEXT NOT NULL DEFAULT 'aktif',
  dikembalikan INTEGER NOT NULL DEFAULT 0, catatan TEXT, created_at TEXT NOT NULL DEFAULT (datetime('now')));
CREATE TABLE IF NOT EXISTS qurban_pengingat (
  peserta_id INTEGER NOT NULL, jenis TEXT NOT NULL, periode TEXT NOT NULL, dikirim_at TEXT NOT NULL DEFAULT (datetime('now')),
  PRIMARY KEY (peserta_id, jenis, periode));
CREATE TABLE IF NOT EXISTS saldo_akun (
  id INTEGER PRIMARY KEY AUTOINCREMENT, token TEXT NOT NULL UNIQUE, wa TEXT NOT NULL UNIQUE, nama TEXT NOT NULL, sapaan TEXT,
  anonim INTEGER NOT NULL DEFAULT 0, donor_id INTEGER, fundraiser_id INTEGER, notif_wa INTEGER NOT NULL DEFAULT 1, setuju_at TEXT,
  tautan_at TEXT, tipis_at TEXT, created_at TEXT NOT NULL DEFAULT (datetime('now')));
CREATE TABLE IF NOT EXISTS saldo_topup (
  id TEXT PRIMARY KEY, akun_id INTEGER NOT NULL, nominal INTEGER NOT NULL, kode_unik INTEGER NOT NULL DEFAULT 0, total INTEGER NOT NULL CHECK(total>0),
  metode TEXT NOT NULL, status TEXT NOT NULL DEFAULT 'pending', bukti_id INTEGER, klaim_at TEXT, payment_url TEXT, catatan TEXT, oleh TEXT,
  created_at TEXT NOT NULL DEFAULT (datetime('now')), paid_at TEXT);
CREATE INDEX IF NOT EXISTS ix_stopup ON saldo_topup(akun_id, status);
CREATE UNIQUE INDEX IF NOT EXISTS ux_stopup_tunggu ON saldo_topup(akun_id) WHERE status='pending';
CREATE TABLE IF NOT EXISTS saldo_mutasi (
  id INTEGER PRIMARY KEY AUTOINCREMENT, akun_id INTEGER NOT NULL, jenis TEXT NOT NULL, jumlah INTEGER NOT NULL, kunci TEXT NOT NULL UNIQUE,
  donasi_id TEXT, keterangan TEXT, created_at TEXT NOT NULL DEFAULT (datetime('now')));
CREATE INDEX IF NOT EXISTS ix_smutasi ON saldo_mutasi(akun_id, jumlah);
CREATE INDEX IF NOT EXISTS ix_smutasi_don ON saldo_mutasi(donasi_id);
CREATE TABLE IF NOT EXISTS saldo_jadwal (
  id INTEGER PRIMARY KEY AUTOINCREMENT, akun_id INTEGER NOT NULL, campaign_id INTEGER NOT NULL, nominal INTEGER NOT NULL CHECK(nominal>0),
  pola TEXT NOT NULL, hari TEXT NOT NULL DEFAULT '', jam TEXT NOT NULL, status TEXT NOT NULL DEFAULT 'tunggu', mulai_tgl TEXT NOT NULL,
  kurang_at TEXT, created_at TEXT NOT NULL DEFAULT (datetime('now')));
CREATE INDEX IF NOT EXISTS ix_sjadwal ON saldo_jadwal(status, jam);
CREATE INDEX IF NOT EXISTS ix_sjadwal_akun ON saldo_jadwal(akun_id);
CREATE TABLE IF NOT EXISTS saldo_eksekusi (
  id INTEGER PRIMARY KEY AUTOINCREMENT, jadwal_id INTEGER NOT NULL, tanggal TEXT NOT NULL, akun_id INTEGER NOT NULL, campaign_id INTEGER NOT NULL,
  nominal INTEGER NOT NULL, donasi_id TEXT NOT NULL, status TEXT NOT NULL DEFAULT 'antre', sisa INTEGER, diberitahu INTEGER NOT NULL DEFAULT 0,
  created_at TEXT NOT NULL DEFAULT (datetime('now')), UNIQUE(jadwal_id, tanggal));
CREATE INDEX IF NOT EXISTS ix_seks ON saldo_eksekusi(diberitahu, status);
CREATE INDEX IF NOT EXISTS ix_seks_tgl ON saldo_eksekusi(tanggal);
CREATE INDEX IF NOT EXISTS ix_seks_antre ON saldo_eksekusi(status, akun_id);
CREATE TABLE IF NOT EXISTS donatur_kode (wa TEXT PRIMARY KEY, hash TEXT NOT NULL, dibuat TEXT NOT NULL, salah INTEGER NOT NULL DEFAULT 0);
CREATE TABLE IF NOT EXISTS donatur_batas (kunci TEXT PRIMARY KEY, jendela TEXT NOT NULL, n INTEGER NOT NULL DEFAULT 0);
CREATE TABLE IF NOT EXISTS kabar (
  id INTEGER PRIMARY KEY AUTOINCREMENT, jenis TEXT NOT NULL, ref INTEGER NOT NULL, campaign_id INTEGER NOT NULL, n INTEGER NOT NULL DEFAULT 0,
  oleh TEXT, created_at TEXT NOT NULL DEFAULT (datetime('now')), UNIQUE(jenis, ref));
CREATE INDEX IF NOT EXISTS ix_don_wa ON donations(wa);
`;

// Kolom tambahan untuk database yang sudah berjalan (dijalankan satu per satu; error "duplicate column" diabaikan)
export const MIGRATIONS = [
  // Harga emas bawaan lama diganti acuan WIZ Pusat, hanya bila admin belum pernah mengubahnya
  "UPDATE settings SET value='2172000' WHERE key='harga_emas' AND value='2300000' AND NOT EXISTS (SELECT 1 FROM settings WHERE key='harga_tgl')",
  "ALTER TABLE donations ADD COLUMN qurban_peserta_id INTEGER",
  "ALTER TABLE qurban_musim ADD COLUMN kelas_sapi TEXT", "ALTER TABLE qurban_peserta ADD COLUMN kelas TEXT",
  "ALTER TABLE qurban_musim ADD COLUMN komisi_rp INTEGER NOT NULL DEFAULT 50000", "ALTER TABLE qurban_peserta ADD COLUMN komisi_rp INTEGER NOT NULL DEFAULT 0",
  "ALTER TABLE campaigns ADD COLUMN komisi_persen REAL",
  "ALTER TABLE campaigns ADD COLUMN cerita_blok TEXT",
  "UPDATE qurban_peserta SET komisi_rp=(SELECT m.komisi_rp FROM qurban_musim m WHERE m.id=qurban_peserta.musim_id) WHERE komisi_rp=0",
  "UPDATE donations SET komisi_persen=NULL WHERE qurban_peserta_id IS NOT NULL",
  "ALTER TABLE admins ADD COLUMN wa TEXT", "ALTER TABLE admins ADD COLUMN ttd_id INTEGER", "ALTER TABLE admins ADD COLUMN wilayah TEXT",
  "ALTER TABLE admins ADD COLUMN aktif INTEGER NOT NULL DEFAULT 1",
  "ALTER TABLE media ADD COLUMN kind TEXT",
  "ALTER TABLE donors ADD COLUMN alamat_kantor TEXT", "ALTER TABLE donors ADD COLUMN kab TEXT", "ALTER TABLE donors ADD COLUMN provinsi TEXT",
  "ALTER TABLE donors ADD COLUMN lat REAL", "ALTER TABLE donors ADD COLUMN lng REAL",
  "ALTER TABLE pundi ADD COLUMN alamat_kantor TEXT", "ALTER TABLE pundi ADD COLUMN lat REAL", "ALTER TABLE pundi ADD COLUMN lng REAL",
  "ALTER TABLE pundi ADD COLUMN akurasi INTEGER", "ALTER TABLE pundi ADD COLUMN jadwal INTEGER", "ALTER TABLE pundi ADD COLUMN pj_id INTEGER",
  "ALTER TABLE pundi ADD COLUMN foto_id INTEGER", "ALTER TABLE pundi ADD COLUMN ttd_id INTEGER", "ALTER TABLE pundi ADD COLUMN surat_token TEXT",
  "ALTER TABLE pundi ADD COLUMN tgl_setuju TEXT", "ALTER TABLE pundi ADD COLUMN surat_png INTEGER", "ALTER TABLE pundi ADD COLUMN catatan TEXT", "ALTER TABLE pundi ADD COLUMN didaftar_oleh TEXT",
  "ALTER TABLE kotak ADD COLUMN kelurahan TEXT", "ALTER TABLE kotak ADD COLUMN kecamatan TEXT", "ALTER TABLE kotak ADD COLUMN patokan TEXT",
  "ALTER TABLE kotak ADD COLUMN jenis_tempat TEXT", "ALTER TABLE kotak ADD COLUMN lat REAL", "ALTER TABLE kotak ADD COLUMN lng REAL",
  "ALTER TABLE kotak ADD COLUMN akurasi INTEGER", "ALTER TABLE kotak ADD COLUMN jadwal INTEGER", "ALTER TABLE kotak ADD COLUMN pj_id INTEGER",
  "ALTER TABLE kotak ADD COLUMN foto_id INTEGER", "ALTER TABLE kotak ADD COLUMN catatan TEXT",
  "ALTER TABLE donations ADD COLUMN slip_no TEXT", "ALTER TABLE donations ADD COLUMN petugas_id INTEGER", "ALTER TABLE donations ADD COLUMN serah TEXT",
  "ALTER TABLE donations ADD COLUMN serah_at TEXT", "ALTER TABLE donations ADD COLUMN serah_oleh TEXT",
  "ALTER TABLE media_sync ADD COLUMN gfile TEXT", "ALTER TABLE media_sync ADD COLUMN ukuran INTEGER", "ALTER TABLE media_sync ADD COLUMN nama TEXT",
  "CREATE INDEX IF NOT EXISTS ix_msync_drive ON media_sync(drive_id)",
  "CREATE TABLE IF NOT EXISTS backups (id INTEGER PRIMARY KEY AUTOINCREMENT, drive_id TEXT NOT NULL, at TEXT NOT NULL, nama TEXT, gfile TEXT, url TEXT, size INTEGER)",
  "CREATE INDEX IF NOT EXISTS ix_don_slip ON donations(slip_no)",
  "CREATE INDEX IF NOT EXISTS ix_don_pundi ON donations(pundi_kode)",
  "CREATE INDEX IF NOT EXISTS ix_don_serah ON donations(serah, petugas_id)",
  "CREATE UNIQUE INDEX IF NOT EXISTS ux_admin_wa ON admins(wa)",
  "UPDATE admins SET role='zisko' WHERE role='petugas'",
  // Upah & komisi: persen disalin ke transaksi saat dicatat, jadi perubahan persen berikutnya tidak mengubah yang sudah ada
  "ALTER TABLE donations ADD COLUMN komisi_persen REAL",
  "ALTER TABLE slips ADD COLUMN upah_persen REAL",
  "ALTER TABLE fundraisers ADD COLUMN komisi_persen REAL",
  "ALTER TABLE admins ADD COLUMN upah_persen REAL",
  "CREATE TABLE IF NOT EXISTS penarikan (id INTEGER PRIMARY KEY AUTOINCREMENT, fundraiser_id INTEGER NOT NULL, nominal INTEGER NOT NULL, rekening TEXT NOT NULL, status TEXT NOT NULL DEFAULT 'diajukan', catatan TEXT, created_at TEXT NOT NULL DEFAULT (datetime('now')), diproses_at TEXT, diproses_oleh TEXT)",
  "CREATE INDEX IF NOT EXISTS ix_tarik_fr ON penarikan(fundraiser_id, status)",
  // Dasar upah petugas: dana zakat, infak, dan sedekah pada slip
  "ALTER TABLE slips ADD COLUMN upah_dasar INTEGER",
  "CREATE TABLE IF NOT EXISTS penarikan_petugas (id INTEGER PRIMARY KEY AUTOINCREMENT, admin_id INTEGER NOT NULL, nominal INTEGER NOT NULL, rekening TEXT NOT NULL, status TEXT NOT NULL DEFAULT 'diajukan', catatan TEXT, created_at TEXT NOT NULL DEFAULT (datetime('now')), diproses_at TEXT, diproses_oleh TEXT)",
  "CREATE INDEX IF NOT EXISTS ix_tarik_pet ON penarikan_petugas(admin_id, status)",
  "CREATE TABLE IF NOT EXISTS wa_jadwal (id INTEGER PRIMARY KEY AUTOINCREMENT, judul TEXT NOT NULL, jenis TEXT NOT NULL DEFAULT 'teks', isi TEXT NOT NULL, audiens TEXT NOT NULL DEFAULT 'semua', mode TEXT NOT NULL DEFAULT 'sekali', hari TEXT, pekan TEXT, tanggal TEXT, bulan TEXT, jam TEXT, tanggal_mulai TEXT, baris_idx INTEGER NOT NULL DEFAULT 0, aktif INTEGER NOT NULL DEFAULT 1, terakhir_tgl TEXT, dibuat_oleh TEXT, created_at TEXT NOT NULL DEFAULT (datetime('now')))",
  "CREATE TABLE IF NOT EXISTS wa_antrean (id INTEGER PRIMARY KEY AUTOINCREMENT, jadwal_id INTEGER, wa TEXT NOT NULL, nama TEXT, pesan TEXT NOT NULL, status TEXT NOT NULL DEFAULT 'menunggu', alasan TEXT, created_at TEXT NOT NULL DEFAULT (datetime('now')), dikirim_at TEXT)",
  "CREATE INDEX IF NOT EXISTS ix_wa_antrean ON wa_antrean(status, id)",
  "CREATE TABLE IF NOT EXISTS wa_materi (id INTEGER PRIMARY KEY AUTOINCREMENT, kategori TEXT NOT NULL, urutan INTEGER NOT NULL, isi TEXT NOT NULL, created_at TEXT NOT NULL DEFAULT (datetime('now')))",
  "CREATE INDEX IF NOT EXISTS ix_wa_materi ON wa_materi(kategori, urutan)",
  "CREATE TABLE IF NOT EXISTS wa_berhenti (wa TEXT PRIMARY KEY, nama TEXT, status TEXT NOT NULL DEFAULT 'menunggu', created_at TEXT NOT NULL DEFAULT (datetime('now')), dikonfirmasi_at TEXT, sumber TEXT)",
  "ALTER TABLE wa_jadwal ADD COLUMN target TEXT",
  "ALTER TABLE wa_jadwal ADD COLUMN sumber TEXT NOT NULL DEFAULT 'teks'",
  "ALTER TABLE wa_jadwal ADD COLUMN sheet_url TEXT",
  "ALTER TABLE wa_jadwal ADD COLUMN kategori TEXT",
  "ALTER TABLE wa_jadwal ADD COLUMN lampiran TEXT",
  "ALTER TABLE wa_jadwal ADD COLUMN catatan TEXT",
  "ALTER TABLE wa_antrean ADD COLUMN templat TEXT",
  "ALTER TABLE wa_antrean ADD COLUMN lampiran TEXT",
  "ALTER TABLE wa_antrean ADD COLUMN grup INTEGER NOT NULL DEFAULT 0",
  "CREATE TABLE IF NOT EXISTS wa_kontak (wa TEXT PRIMARY KEY, nama TEXT, label TEXT, sumber TEXT, created_at TEXT NOT NULL DEFAULT (datetime('now')))",
  "CREATE TABLE IF NOT EXISTS wa_grup (id TEXT PRIMARY KEY, nama TEXT, updated_at TEXT)",
  "CREATE TABLE IF NOT EXISTS wa_grup_anggota (grup_id TEXT NOT NULL, wa TEXT NOT NULL, nama TEXT, sumber TEXT, created_at TEXT NOT NULL DEFAULT (datetime('now')), PRIMARY KEY (grup_id, wa))",
  "ALTER TABLE wa_antrean ADD COLUMN label TEXT",
  "ALTER TABLE wa_antrean ADD COLUMN kabar_id INTEGER",
  "ALTER TABLE fundraisers ADD COLUMN kode_lama TEXT",
  "ALTER TABLE campaigns ADD COLUMN galeri TEXT",
  "ALTER TABLE articles ADD COLUMN galeri TEXT",
  "ALTER TABLE campaigns ADD COLUMN og_id INTEGER",
  "ALTER TABLE campaigns ADD COLUMN og_src INTEGER",
  "ALTER TABLE articles ADD COLUMN og_id INTEGER",
  "ALTER TABLE articles ADD COLUMN og_src INTEGER",
  "ALTER TABLE donations ADD COLUMN ingat_at TEXT",
  "ALTER TABLE donations ADD COLUMN klaim_at TEXT",
  "ALTER TABLE donations ADD COLUMN bukti_gagal TEXT",
  "UPDATE fundraisers SET kode_lama=kode, kode=printf('%04d', id) WHERE kode_lama IS NULL AND kode<>printf('%04d', id)",
];
// Program khusus amplop (draf: tidak tampil ke donatur online, tetapi bisa dipakai di slip)
export const AMPLOP_CAMPAIGN = `INSERT OR IGNORE INTO campaigns(slug,judul,ringkas,cerita,jenis_dana,kategori,ikon,target,unggulan,urutan,status) VALUES('amplop-ramadhan','Amplop Ramadhan','Sedekah Ramadhan lewat amplop yang dibagikan relawan','Amplop Ramadhan dibagikan relawan kepada warga dan dikumpulkan kembali menjelang akhir Ramadhan.','infak','Sedekah','moon',0,0,12,'draft')`;

// Campaign internal Tabungan Qurban: disembunyikan dari daftar program (status tutup), setoran lewat alur qurban
export const QURBAN_CAMPAIGN = `INSERT OR IGNORE INTO campaigns(slug,judul,ringkas,cerita,jenis_dana,kategori,ikon,target,unggulan,urutan,status) VALUES('tabungan-qurban','Tabungan Qurban','Tabungan qurban bulanan, lunas 20 hari sebelum Idul Adha','Setoran tabungan qurban peserta WIZ. Dana dicatat terpisah dari program lain dan disalurkan sesuai akad qurban.','qurban','Qurban','heart',0,0,90,'tutup')`;

// Peran pengguna dan hak aksesnya. Relawan afiliator memakai portal fundraiser (/#/mitra) dengan PIN.
export const ROLES = {
  admin: "Admin",
  ketua: "Ketua",
  sekretaris: "Sekretaris",
  bendahara: "Bendahara",
  zisko: "ZISKO (penghimpun ZIS)",
  amplop: "Relawan Amplop Ramadhan",
};
export const PERMS = {
  lihat: ["admin", "ketua", "sekretaris", "bendahara"],          // ringkasan, donasi, donatur, program (baca)
  catat: ["admin", "sekretaris", "bendahara"],                   // catat donasi offline
  keuangan: ["admin", "bendahara"],                              // ubah status donasi, kirim ulang kuitansi
  program: ["admin", "sekretaris"],
  dokumentasi: ["admin", "sekretaris"],
  crm: ["admin", "sekretaris", "bendahara"],                     // ubah donatur & relawan afiliator
  lapangan: ["admin", "ketua", "sekretaris", "bendahara", "zisko"], // lihat titik pundi/kotak & tugas jemput
  titik: ["admin", "sekretaris", "bendahara", "zisko"],          // daftarkan / ubah titik pundi & kotak
  slip: ["admin", "sekretaris", "bendahara", "zisko", "amplop"],   // input slip setoran
  setoran: ["admin", "bendahara"],                               // terima uang dari petugas
  amplop: ["admin", "ketua", "sekretaris", "bendahara", "amplop"],
  amplop_kelola: ["admin", "sekretaris", "bendahara"],
  peta: ["admin", "ketua", "sekretaris", "bendahara", "zisko", "amplop"],
  penyimpanan: ["admin", "ketua", "bendahara"],
  pengaturan: ["admin"],
};
export const PEKERJAAN = ["PNS", "Peg. Swasta", "Peg. BUMN", "TNI / POLRI", "Wiraswasta", "Profesional", "Lainnya"];

export const DEFAULT_SETTINGS = {
  cabang: "Poso",
  tagline: "Bersama berbagi bahagia untuk warga Poso",
  trust_items: [],
  wa_admin: "",
  wa_ambulans: "",
  wa_pundi: "",
  rekening: [
    { bank: "BSI", no: "", an: "Wahdah Inspirasi Zakat" },
    { bank: "Muamalat", no: "", an: "Wahdah Inspirasi Zakat" },
  ],
  qris_media_id: null,
  harga_emas: 2172000, // per gram, acuan kalkulator WIZ Pusat 26 Des 2026
  harga_perak: 25256, // per gram, acuan kalkulator WIZ Pusat 26 Des 2026
  harga_tgl: "2026-12-26", // tanggal harga emas/perak terakhir diubah admin
  nisab_gram: 85,
  nisab_hasil: 7640144, // nisab zakat penghasilan per bulan, SK Ketua BAZNAS No. 15/2026 (dari penghasilan bruto)
  harga_beras: 15000,
  beras_per_jiwa: 2.5,
  pundi_jadwal: "Pekan pertama setiap bulan",
  pundi_wilayah: "Kota Poso dan sekitarnya",
  fr_auto_aktif: true,
  fr_apresiasi: "",
  midtrans_server_key: "",
  midtrans_production: false,
  fonnte_token: "",
  notif_donatur: true,
  notif_admin: true,
  notif_fundraiser: true,
  notif_pundi: true,
  min_donasi: 10000,
  // Lapangan
  kantor_alamat: "Jln. Pulau Sabang, Kayamanya, Poso",
  call_center: "0821 8726 6600",
  kab_default: "Poso",
  provinsi_default: "Sulawesi Tengah",
  kode_cabang: "PSO",
  jemput_tanggal: 10,
  amplop_periode: "Ramadhan 1448 H",
  // Upah & komisi (persen dari nominal setoran/donasi)
  upah_afiliator_persen: 0,
  upah_zisko_persen: 0,
  tarik_min: 50000,
  // Pendaftaran Saldo Sedekah terjadwal (jadwal yang sudah berjalan tidak terpengaruh)
  saldo_aktif: true,
  // Ramadan 1448 H (perkiraan; admin memperbarui setelah penetapan pemerintah)
  ramadan_aktif: true,
  ramadan_mulai: "2027-02-08",
  ramadan_lebaran: "2027-03-10",
  fidyah_harian: 65000, // per orang per hari, acuan SK Ketua BAZNAS No. 14/2026
};

// Campaign awal agar aplikasi langsung berisi
export const SEED_CAMPAIGNS = [
  ["zakat-maal", "Zakat Maal & Penghasilan", "Bersihkan harta, tunaikan kewajiban", "zakat", "Zakat", "scale", 0, 1, 1,
   "Zakat Anda disalurkan kepada 8 golongan penerima (asnaf) sesuai syariat, untuk mustahik di wilayah cabang."],
  ["zakat-fitrah", "Zakat Fitrah", "Dibelikan beras dan disalurkan sebelum Idul Fitri", "zakat", "Zakat", "scale", 0, 0, 2,
   "Dana zakat fitrah dibelikan beras oleh amil dan disalurkan kepada mustahik sebelum shalat Idul Fitri."],
  ["infak-terbaik", "Infak Terbaik", "Disalurkan ke kebutuhan paling mendesak", "infak", "Infak", "heart", 0, 1, 3,
   "Infak tanpa memilih program. Amil menyalurkannya ke kebutuhan yang paling mendesak di wilayah cabang."],
  ["pundi-sedekah", "Pundi Sedekah", "Celengan kebaikan di rumah Anda", "infak", "Sedekah", "coins", 0, 0, 4,
   "Sedekah harian keluarga lewat pundi di rumah. Dijemput petugas setiap bulan atau disetor langsung dari aplikasi."],
  ["berkah-sehat", "Berkah Sehat & Ambulans Gratis", "Santunan pasien dhuafa dan ambulans gratis", "infak", "Kesehatan", "heartbeat", 50000000, 1, 5,
   "Membantu pasien dhuafa: santunan biaya selama perawatan, khitan gratis, pendampingan medis, dan operasional ambulans gratis."],
  ["berkah-juara", "Berkah Juara", "Pendidikan anak yatim dan dhuafa", "infak", "Pendidikan", "school", 30000000, 0, 6,
   "Dukungan biaya pendidikan dan sarana belajar bagi anak yatim dan dhuafa."],
  ["berkah-mandiri", "Berkah Mandiri", "Modal dan pendampingan UMKM", "infak", "Ekonomi", "store", 25000000, 0, 7,
   "Pemberdayaan ekonomi: modal usaha dan kelas pendampingan agar penerima manfaat mandiri."],
  ["berkah-hidayah", "Berkah Hidayah", "Dakwah pelosok dan pembinaan mualaf", "infak", "Dakwah", "moon", 20000000, 0, 8,
   "Mendukung dai di pelosok dan pembinaan saudara-saudara mualaf."],
  ["berkah-peduli", "Berkah Peduli", "Kemanusiaan dan tanggap bencana", "infak", "Kemanusiaan", "hands", 40000000, 0, 9,
   "Bantuan cepat bagi korban bencana dan warga yang tertimpa musibah."],
  ["sedekah-jumat", "Sedekah Jumat", "Amalan pekanan di hari terbaik", "infak", "Sedekah", "calendar", 0, 0, 10,
   "Sedekah rutin setiap hari Jumat untuk program sosial dan dakwah cabang."],
  ["fidyah", "Fidyah", "Ganti puasa bagi yang berhalangan", "fidyah", "Fidyah", "bowl", 0, 0, 11,
   "Fidyah disalurkan dalam bentuk makanan kepada fakir miskin sesuai jumlah hari yang ditinggalkan."],
];

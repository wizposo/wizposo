// Kalender Ramadan untuk sedekah terjadwal. Tanggal berasal dari Pengaturan sehingga admin cukup mengubahnya
// setelah penetapan pemerintah, dan semua jadwal donatur ikut menyesuaikan.
// Malam ke-n dimulai saat magrib hari sebelumnya: sahur tanggal 1 Ramadan = malam ke-1, dan pukul 21.00 pada
// malam sebelum tanggal 1 Ramadan juga malam ke-1.
export const RAMADAN_POLA = { ramadan: 1, ramadan10: 21 }; // pola → malam pertama
export const RAMADAN_JAM = ["04:00", "21:00"];
const MALAM = "18:00"; // jam mulai dihitung sebagai malam berikutnya
const BUKA_HARI = 75;  // pendaftaran dibuka paling awal 75 hari sebelum Ramadan
export const selisih = (a, b) => Math.round((Date.parse(a + "T00:00:00Z") - Date.parse(b + "T00:00:00Z")) / 864e5);
const sah = (s) => /^\d{4}-\d{2}-\d{2}$/.test(String(s || "")) && !Number.isNaN(Date.parse(s + "T00:00:00Z"));
export const periksaRamadan = (mulai, lebaran) => sah(mulai) && sah(lebaran) && [29, 30].includes(selisih(lebaran, mulai));

export function ramadan(cfg) {
  const { ramadan_mulai: mulai, ramadan_lebaran: lebaran } = cfg;
  if (!periksaRamadan(mulai, lebaran)) return null;
  const hari = selisih(lebaran, mulai);
  const malamKe = (tgl, jam) => selisih(tgl, mulai) + 1 + (jam >= MALAM ? 1 : 0);
  const jalan = (pola, tgl, jam) => { const n = malamKe(tgl, jam); return n >= RAMADAN_POLA[pola] && n <= hari; };
  // Berapa malam lagi yang akan tersalur sesudah `kini`
  const sisa = (pola, jam, kini) => { const n = Math.max(RAMADAN_POLA[pola], malamKe(jam > kini.jam ? kini.tgl : kini.besok, jam)); return Math.max(0, hari - n + 1); };
  return { mulai, lebaran, hari, malamKe, jalan, sisa, lewat: (tgl) => tgl >= lebaran, buka: (tgl) => !!cfg.ramadan_aktif && tgl < lebaran && selisih(mulai, tgl) <= BUKA_HARI };
}

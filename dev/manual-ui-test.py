# Uji tampilan "Catat dana masuk" di admin. Server MOCK=1 dan api-test sudah dijalankan.
from playwright.sync_api import sync_playwright
import os
H = "http://localhost:8788"; S = os.environ.get("SHOT", ""); gagal = []
def ok(c, m): print(("✓ " if c else "✗ ") + m); c or gagal.append(m)
with sync_playwright() as p:
    b = p.chromium.launch(); err = []
    for w, h in ((390, 844), (1280, 900)):
        cx = b.new_context(viewport={"width": w, "height": h}, device_scale_factor=1.5, service_workers="block"); a = cx.new_page(); a.on("pageerror", lambda e: err.append(str(e)))
        cx.request.post(H + "/api/admin/login", data={"email": "admin@wiz.id", "password": "rahasia123"}); cx.request.put(H + "/api/admin/settings", data={"fonnte_token": "tok", "notif_donatur": True})
        wa = f"0813{w:04d}{os.getpid() % 10000:04d}"
        shot = lambda n: S and a.screenshot(path=f"{S}/m{w}-{n}.png")
        a.goto(H + "/admin#saldo"); a.click("#sd_manual"); a.wait_for_selector("#ma_nom"); a.wait_for_timeout(300); shot("1")
        a.fill("#ma_wa", wa); a.fill("#ma_nama", "Siti Rahma"); a.fill("#ma_nom", "300000"); a.fill("#mj_nom", "10000"); a.wait_for_timeout(300)
        ok(a.input_value("#ma_nom") == "300.000" and "30 kali sedekah (30 hari)" in a.inner_text("#ma_kira"), f"{w}: perkiraan 30 hari")
        a.select_option("#mj_pola", "mingguan"); ok(a.is_visible("#mj_hari") and "30 pekan" in a.inner_text("#ma_kira"), f"{w}: hari tertentu, Jumat terpilih"); a.locator("#mj_hari").scroll_into_view_if_needed(); shot("2")
        a.select_option("#mj_pola", "harian"); ok(not a.is_visible("#mj_hari"), f"{w}: pilihan hari tersembunyi"); a.click("#ma_ok"); a.wait_for_timeout(500); ok("wakalah" in a.inner_text("#m_err"), f"{w}: akad wajib dicentang")
        a.check("#ma_setuju"); a.locator("#ma_kabar").scroll_into_view_if_needed(); shot("3"); ok(a.evaluate("document.documentElement.scrollWidth") <= w, f"{w}: tidak melebar"); a.click("#ma_ok"); a.wait_for_selector("text=Siti Rahma"); a.wait_for_timeout(500); ok("Rp300.000 masuk" in a.inner_text("#toast"), a.inner_text("#toast")); shot("4")
        a.click("[data-ak] >> nth=0"); a.wait_for_selector("#ak_dana"); a.wait_for_timeout(300); shot("5"); a.click("#ak_dana"); a.wait_for_selector("#ma_info b"); ok("sudah punya saldo Rp300.000" in a.inner_text("#ma_info") and a.is_disabled("#ma_nama") and not a.is_checked("#ma_jad"), f"{w}: donatur lama dikenali")
        a.fill("#ma_nom", "300000"); a.press("#ma_nom", "Tab"); a.wait_for_selector("#ma_tetap"); a.locator("#ma_tetap").scroll_into_view_if_needed(); shot("6"); a.click("#ma_ok"); a.wait_for_timeout(500); ok("mungkin uang ini sudah tercatat" in a.inner_text("#toast"), f"{w}: peringatan dobel"); a.check("#ma_tetap"); a.click("#ma_ok"); a.wait_for_timeout(900); ok("Rp300.000 masuk" in a.inner_text("#toast"), f"{w}: tetap catat")
        a.click("[data-ak] >> nth=0"); a.click("#ak_jad"); a.wait_for_selector("#mj_ok"); a.fill("#mj_nom", "5000"); a.click("#mj_ok"); a.wait_for_selector("[data-jh] >> nth=1"); ok(True, f"{w}: tambah jadwal"); a.click("[data-jh] >> nth=1"); a.click("#jh_ya"); a.wait_for_timeout(700); ok(a.locator("[data-jh]").count() == 1, f"{w}: hapus jadwal")
    ok(not err, "tanpa galat JavaScript " + "; ".join(err)); b.close()
raise SystemExit(bool(gagal))

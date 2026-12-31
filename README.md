# Video puisi BM, gaya ilustrasi filem

| Folder | Isi |
|---|---|
| `video-puisi/` | "Segalanya milikmu, tapi kau milikku" |
| `video-bab/` | "Jangan tutup buku terlalu awal" |
| `video-loghat/` | Komedi "Apa jadi kalau semua orang Malaysia cakap Sarawak?" (dialog, mulut bergerak) |
| `video-bonggol/` | Komedi 3D "Bezzaziq kalah dengan bonggol" (kereta 3D + watak kartun 2D) |
| `video-pibg/` | Info 3D "PIBG paksa bayar? Ibu ayah ada hak" (sari kata menyala ikut perkataan) |
| `enjin/` | Kod bersama: lukis, gerakan, muzik, suara |
| `enjin3d/` | Kod video 3D: `python3 enjin3d/bina3d.py video-bonggol` (`--audio` untuk tukar bunyi sahaja) |

1. **Watermark dan teks:** ubah `config.json` dalam folder video.
2. **Suara:** letak fail ElevenLabs sebagai `suara/penuh.mp3`, atau satu fail sebaris `suara/01.mp3`, `02.mp3` dan seterusnya. Tempoh babak ikut suara secara automatik.
3. **Bina:** `python3 enjin/bina.py video-bab`. Hasil masuk ke `video-bab/output/`.
4. **Kelantangan muzik:** ubah `muzik.paras` (dB, contohnya `-8` lebih perlahan), kemudian `python3 enjin/bina.py video-loghat --audio`. Gambar tak perlu dirender semula.

Perlu: Python (numpy, opencv-python-headless), Node, Playwright + Chromium, ffmpeg.

Mahu guna gambar sendiri? Letak `gambar/01.png` dan seterusnya (menegak 9:16). Hanya babak yang ada fail akan diganti.

Semua ilustrasi dan muzik dihasilkan oleh kod dalam projek ini. Tiada gambar, suara atau muzik diambil daripada video rujukan. Fon Shantell Sans dan Great Vibes berlesen SIL OFL 1.1.

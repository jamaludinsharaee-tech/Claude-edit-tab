# Video puisi: gaya ilustrasi oren–teal

1. **Watermark:** tukar `"watermark"` dalam `config.json`.
2. **Suara:** letak fail ElevenLabs sebagai `suara/penuh.mp3`, atau satu fail sebaris `suara/01.mp3` hingga `suara/10.mp3`. Tempoh babak ikut suara secara automatik.
3. **Bina:** `python3 src/build.py`. Hasil masuk ke `output/`.

Perlu: Python (numpy, opencv-python-headless), Node, Playwright + Chromium, ffmpeg.

Mahu guna gambar sendiri? Letak `gambar/01.png` hingga `10.png` (menegak 9:16). Hanya babak yang ada fail akan diganti.

Semua ilustrasi dan muzik dihasilkan oleh kod dalam projek ini. Tiada gambar, suara atau muzik diambil daripada video rujukan. Fon Shantell Sans dan Great Vibes berlesen SIL OFL 1.1.

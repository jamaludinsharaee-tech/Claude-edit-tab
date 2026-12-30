# Skrip suara ElevenLabs: "Apa jadi kalau semua orang Malaysia cakap Sarawak?"

Model: **Eleven v3**. Tag dalam kurungan siku ialah arahan emosi, bukan untuk disebut. 15 baris, 6 suara.

## Suara yang perlu dipilih

| Watak | Suara |
|---|---|
| Narator | Bertenaga, macam pengacara TikTok |
| Ibu | Wanita 35–45, tegas tapi lucu |
| Budak | Kanak-kanak lelaki, atau suara muda yang nipis |
| Cikgu | Lelaki 30–40, garang |
| Pelancong | Lelaki muda, ramah |
| Peniaga | Lelaki 45+, santai (boleh guna juga untuk Pembaca berita) |

## Cara 1 (disyorkan): satu fail bagi setiap baris

Jana satu baris pada satu masa, kemudian namakan fail ikut nombor.

| Fail | Watak | Salin teks ini |
|---|---|---|
| `01.mp3` | Narator | `[excited] Apa jadi kalau semua orang Malaysia cakap Sarawak?` |
| `02.mp3` | Narator | `[dramatic] Tiga... [pause] dua... [pause] satu...` |
| `03.mp3` | Narator | `[shouting] Satu Malaysia cakap Sarawak!` |
| `04.mp3` | Ibu | `[angry] Bangun, udah siang tok! Sik maok pergi sekolah ka kitak?` |
| `05.mp3` | Budak | `[sleepy] Auk, mak... limak minit jak gik.` |
| `06.mp3` | Cikgu | `[stern] Sapa sik polah kerja rumah?` |
| `07.mp3` | Budak | `[nervous] Kamek udah polah, cikgu. [sheepishly] Tapi dalam mimpi jak lah.` |
| `08.mp3` | Pelancong | `[cheerful] Bang, air kosong sigek.` |
| `09.mp3` | Peniaga | `[confused] Kosong? Gelas jak, sikda air?` |
| `10.mp3` | Pelancong | `[exasperated] Air kosong, tapi ada air!` |
| `11.mp3` | Pembaca berita | `[professional] Selamat malam. Ari tok jalan sesak gilak. Mun sik penting, boh keluar rumah.` |
| `12.mp3` | Budak | `[whining] Mak, kamek lapar.` |
| `13.mp3` | Ibu | `[frustrated] Nang la kitak tok! Tadik mak suruh makan, sik maok!` |
| `14.mp3` | Narator | `[warmly] Loghat lain-lain, hati tetap satu.` |
| `15.mp3` | Narator | `[excited] Lepas tok, loghat sini gik? Tulis jak rah komen!` |

## Cara 2: satu fail sahaja

Guna Text to Dialogue (v3), tetapkan suara bagi setiap baris, simpan sebagai `penuh.mp3`. `[long pause]` memisahkan baris, jadi jangan dibuang. Kalau potongan tersasar, guna Cara 1.

```text
Narator: [excited] Apa jadi kalau semua orang Malaysia cakap Sarawak? [long pause]
Narator: [dramatic] Tiga... dua... satu... [long pause]
Narator: [shouting] Satu Malaysia cakap Sarawak! [long pause]
Ibu: [angry] Bangun, udah siang tok! Sik maok pergi sekolah ka kitak? [long pause]
Budak: [sleepy] Auk, mak... limak minit jak gik. [long pause]
Cikgu: [stern] Sapa sik polah kerja rumah? [long pause]
Budak: [nervous] Kamek udah polah, cikgu. Tapi dalam mimpi jak lah. [long pause]
Pelancong: [cheerful] Bang, air kosong sigek. [long pause]
Peniaga: [confused] Kosong? Gelas jak, sikda air? [long pause]
Pelancong: [exasperated] Air kosong, tapi ada air! [long pause]
Pembaca berita: [professional] Selamat malam. Ari tok jalan sesak gilak. Mun sik penting, boh keluar rumah. [long pause]
Budak: [whining] Mak, kamek lapar. [long pause]
Ibu: [frustrated] Nang la kitak tok! Tadik mak suruh makan, sik maok! [long pause]
Narator: [warmly] Loghat lain-lain, hati tetap satu. [long pause]
Narator: [excited] Lepas tok, loghat sini gik? Tulis jak rah komen!
```

Nama watak hanya panduan. Jangan masukkan nama itu dalam kotak teks.

## Tetapan

- Stability: **Natural**. Kalau kurang ekspresi, cuba **Creative**.
- Bahasa: **Malay**.
- Jana 2–3 kali setiap baris dan pilih yang paling lucu.

## Kalau sebutan lari

"k" di hujung kata Sarawak berbunyi pendek (hentian glotis). Cuba ejaan ini dalam ElevenLabs sahaja, teks video tak berubah:

| Asal | Cuba |
|---|---|
| kamek | kamek' |
| kitak | kitak' |
| sik | sik' |
| maok | mao' |

## Maksud

sik = tidak · kamek = saya · kitak = awak · polah = buat · udah = sudah · tok = ini · gik = lagi · limak = lima · sigek = satu · rah = di · jak = saja · sikda = tiada · gilak = sangat · mun = kalau · boh = jangan · nang = memang · sini = mana

Dialog ini dah dibetulkan ikut loghat Sarawak sebenar.

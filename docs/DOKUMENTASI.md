# Dokumentasi Cyber Quest

Main di sini: <https://faiqnbhan-alt.github.io/cyber-quest/>
Kod: <https://github.com/faiqnbhan-alt/cyber-quest>

## 1. Apakah Cyber Quest?

Cyber Quest ialah permainan web untuk mengulang kaji *System and Network Defense* (Cybersecurity Minggu 4, Modul 11 dan 12). Pemain memilih seekor rakan, membina pertahanan rangkaian, kemudian melihat serangan berlaku pada pertahanan itu. Jika pertahanan salah, serangan berjaya dan permainan menerangkan sebabnya.

- 10 tahap, 10 Defense Lab (21 pusingan), 122 soalan dan 124 istilah
- Bahasa Inggeris dan Bahasa Melayu (istilah teknikal dan teks soalan kekal dalam bahasa Inggeris)
- Boleh dimainkan pada laptop dan telefon, tanpa akaun dan tanpa pemasangan

## 2. Mengapa konsep ini sukar?

Topik ini ada banyak istilah yang hampir sama, dan pelajar mudah menghafal tanpa memahami kesannya. Contohnya:

- Banyak lapisan tidak semestinya selamat. Jika semua lapisan sama, satu exploit boleh melepasi semuanya.
- Web server perlu dicapai dari Internet, tetapi rangkaian dalaman tidak patut terdedah.
- Laluan sandaran yang dibuka terlalu awal menyebabkan loop.
- UPS memberi masa untuk shut down. UPS bukan pengganti bekalan kuasa.

Kesan seperti ini sukar dilihat pada slaid. Dalam Defense Lab, pemain membuat keputusan dan terus melihat akibatnya.

## 3. Bagaimana setiap lab mengajar konsep

| Tahap | Apa yang pemain buat | Konsep | Slaid |
|---|---|---|---|
| Assets & Threats | Susun lima peringkat hayat laptop, kemudian sediakan laptop lama untuk disposal | Asset lifecycle, padam semua data | 9 |
| Defense-in-Depth | Susun edge router, firewall dan internal router. Tukar kunci setiap lapisan. Lindungi telefon BYOD | Lapisan, diversity, security artichoke, limiting | 12, 15, 16, 28 |
| Operations & Policies | Cari baris log yang melanggar baseline, kemudian kukuhkan OS | Baseline, log, OS hardening | 19, 20, 24 |
| Physical Security | Pilih pagar, top guard dan bollard. Laras pengimbas cap jari | Perimeter, ralat Type I dan Type II, CER | 36, 37, 40, 41, 136 |
| Application Security | Pilih validation rule untuk setiap medan. Bandingkan checksum | Size, Format, Range, integriti data | 49, 50, 52 |
| Services & Protocols | Tukar protokol plaintext kepada yang selamat. Tutup port yang tidak perlu | SSH, HTTPS, FTPS, port terbuka | 58, 64, 69, 70 |
| Segmentation | Letak web, mail dan HR server. Halang worm di dalam rangkaian | DMZ, VLAN, east-west, Zero Trust | 72 hingga 76 |
| Wireless & Mobile | Cari rogue access point. Ubah tetapan Wi-Fi | Rogue AP, WPA2/WPA3, WPS, mutual authentication | 78, 79, 83, 84 |
| Resilience | Bina laluan kedua dengan STP, kemudian link utama dipotong. Hadapi gangguan kuasa | Single point of failure, STP, UPS | 96, 98, 103, 104, 115, 116 |
| Embedded & IoT | Tentukan apa yang didedahkan. Guna DNS sinkhole | Honeypot, honeyfile, sinkhole | 134 |

Senarai penuh bagi setiap soalan, serta bahagian yang dipermudahkan, ada dalam [CONCEPT_AUDIT.md](CONCEPT_AUDIT.md).

## 4. Cara pembelajaran disokong

1. **Cuba, lihat, baiki.** Setiap serangan berakhir dengan satu ayat penerangan dan nombor slaid. Pemain boleh mengubah pertahanan dan mencuba lagi.
2. **Soalan situasi.** Setiap tahap ada sekurang-kurangnya empat soalan situasi tempat kerja.
3. **Monster balas dendam.** Soalan yang salah akan kembali, lebih kerap pada awalnya.
4. **Boss Battle.** Pemain mempertahankan rangkaian dahulu, kemudian menjawab soalan.
5. **Penerangan dua bahasa.** Pemain boleh menukar bahasa pada bila-bila masa.

## 5. Teknologi

HTML, CSS dan JavaScript biasa. Tiada backend dan tiada proses build. Semua kandungan berada dalam `data.json`. Satu enjin lab menjalankan semua lab dengan tiga jenis papan: zon, suis dan laluan. Kemajuan disimpan dalam pelayar pemain sahaja.

## 6. Alat AI yang digunakan

| Alat | Kegunaan |
|---|---|
| Claude Code | Menulis kod, data, ujian dan draf dokumentasi ini. Dua semakan bebas turut dijalankan oleh ejen AI yang berasingan (lihat [EVIDENCE.md](EVIDENCE.md)) |
| Scopus AI | Penyelidikan. **[ISI: soalan yang dicari dan sumber yang digunakan]** |
| NotebookLM | Penyelidikan dan semakan slaid. **[ISI: cara ia digunakan]** |

Semakan AI bukan pengganti semakan pensyarah. **[ISI: nama pensyarah dan tarikh semakan, jika ada]**

## 7. Ujian

- `npm test`: memeriksa setiap soalan, terjemahan, nombor slaid, simpanan lama, dan setiap gabungan yang mungkin dalam semua lab.
- `npm run shots`: memainkan permainan dalam pelayar sebenar pada saiz laptop (1280×720) dan telefon (390×844), dalam dua bahasa, dan memeriksa ralat serta teks yang terpotong.
- Dua semakan bebas, dengan pembetulannya, direkod dalam [EVIDENCE.md](EVIDENCE.md).

## 8. Keputusan sebelum dan selepas bermain

Permainan ini menyediakan lima soalan sebelum bermain dan lima soalan setara selepas bermain. Pemain boleh menyalin satu baris tanpa nama, contohnya `CQ1|pre=2|post=5|levels=10`.

**Keputusan sebenar belum dikumpulkan.** Isi jadual ini selepas rakan sekelas bermain. Simpan baris mereka dalam satu fail teks, kemudian jalankan `node tools/summarise.mjs results.txt`.

| Perkara | Nilai |
|---|---|
| Bilangan pemain | [ISI] |
| Purata sebelum (daripada 5) | [ISI] |
| Purata selepas (daripada 5) | [ISI] |
| Purata peningkatan | [ISI] |
| Tarikh kutipan | [ISI] |

Had ujian ini: hanya lima soalan, tiada kumpulan kawalan, dan bilangan pemain mungkin kecil. Jadi, keputusannya menunjukkan perubahan markah pemain sahaja, bukan bukti muktamad.

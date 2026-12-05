# DESIGN-v2.md: BANK OR TIP — the gamble, not the scale

Status: DESIGN SPEC v2 untuk Builder + QA. Iterasi scope ketat dari entry v1
(WORDSCALE, submission `01a24644-c937-7238-b471-290eeaeb7bb8`, 5 Des 19:54 WIB).
BUKAN game baru. Hard stop v2 keseluruhan: 6 Des 00:00 WIB.
Ditulis 5 Des 2026 ~20:20 WIB oleh Designer.

Baca pendamping: `../word-game-concept.md` (spec v1),
`../word-game-lessons.md` (pelajaran v1), `DESIGN.md` (desain v1, JANGAN ditimpa),
`../word-game-submission.json` (record v1 — ada claim code, JANGAN dicetak).

## 0. Masalah yang diperbaiki v2 (satu paragraf)

Nama v1 salah sasaran. Designer v1 hanya memeriksa kejenuhan chain/fall dan
mengklaim objek timbangan "tidak ada di template mana pun" — klaim itu salah.
Cek live 5 Des 20:12 WIB terhadap daftar submission lengkap (11.583 judul,
diambil via `GET /api/competitions/:slug/submissions`, semua halaman):
"scale" 41 judul, "balance" 35, "weight" 49, "weigh" 77, dan substring
"wordscale" muncul di **19 judul** — bukan cuma 4 yang sudah dikenal
(musengmuseng, anastasia-rosalin, guoquan, pemula; semuanya 2–3 Des 2026).
Pendahulu timbangan kuningan: COUNTERWEIGHT, FULCRUM, MAKEWEIGHT, ZAFARAN SCALE.
V2 TIDAK bisa meng-unramai-kan tema dan TIDAK mengganti objek (lihat §5 risiko).
Yang v2 lakukan: (1) ganti judul menjadi nama JUDINYA, bukan timbangannya;
(2) re-stage cover + shot keputusan supaya cerita yang terbaca pertama kali
adalah BANK vs KEEP LOADING — judi 500 poin sebelum timbangan terbalik —
bukan "sebuah game menimbang kata".

## 1. Nama baru

### Pilihan: BANK OR TIP

Judul entry lengkap:
**BANK OR TIP — bank 500 before the scale tips — words have weight**

Kenapa ini:
- Menamai keputusannya, bukan objeknya. "BANK OR TIP" adalah biner yang
  dimainkan tiap giliran: bank sekarang (aman) atau muat lagi (risiko TIP).
  Juri yang membaca judul sudah tahu taruhannya sebelum melihat screenshot.
- Kata kuncinya hampir tidak diklaim siapa pun (bukti live di bawah).
- Pendek (11 karakter + spasi): terbaca penuh pada thumbnail 320×120
  sebagai judul 64px, tidak terpotong.

Bukti cek live (5 Des 20:12 WIB, 11.583 judul, hitung case-insensitive,
`\b` = word boundary):
| Cek | Hasil |
|---|---|
| Substring persis "BANK OR TIP" | **0** |
| "OR TIP" di judul mana pun | **0** |
| Judul yang diawali "BANK" | **0** |
| Judul yang diawali "TIP" | **1** — "TIP THE LEXICON — balance the word, tip the scale" (tetangga terdekat, lihat bawah) |
| `\btip\b` di seluruh field | **2** — "TIP THE LEXICON…" dan "Tilt and Spell: Tip the Lexicon" |
| `\bbank\b` di seluruh field | **33** — semuanya kata kerja generik ("bank the word/seconds/letters", "word bank", "bank bonus seconds"); TIDAK ADA satu pun yang memakai BANK sebagai nama permainan judi bank-vs-tip |
| "BANK OR" | **2** — keduanya "bank or stack x3" (WEIGH THE HEART, ZAFARAN SCALE); bukan "bank or tip" |
| Pembanding kejenuhan lama | "scale" 41, "balance" 35, "weight" 49, "weigh" 77, substring "wordscale" 19 |

Tetangga terdekat yang jujur dicatat: "TIP THE LEXICON — balance the word,
tip the scale" JUGA game timbangan yang memakai kata TIP. Bedanya: judul kami
adalah biner keputusannya (BANK **OR** TIP — dua kata kerja berlawanan),
sementara mereka memakai TIP sebagai kata kerja tunggal di judul
deskriptif. Ditambah subtitle kami ("bank 500 before the scale tips") dan
staging cover yang memamerkan angka bank, pasangan judge yang membandingkan
keduanya tetap melihat dua cerita berbeda: mereka "seimbangkan kata, lalu
timbangan terbalik"; kita "bank atau terbalik". Risiko tabrakan judul: rendah.
"WORDSPIRE — bank it before it topples" adalah tetangga kedua (bank + risiko
roboh), tapi mekaniknya menara kata, bukan timbangan, dan judulnya berbeda
total.

### Cadangan 1: BANK 500

Judul lengkap: **BANK 500 — bank 500 before the scale tips**
Bukti live: substring "BANK 500" **0**; "500" muncul di 7 judul tapi tidak
satupun game bank-500 (ANAGRAM VAULT "crack 500 scrambled words",
LETTERFALL "First to 500", Chainwords "500-word deck", "reach 500" milik
game chain/reactor). Kekuatan: paling pendek, target menang menjadi nama.
Kelemahan vs pilihan: tidak menyebut risikonya (TIP) — judulnya target saja,
bukan judi. Dipakai kalau "BANK OR TIP" ditolak karena tetangga TIP THE
LEXICON dianggap terlalu dekat.

### Cadangan 2: FIVE HUNDRED OR BUST

Judul lengkap: **FIVE HUNDRED OR BUST — bank 500 before the scale tips**
Bukti live: "FIVE HUNDRED" **0**; "GAMBLE" **0**; "OR BUST" ada di 3 judul
(Letterjack "spell 21 or bust", Blend or Bust, LEXI-21 "Word Blackjack…
or bust") — ketiganya bernuansa blackjack/21, mekanik berbeda, dan tidak ada
yang memakai angka 500 maupun kata "five hundred". Kekuatan: "or bust"
adalah idiom judi yang langsung terbaca; "five hundred" dieja (bukan "500")
sehingga tidak bertabrakan dengan 7 judul "500" numerik. Kelemahan vs
pilihan: paling panjang (21 karakter) — pada 64px akan memenuhi hampir
seluruh lebar tengah dan mengecilkan judul; "BUST" juga meminjam bahasa
blackjack, bukan bahasa game ini (kita tidak punya "bust", kita punya TIP).
Dipakai hanya kalau kedua nama di atas gugur.

### Yang TIDAK dipakai

- Kata "WORDSCALE" dalam bentuk apa pun — 19 judul mengandungnya.
- "SCALE / BALANCE / WEIGHT / WEIGH" di judul — 41/35/49/77 judul.
- "BANK BEFORE IT TIPS" — 0 tabrakan, tapi 19 karakter dan terdengar seperti
  kalimat, bukan nama.
- "TIP OR BUST" — 0 tabrakan, tapi "BUST" bukan kosakata game ini.

### Catatan handoff untuk Ops

Judul entry berubah → resubmit v2 adalah entry BARU yang menggantikan v1
sebagai latest (aturan Force_Last: submission terbaru menggantikan yang
dinilai). Repo GitHub boleh tetap `Ren24d/wordscale` (slug repo tidak tampil
di judul entry), tapi README + `main.ts` + title screen harus memakai nama
baru. Jangan submit v2 dengan judul lama di mana pun.

## 2. Re-stage shot 01 (cover / title) — CERITA JUDI

Dasar: `screenshots/01-wordscale-title.png` v1. Grid 1280×480 dipertahankan.
Palet 5 warna dipertahankan. Yang berubah hanya: judul, satu strip baru,
panel kanan, dan warna teks subtitle (perbaikan kontras — lihat §4).
Timbangan, FLY vs ZEST, panel HOW TO PLAY kiri, tombol, footer: BEKU
(kecuali yang disebut di bawah).

### 2a. Copy persis shot 01

| Elemen | Copy v2 (persis) | Ukuran / warna / kontras |
|---|---|---|
| Judul | `BANK OR TIP` | system-ui 900, 64px, letter-spacing 4px, Ink `#1F2430` di Parchment `#F4EAD8` — **13,01:1** |
| Subtitle | `WORDS HAVE WEIGHT` | system-ui 800, 24px, **BrassDark `#8A5E10`** di Parchment — **4,77:1**. PERUBAHAN WARNA: v1 memakai Brass `#C98A1B` (2,47:1 di Parchment — GAGAL 3:1 untuk teks besar). Jangan pakai Brass untuk teks apa pun. |
| Strip judi (BARU, di bawah subtitle, tengah) | `BANK 21 NOW - OR KEEP LOADING FOR ×2` | Fill Vermilion `#C0392B`, teks putih `#FFFFFF` bold 20px — **5,44:1**. Strip 34px tinggi, lebar menyesuaikan teks + padding 28px kiri-kanan, sudut 6px. Tanda hubung pendek ("-"), BUKAN em dash (aturan anti-slop R-02). |
| Panel kiri | `HOW TO PLAY` + isi v1, TIDAK BERUBAH (langkah 1–4 + WIN + Keys) | Ink 16px di Parchment — 13,01:1 |
| Panel kanan — header | `THE GAMBLE` (menggantikan "ONE WORD CAN PAY") | Ink 900, 20px |
| Panel kanan — isi | `FLY (7) sits on the left.`<br>`BANK 21 NOW, OR KEEP` `LOADING FOR ×2.`<br>`ZEST 9 × 4 × 2 × 1.5`<br>`= 108`<br>`Pans 7 vs 9: BALANCED` `+50%. LOAD 129 TO BANK.`<br>`Seed 33997: a real deal.`<br>`TIP at diff over 12 loses` `the whole load. 3 tips` `end the run.`<br>`WIN: BANK 500 IN 12 ROUNDS.` | Ink 16px, 13,01:1. Angka `= 108` Teal `#0F766E` 40px bold di Parchment — **4,59:1** (Teal hanya di atas Parchment, tidak pernah di atas panel krem yang lebih gelap). Baris `WIN: …` bold. |
| Timbangan tengah | FLY di piring kiri (LEFT 7), ZEST di piring kanan (RIGHT 9), jarum 0, datar — SAMA seperti v1 | — |
| Tombol | `WEIGH IN (Enter)` — TIDAK BERUBAH | Teks Ink di Brass `#C98A1B` — **5,27:1** |
| Footer | `480 WORDS · 12 ROUNDS · 3 CHAINS · 500 TO WIN` — TIDAK BERUBAH | Ink 16px — 13,01:1 |

Angka yang dipertahankan dari v1 (sudah terbukti, JANGAN diganti):
ZEST +108, rumus `9 × 4 × 2 × 1.5`, FLY 21, LOAD 129 TO BANK, seed 33997,
pans 7 vs 9, BALANCED +50%. 108 adalah maksimum sejati (scan 100.000 seed,
pasangan 120 tidak pernah bisa di-deal) — lihat DESIGN.md deviasi 13.

### 2b. Layout shot 01 (rect, px, canvas 1280×480)

- Panel kiri: x 16–218, y 52–428 (sama seperti v1).
- Judul `BANK OR TIP`: tengah x 230–1050, baseline y ~128. Lebar terukur
  ≈ 470px pada 64px/900/spasi-4 — muat dengan sisa > 300px.
- Subtitle: tengah, y ~162.
- Strip judi: tengah, y 178–212 (34px). Lebar teks ≈ 560px + padding.
- Timbangan: geser ke bawah 26px dari v1 (beam y ~238, piring y ~300)
  supaya strip tidak menabrak beam. Dasar timbangan + tombol + footer
  TIDAK BERGESER (tombol y ~415, footer y ~455) — Builder memampatkan
  jarak beam-ke-piring, bukan menggeser seluruh kolom.
- Panel kanan: x 1062–1264, y 52–428 (sama seperti v1). Isi panel
  bertambah 3 baris (TIP + WIN) — kurangi jarak antar-baris dari v1
  secukupnya; QA cek tidak ada teks yang terpotong panel.
- Jika strip judi ternyata menabrak beam pada implementasi: Builder BOLEH
  menghapus strip (fallback), karena panel kanan sudah membawa cerita judi
  lengkap. Yang TIDAK BOLEH dihapus: judul baru + header panel "THE GAMBLE"
  + baris TIP/WIN di panel kanan.

### 2c. Yang harus terbaca di thumbnail 320×120 (25%)

Judul `BANK OR TIP` (64px → 16px efektif), strip judi (20px → 5px, terbaca
sebagai pita merah dengan teks putih — warna + bentuknya yang membawa sinyal,
bukan tiap hurufnya), `= 108` (40px → 10px). Panel kiri/kanan pada 25%
adalah tekstur — itu diterima, sama seperti v1. Uji QA: screenshot cover
diperkecil ke 320×120, judul + pita merah + 108 harus dikenali tanpa zoom.

## 3. Re-stage shot 03 (keputusan) — ANGKA JUDINYA TERLIHAT

Dasar: `screenshots/03-wordscale-decision.png` v1. Staging BEKU: seed 612,
ZEST sudah di kiri (bobot 9, +36, L9 R0), kata tersusun SEA (bobot 4),
gauge diff 9 DANGER, 3 chains, ROUND 1/12, UNBANKED 36. Yang berubah hanya
tiga elemen copy (banner, tombol BANK, caption) — semuanya untuk
menampilkan ARITMETIKA keputusan, bukan menambah elemen baru.

### 3a. Copy persis shot 03 (yang berubah)

| Elemen | Copy v2 (persis) | Alasan / kontras |
|---|---|---|
| Banner merah | `TIP WARNING · BANK 36 NOW, OR RISK IT FOR ×2` (menggantikan "TIP WARNING · BANK NOW OR RISK IT") | Menaruh jumlah bank yang dipertaruhkan (36) + hadiahnya (×2) di dalam banner yang sama dengan peringatannya. Putih bold 20px di Vermilion — **5,44:1**. Lebar teks ≈ 540px, banner v1 ≈ 640px — muat. |
| Tombol BANK | `BANK 36 (Space)` (menggantikan "BANK (Space)") | Tombol bank sekarang menyebut jumlahnya — keputusan "bank 36 yang pasti" vs "risko untuk 60". Teks Ink di Brass — **5,27:1**. |
| Caption di bawah END ROUND | Baris 1: `SEA RIGHT: diff 5, safe — load 60.`<br>Baris 2: `SEA LEFT: diff 13 — TIP, lose 36.` (menggantikan "Bank now, or keep loading for x2.") | Dua jawaban benar yang berbeda, sebagai aritmetika. Ink 16px bold di Parchment — **13,01:1**. |

### 3b. Verifikasi aritmetika caption (QA wajib hitung ulang)

- SEA: S(2) + E(1) + A(1) = bobot 4, panjang 3.
- SEA di KANAN (pan 0): selisih |9 − 4| = **5** — aman (≤ 12), bukan
  seimbang (5 > 2, jadi tanpa +50%). Skor SEA sebagai kata ke-2:
  4 × 3 × 2 = **24**. Load 36 + 24 = **60**. ✓
- SEA di KIRI (pan 9): selisih |9 + 4 − 0| = **13 > 12 → TIP**,
  seluruh load 36 yang belum di-bank hilang. ✓
- HUD "LOAD ×1" tetap ×1 (staging SEBELUM SEA diletakkan — ×2 baru
  berlaku sesudah SEA mendarat). Banner "RISK IT FOR ×2" konsisten
  dengan itu. Jangan ubah HUD menjadi ×2 di shot ini.

### 3c. Yang TIDAK berubah di shot 03

Gauge PAN DIFF (0–12, zona hijau/kuning/merah, jarum di 9, label
"9 DANGER"), retak di ujung beam + di atas kata ZEST, log
`ZEST +36 · L9 R0`, rak ubin (E, S, A + slot kosong), panel HOW TO PLAY
kiri, tombol SUBMIT (Enter) + END ROUND (Shift+Enter), HUD
`BANKED 0 / 500`, `ROUND 1/12 LOAD ×1 UNBANKED 36`, ikon 3 CHAINS.
Kata tersusun tetap `SEA`, `weight 4 · 3 letters` tetap.

### 3d. Thumbnail 320×120

Banner merah + tombol BANK 36 kuning adalah dua blok warna yang membawa
keputusan pada 25%. Caption dua baris (16px) adalah detail tampilan 100% —
diterima tidak terbaca di thumbnail, karena banner + tombol sudah membawa
cerita yang sama. Retak tetap sinyal sekunder (pelajaran v1: retak samar
di 25% — jangan andalkan).

## 4. Kontras — angka WCAG yang diukur (bukan perkiraan mata)

Diukur 5 Des 20:12 WIB dengan rumus WCAG (luminansi relatif). Semua teks
v2 HARUS memakai pasangan di bawah ini; pasangan lain butuh pengukuran baru
+ persetujuan QA.

| Pasangan | Rasio | Lolos? | Dipakai untuk |
|---|---|---|---|
| Ink `#1F2430` di Parchment `#F4EAD8` | **13,01:1** | ✓ (butuh 4,5) | Semua teks utama |
| Putih `#FFFFFF` di Vermilion `#C0392B` | **5,44:1** | ✓ | Banner TIP WARNING, strip judi |
| Putih di Teal `#0F766E` | **5,47:1** | ✓ | Label tombol teal (tidak dipakai di shot 01/03) |
| Ink di Brass `#C98A1B` | **5,27:1** | ✓ | Teks tombol BANK / WEIGH IN |
| BrassDark `#8A5E10` di Parchment | **4,77:1** | ✓ | Subtitle "WORDS HAVE WEIGHT" |
| Teal di Parchment | **4,59:1** | ✓ | Angka `= 108` (40px) — Teal HANYA di atas Parchment |
| Brass `#C98A1B` di Parchment | **2,47:1** | ✗ | DILARANG untuk teks (ini warna subtitle v1 — perbaiki ke BrassDark) |
| Putih di Brass | **2,94:1** | ✗ | DILARANG — ini kegagalan QA v1 #1 |
| Teal di panel krem gelap (`#EFE3CC`) | **4,14:1** | ✗ | DILARANG — dekat dengan kegagalan QA v1 #2 (4,14:1) |

Aturan: teks < 14px tidak ada di shot 01/03. Teks kecil (14–17px) ≥ 4,5:1.
Teks besar (≥ 24px atau bold besar) ≥ 3,0:1 — semua pasangan di atas
melewati 4,5:1, jadi tidak ada yang mengandalkan kelonggaran teks besar.

## 5. Yang dibekukan (Builder/QA: jangan diusulkan perubahannya)

- Mekanik: BANK vs KEEP LOADING, TIP selisih > 12, 3 TIP kalah
  (CHAINS BROKEN), bank 500 dalam 12 ronde, pengali beban ×1/×2
  (plafon nyata ×2 — JANGAN iklankan ×3 di mana pun, deviasi DESIGN.md 3),
  bonus seimbang +50% (selisih ≤ 2), denda kata tidak valid −5.
- Wordlist 480 kata (94×3, 132×4, 154×5, 70×6, 30×7) + tabel bobot huruf.
- Kode game. Yang berubah hanya: string judul di title screen + `shots.js`
  staging shot 01/03 (copy/layout di atas) + README (judul + nama).
- Payoff cover: ZEST +108, rumus `9 × 4 × 2 × 1.5`, FLY 21, LOAD 129,
  seed 33997. Jangan ganti angka tanpa simulasi baru.
- Footer terhitung: `480 WORDS · 12 ROUNDS · 3 CHAINS · 500 TO WIN`.
- Palet 5 warna. BrassDark `#8A5E10` adalah shade Brass, bukan warna keenam.
- Shot 02 dan 04 TIDAK di-stage ulang (kecuali judul di shot 04/win screen
  mengikuti nama baru — itu penggantian string, bukan re-stage).
- Tidak ada em dash di teks game (aturan anti-slop R-02 — semua copy baru
  di spec ini memakai "·", "-" atau koma; QA cek R-02 di semua string baru.)

## 6. Risiko jujur — apa yang v2 ini TIDAK bisa perbaiki

1. **Tema tetap ramai.** Timbangan kuningan tetap objek tengah dan tetap
   ada ~40 judul scale/balance/weight + 4 pendahulu kuningan (COUNTERWEIGHT,
   FULCRUM, MAKEWEIGHT, ZAFARAN SCALE). V2 mengganti NAMA dan CERITA cover,
   bukan objeknya. Juri pairwise yang hanya melihat thumbnail masih bisa
   membaca "satu lagi game timbangan" sebelum membaca judul — judul baru
   hanya menang kalau juri membaca judul + angka bank. Ini plafon v2.
2. **Judul baru tidak menjamin orisinalitas mekanik di mata juri.**
   Mekanik BANK-vs-TIP kami beda dari exact-weight matching milik
   keempat WORDSCALE lain (mereka: eja kata yang beratnya sama dengan lot /
   nol-kan torsi; kami: bank-vs-load dengan TIP di selisih > 12 dan
   pengali ×2), tapi perbedaan itu hidup di RULES dan shot 03, bukan di
   judul. Kalau juri tidak membaca sampai shot 03, diferensiasi ini hilang.
3. **TIP tetap guard-rail langka, bukan ancaman hidup.** Hanya 6/500 rak
   (1,2%) yang bisa mencapai TIP; 3 TIP praktis tidak pernah terjadi
   (0/2000 run ceroboh). V2 menampilkan "TIP" besar-besaran di cover dan
   banner — narasi risikonya lebih keras dari risiko nyatanya. Itu
   keputusan sadar (risiko HARUS terlihat di frame, pelajaran v1 #3),
   tapi jangan pernah klaim di README bahwa TIP "sering" terjadi.
   Angka yang jujur: TIP adalah hukuman untuk greedy same-pan loading.
4. **"BANK OR TIP" punya satu tetangga dekat** (TIP THE LEXICON, game
   timbangan juga). Kalau juri memasangkan keduanya, pembeda kami adalah
   angka bank (21/36/108/129/500) dan biner BANK-OR-TIP di judul — bukan
   objeknya. Diterima sebagai risiko rendah, dicatat di §1.
5. **Waktu.** V2 adalah iterasi malam hari dengan hard stop 00:00 WIB.
   Scope di atas sengaja hanya string + staging dua shot. Kalau QA
   menemukan masalah di luar itu (mis. strip judi menabrak beam dan tidak
   bisa diperbaiki dalam 15 menit), fallback-nya adalah hapus strip
   (§2b) — bukan memperpanjang scope atau mengutak-atik mekanik.
6. **v1 yang sudah submit tetap ada sampai v2 menggantikannya.**
   Kalau v2 TIDAK lolos gate pairwise-vs-v1 atau tidak selesai sebelum
   hard stop, v1 (WORDSCALE) tetap berdiri sebagai entry. Jangan hapus
   atau merusak artefak v1 selama build v2.

## 7. Checklist serah terima ke Builder → QA

- [ ] Title screen: judul `BANK OR TIP`, subtitle BrassDark, strip judi
      (atau fallback hapus strip), panel kanan "THE GAMBLE" + baris TIP/WIN.
- [ ] Shot 03: banner `TIP WARNING · BANK 36 NOW, OR RISK IT FOR ×2`,
      tombol `BANK 36 (Space)`, caption 2 baris SEA RIGHT/LEFT.
- [ ] Tidak ada string "WORDSCALE" tersisa di game, README, atau `main.ts`.
- [ ] Tidak ada em dash di string baru (R-02).
- [ ] Kontras diukur ulang dari screenshot JADI (bukan dari hex di spec):
      subtitle, strip, banner, tombol BANK 36, angka 108.
- [ ] Thumbnail 320×120 shot 01 + 03: judul + pita merah + 108 dikenali.
- [ ] Aritmetika caption shot 03 dihitung ulang dari tabel bobot (§3b).
- [ ] Shot 02/04 tidak berubah kecuali string judul.
- [ ] Pairwise-vs-v1 gate: v2 harus TERLIHAT jelas lebih baik dari v1
      (judul + cerita judi), kalau tidak — JANGAN SUBMIT, v1 berdiri.

# Sabil Ahmad — Satu Ketukan

Portfolio web dan Android dengan versi bahasa Indonesia dan Inggris. Nuxt 4 menghasilkan HTML untuk setiap halaman. Vue 3 dan Pinia menjaga pilihan pengguna saat berganti halaman. Three.js memuat model tombol setelah teks muncul. GSAP mengatur huruf, gelombang, sampul, dan tanda tangan. Lenis hanya aktif untuk pointer presisi ketika pengguna mengizinkan animasi.

## Menjalankan situs

Gunakan Node 24.15 atau lebih baru dalam seri 24, sesuai workflow GitHub Actions.

```sh
npm ci
npm run dev
```

Periksa tipe dan buat situs statis untuk root domain.

```sh
npm run check
npm run generate
npm run preview
```

`npm run build` menghasilkan server Nitro untuk lingkungan SSR. Untuk hosting statis, gunakan hasil `npm run generate` di `.output/public`. Semua opsi layanan di bawah bersifat opsional.

## Peta konten

| URL | Isi |
| --- | --- |
| `/` | Pembuka 3D, tiga karya, demo, showreel dan kontak |
| `/work` | Galeri layar penuh dan indeks |
| `/work/musa` | Demo audio tiga pecahan dan studi kasus MUSA |
| `/work/kompak` | Simulasi enam kartu kebutuhan dan studi kasus KOMPAK |
| `/work/kontribusiq` | Tiga contoh perhitungan bobot kontribusi dan studi kasus web |
| `/about` | Profil, proses, toolkit dan tautan karya |
| `/lab` | Tiga eksperimen visual yang dapat dicoba |

Edit profil dan proyek di `app/utils/data.ts`. `app/utils/showcase.ts` menyimpan nominal, kebutuhan dan bobot. `app/utils/signature.ts` mengolah rekaman dan pilihan demo menjadi 60 bilah di bagian kontak. `static/projects` menyimpan materi proyek asli. `static/art` memuat model GLB, render WebP dan showreel lokal.

Tautan lama di beranda tetap dipetakan. `#project-01` membuka KontribusiQ, `#project-02` membuka MUSA, `#project-03` membuka KOMPAK. `#works` dan `#projects` membuka karya pertama.

## Konfigurasi saat build

| Variabel | Fungsi |
| --- | --- |
| `NUXT_APP_BASE_URL` | Jalur aplikasi dengan garis miring di awal dan akhir. Default `/`. |
| `NUXT_PUBLIC_SITE_URL` | URL lengkap situs produksi termasuk jalur, tanpa garis miring terakhir. Digunakan untuk canonical, Open Graph, robots dan sitemap. Default memakai domain produksi Vercel jika tersedia, lalu `https://sabilahmad.my.id`. |
| `STORYBLOK_TOKEN` | Token baca dari ruang Storyblok milik Sabil. Hanya digunakan saat konfigurasi build. |
| `NUXT_PUBLIC_VIMEO_ID` | ID numerik video Vimeo publik yang boleh disematkan. Tanpa ID, player memuat `static/art/reel.mp4` setelah tombol ditekan. |

Untuk Storyblok, gunakan entri terbit dengan slug `portfolio` di CDN Eropa. Isi kolom teks `musa_id`, `musa_en`, `kompak_id`, `kompak_en`, `kontribusiq_id`, `kontribusiq_en`. Build mengambil pasangan deskripsi demo yang lengkap. Kolom tidak lengkap atau jaringan gagal memakai data lokal. Perubahan CMS memerlukan build ulang. Simpan token di pengaturan build atau `.env` yang diabaikan Git.

## Hosting

Workflow `.github/workflows/deploy.yml` membaca URL dan jalur situs dari GitHub Pages sebelum menjalankan Nuxt. Domain `https://sabilahmad.my.id` memakai jalur `/`. Setelah mengganti domain di Settings → Pages, jalankan ulang workflow dari `main` agar URL aset dan metadata mengikuti pengaturan baru. Push ke `main` juga memicu build otomatis.

Untuk menguji domain saat ini, jalankan `npm run generate` dan sajikan isi `.output/public` di `/`. Untuk mencoba jalur lama GitHub Pages secara lokal, gunakan perintah berikut.

```sh
NUXT_APP_BASE_URL=/Sabil-s-Portofolio/ NUXT_PUBLIC_SITE_URL=https://sabilangit.github.io/Sabil-s-Portofolio npm run generate
```

Sajikan isi `.output/public` di jalur tersebut. Setiap halaman memiliki berkas `index.html` sendiri.

## Pengujian

Jalankan situs atau preview terlebih dahulu. Gunakan Chromium bawaan Playwright atau tentukan lokasi Chrome lewat `CHROMIUM`.

```sh
npx playwright install chromium
PORTFOLIO_URL=http://localhost:3000/ npm test
```

`npm test` menguji alur tanpa WebGL di desktop, layar sentuh, dan mode gerak terbatas. Untuk ukuran tertentu, gunakan misalnya `npm test -- 768x1024 320x568r`. Akhiran `r` mengaktifkan reduced motion. Periksa gerak WebGL secara terpisah seperti dijelaskan di [design.md](design.md).

## Versi sebelumnya

`legacy/` menyimpan proyek SvelteKit sebelum migrasi beserta catatan desain dan lockfile-nya. Aset publik berasal dari `../static`. Jalankan `npm ci` dan `npm run dev` dari dalam `legacy/` untuk membandingkan. Folder ini tidak dipakai dalam build Nuxt.

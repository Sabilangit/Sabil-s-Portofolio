# Satu Ketukan

Beranda dimulai dari tombol audio dan lettering SABIL. Audio MUSA, kartu KOMPAK, dan skor KontribusiQ memperlihatkan tiga dampak satu ketukan. Galeri, halaman detail, profil dan eksperimen tetap bisa diakses langsung dari navigasi.

## Bahasa visual

Ritme tampilan memakai referensi [Clay Boan](https://www.clayboan.com/). Nama besar di depan objek gelap beralih ke karya berwarna, lalu bidang baca yang tenang. Semua huruf pada logotipe SABIL digambar sebagai path SVG. Label, paragraf dan kontrol memakai Geist. Inter Tight mengisi judul besar. Model tombol dan tiga sampul dibuat di Blender untuk portfolio ini. Teks, gambar produk, suara nominal dan tautan berasal dari proyek Sabil.

## Hero Gelombang dan Bintang

- Tombol audio dan lettering SABIL tetap menjadi pusat komposisi. Di belakang tombol, dua jalur masing-masing berisi 48 bilah. Bentuk bintang mengikuti simbol ✦ pada logo SA. Komposisi vertikal memakai tiga bintang, komposisi lebar memakai empat.
- `static/art/duo.glb` berisi mesh Blender `Fin` dan `Star`. Pertahankan sumbu Z ke atas saat ekspor. `duo.ts` memakai instancing dan tiga sampel material dari `studio.webp` (krom, biru, jingga). Tombol dan dekorasi berbagi satu kanvas. Halaman Tentang hanya memakai tombol.
- Hover atau fokus pada tombol memicu riak dari luar ke pusat. Scroll memutar bilah berurutan dan menggeser bintang ke luar. Saat kembali ke atas, bintang melayang pelan. Render berhenti ketika hero tidak terlihat.
- Sebelum model siap, saat WebGL gagal, atau saat gerak dibatasi, tampilkan `duo.webp` dan `button.webp`. Untuk layar dengan rasio lebar terhadap tinggi hingga 4/5, gunakan `duo-sm.webp`. Periksa ambang yang sama di `Opening.vue` dan `duo.ts` saat mengubah tata letak.

## Sampul Jejak Benda

- MUSA menampilkan pita nominal Rp5.000. Gelombang pada kertas memakai 60 sampel yang sama dengan demo audio.
- KOMPAK mempertemukan kartu Minum, gelas air dan balon percakapan. Tiga titik muncul saat halaman digulir.
- KontribusiQ menyandingkan tiga pensil yang meninggalkan jejak dengan satu pensil bersegel. Panjang garis mengilustrasikan perbedaan kontribusi, terpisah dari bobot skor di demo.
- `ProjectArt.vue` memilih komposisi vertikal saat rasio lebar terhadap tinggi layar paling besar 9/10. Untuk setiap scene di `static/art/`, simpan foto lengkap sebagai `slug.webp` dan `slug-sm.webp`. Pasangkan masing-masing dengan versi transparan bersufiks `-ink` yang hanya menutupi bagian yang akan muncul. Pertahankan sudut kamera dan rasio kedua lapisan. Halaman detail dan mode gerak terbatas menampilkan foto lengkap.
- Periksa kecocokan lapisan saat menggulir maju, berhenti, mundur dan memutar perangkat. Setelah mengubah sampul, perbarui juga rekaman `static/art/reel.mp4`.

## Gerakan

- `Opening.vue` menyelaraskan 60 bilah dengan posisi scroll. Jarak antarbilah tetap saat busur membuka. Gerakan harus berhenti ketika scroll berhenti dan bisa dibalik.
- `SoundObject.vue` menampilkan gambar WebP dahulu. Modul Three.js dan GLB dimuat terpisah. Pada halaman Tentang, render berhenti saat objek diam atau tidak terlihat. Jangan membuat ulang renderer ketika bahasa berubah.
- `Cover.vue` memperbesar gambar saat masuk ke studi kasus. Tautan proyek tetap dapat diakses lewat keyboard. Detail dan beranda memakai komponen `Demo.vue` yang sama.
- Pemutar MUSA menentukan sumber audio saat pengguna mengetuk. Jangan menulis ke atribut sumber yang sama lewat binding reaktif. Ini bisa membatalkan pemutaran pertama. Hentikan audio saat pengguna meninggalkan demo.
- Kontak menggabungkan nominal, warna kartu, dan nilai contoh. Kembali dari detail memulihkan posisi dan pilihan selama sesi aplikasi.
- Pengguna yang memilih reduced motion mendapat poster, urutan halaman biasa dan demo yang sama. Penghalusan scroll tidak aktif pada layar sentuh.

## Pemeriksaan sebelum publikasi

1. Buka halaman di 320, 390, 768, 1024 dan 1440 px. Periksa nama, profesi, menu, tombol karya dan kontak. Cek juga HP fisik jika tersedia.
2. Berhenti di tengah perubahan lingkaran ke gelombang, gulir mundur dan ulangi. Ulangi dengan WebGL mati dan reduced motion.
3. Ketuk Rp10.000, pilih Belanja dan ganti anggota ke Dika. Nilai contoh berturut-turut untuk Alya, Dika, Rani adalah 94, 80, 86. Pastikan tombol kembali memulihkan konteks.
4. Uji tab, Enter, Escape, dan tombol panah. Periksa salin email ketika izin clipboard ditolak. Jalankan showreel, tutup, lalu pastikan video dilepas.
5. Cek tema dan bahasa setelah reload. Buka tiga hash lama dari tab baru. Pastikan setiap detail tetap bisa dibuka langsung di root dan di jalur Pages.
6. Sesudah publikasi, ukur LCP, INP dan CLS pada perangkat nyata. Sasaran persentil ke-75 masing-masing 2,5 detik, 200 ms dan 0,1. Untuk tes ingatan, tanyakan nama dan profesi setelah lima detik serta satu kontribusi setelah tiga puluh detik.

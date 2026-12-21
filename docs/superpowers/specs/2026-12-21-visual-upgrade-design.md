# Desain: Peningkatan Visual Portofolio "Masterpiece"

Tanggal: 2026-12-21
Repo: Sabilangit/Sabil-s-Portofolio
Status: menunggu persetujuan

## 1. Intent dan kenapa

Portofolio ini sudah punya identitas kuat: konsep "Satu Ketukan — Resonansi", sculpture 3D
huruf S dari 60 slice yang morph jadi waveform, kartu KOMPAK, bobot KontribusiQ, lalu cincin
kontak, semuanya scroll-driven lewat GSAP di satu canvas sticky.

Tujuannya sekarang bukan menambah fitur, tapi menaikkan kualitas *rasa*: pengunjung harus
membawa kesan **"orang ini kreatif dan peduli detail"**. Semua keputusan visual di bawah diuji
dari pertanyaan tunggal itu. Efek yang keren tapi nggak mendukung kesan itu dibuang.

## 2. Goals

- Keseluruhan halaman terasa satu karya utuh, bukan kumpulan section.
- Banyak lapisan gerak, tapi tiap gerak punya alasan: memberi orientasi, feedback, atau karakter.
- Rasa tactile: tombol, kartu, kursor, suara bergerak responsif seperti benda fisik.
- Detail kecil yang ketemu belakangan: grain, angka bergulir, mask reveal, suara halus.
- Tetap 60fps di HP kelas menengah, tetap aksesibel, tetap berfungsi tanpa WebGL / reduced motion.

## 3. Non-goals

- Pindah hosting / ganti adapter. Tetap static di GitHub Pages untuk fase ini.
- Menulis ulang konten (`data.ts`) atau mengganti framework.
- Menambah library berat baru. GSAP (3.15) sudah membawa semua plugin gratis (SplitText, Flip,
  ScrollTrigger, Observer). Three.js sudah ada.

## 4. Anti-goals (kalau ini terjadi, dianggap gagal walau animasinya jalan)

- Animasi di semua elemen sampai halaman terasa gelisah ("animation slop").
- Kursor custom yang hilang di keyboard / touch, atau menyembunyikan kursor tanpa fallback.
- Jank atau drop frame di HP low/mid range, atau scroll yang terasa berat.
- Efek yang merusak keterbacaan teks atau kontras.
- Grain / overlay yang menghalangi klik atau dibaca screen reader.

## 5. Constraints

- Svelte 5 runes mode dipaksa (`compilerOptions.runes`), TypeScript, Vite.
- Base path `/Sabil-s-Portofolio`, prerender semua halaman, fallback `404.html`.
- Font lokal: Geist (variable 100–900), Fredoka, Inter Tight, Caveat.
- Browser support (diputuskan user): Chrome/Edge/Firefox desktop, Android Chrome, dan
  Safari/iOS wajib bagus. Karena `navigator.deviceMemory` dan `matchMedia('(update: slow)')`
  tidak ada di Safari, `deviceTier()` di iOS jatuh ke heuristik lain
  (`hardwareConcurrency` + pointer + reduced motion) dan efek yang tidak stabil di WebKit
  (blend-difference kursor, soft-light grain di atas WebGL, mask clip-path dengan animasi)
  punya fallback statis yang tetap terlihat rapi. Ini dicek eksplisit di acceptance criteria.
- Struktur yang harus dipertahankan: `stage.ts` memegang timeline scroll reversibel
  (pause di tengah transisi harus menahan pose yang sama), `sculpture.ts` memegang render 3D,
  `data.ts` sumber konten dwibahasa, `showcase.ts` data demo, `audio.ts` mesin suara opt-in.
- Accessibility yang sudah ada harus tetap: skip link, `inert` per scene, `aria-current`,
  focus target, `prefers-reduced-motion`, fallback tanpa WebGL.
- Anggaran performa (liat §8).

## 6. Pendekatan yang dipertimbangkan

**A. Sinematik berlapis** — memperdalam cerita scroll: transisi mask antar chapter, reveal teks
per baris, grading warna per project, pose sculpture tambahan. Dampak "wow" terbesar, kerja
paling berat, risiko jank tertinggi.

**B. Micro-interaction maksimal** — magnetik button, tilt kartu, kursor custom, text stretch,
spring, grain, suara. Dampak besar dengan risiko performa paling kecil, karena efeknya lokal
dan bisa dimatikan per device. Kurang "wah" untuk kesan pertama.

**C. Editorial typographic showcase** — tipografi sebagai bintang, angka raksasa, marquee,
case study sebagai overlay sinematik. Paling elegan dan "senior", tapi paling dingin dan paling
sedikit geraknya.

**Dipilih: hybrid A + B + C, dikerjakan bertahap.** Urutannya B → A → C, karena B langsung
kelihatan dengan risiko rendah dan membangun fondasi motion yang dipakai A dan C.

## 7. Keputusan desain (detail)

### 7.1 Fondasi motion (dikerjakan duluan, dipakai semua fase)

- File baru `src/lib/motion.ts`: token easing dan durasi di satu tempat
  (`expoOut`, `springSoft`, `springSnap`, durasi 0.18 / 0.32 / 0.6 / 0.9 / 1.4s) plus helper
  `prefersReduced()` dan `deviceTier()`.
- `deviceTier()` menghasilkan `'full' | 'lite' | 'min'` dari gabungan `prefers-reduced-motion`,
  `(pointer: coarse)`, `navigator.hardwareConcurrency`, `navigator.deviceMemory` dan
  `matchMedia('(update: slow)')`. Semua efek baru wajib bertanya ke tier ini:
  - `full`: semua efek.
  - `lite`: tanpa grain, tanpa blur berat, tilt dan magnetik maksimal 2 elemen sekaligus,
    particle dimatikan.
  - `min`: layout statis seperti sekarang, tanpa efek tambahan.
- Satu ticker rAF bersama (GSAP ticker) untuk semua animasi JS, jangan bikin loop sendiri-sendiri.
- Semua animasi CSS baru memakai custom property token, bukan angka lepas.

### 7.2 Fase B — Tactile micro-interactions

Diimplementasi sebagai Svelte action kecil yang bisa dipasang di marker yang sudah ada di
`ProjectRail.svelte`, `Header.svelte`, `Details.svelte`:

- `tilt.ts` (action): tilt 3D maksimal 6°, parllax glare highlight, reset dengan spring.
  Hanya aktif di `pointer: fine` dan tier `full`/`lite`.
- `magnetic.ts` (action): tombol CTA dan nav menarik ke arah kursor maksimal 8px, spring
  kembali. Hanya `pointer: fine`.
- `Cursor.svelte` + `cursor.svelte.ts`: dot kecil + ring trail dengan blend-difference,
  membesar dan menampilkan label (`Buka`, `Play`, `Lihat`) saat hover elemen interaktif.
  Kursor native tetap ada (jangan `cursor: none` global); ring hanya dekoratif,
  `aria-hidden`, dan dimatikan total di touch / reduced motion.
- `Grain.svelte`: overlay noise SVG turbulence `pointer-events: none`, opacity 0.035,
  mix-blend-mode soft-light, dimatikan di `lite` dan `min`.
- Text hover: Geist variable sudah dimuat (100–900) → hover judul memakai
  `font-variation-settings` untuk stretch/weight dinamis halus, bukan transform.
- Spring di semua feedback tombol: scale 0.97 saat press, kembali dengan springSnap.
- `audio.ts` diperluas: jenis baru `hover | click | open | toggle | success | tick`,
  semua tetap opt-in, state mute disimpan di `localStorage`, dan tidak pernah bunyi
  tanpa interaksi user.

### 7.3 Fase A — Sinematik scroll

Di `stage.ts` dan `WebGL/sculpture.ts`:

- Transition mask antar chapter: scene lama keluar dengan `clip-path` inset, scene baru
  masuk dari baliknya. Timeline tetap satu dan reversibel; pause harus menahan pose.
- Reveal teks per baris/kata dengan GSAP SplitText (gratis di 3.15), stagger 40–60ms,
  hanya untuk heading dan paragraf utama.
- Grading warna: hanya menyentuh frame story dan aksen, bukan `--bg` halaman, dan setiap
  project punya palet terpisah untuk light/dark. Tema tetap jadi sumber latar dan kontras teks.
  Interpolasi dilakukan di satu tempat, konsisten dengan `colors` yang sudah ada.
- Scroll engine: tetap memakai engine manual di `stage.ts`, tidak dipindah ke GSAP
  ScrollTrigger. Pinning, stops/overflow, `inert` per scene, focus reveal dan jaminan
  "pause di tengah transisi menahan pose" bergantung pada logika itu. Mask clip-path di
  Fase A digerakkan dari perhitungan `position` yang sama.
- Pose sculpture tambahan:
  - burst singkat saat pindah chapter (motion `beat` dipakai lebih kreatif),
  - settle/idle breathing saat scroll berhenti,
  - reaksi kursor yang sudah ada (x/y) dipertegas dengan easing yang sama,
  - scrub audio memutar waveform lebih hidup (amplitudo slice ikut progress).
- Scroll velocity → skew/letter-spacing judul chapter, dibatasi 2–3° supaya tidak mual.
- Scrub bar jadi lebih dari indikator: ring progress di sekitar nomor chapter.

### 7.4 Fase C — Editorial typographic

- Angka project raksasa memakai `@number-flow/svelte` (sudah dependency) saat pindah project.
- Case study overlay: dari kartu project ke overlay penuh layar dengan shared-element
  transition memakai GSAP Flip + dialog modal aksesibel (focus trap, Escape, `inert` di
  belakang). `Details.svelte` sekarang sudah jadi dialog; ini menaikkan kualitas animasinya.
- Overlay terikat history (diputuskan user): membuka project men-push entry history,
  tombol back browser menutup overlay, dan URL `#project-01` / `#musa` / dst membuka
  overlay langsung saat halaman dimuat. Karena Pages memakai fallback `404.html`,
  deep link tetap satu halaman; state dikelola lewat `history.pushState` / `popstate`
  yang sudah ada di `+page.svelte`, bukan route baru. Tampilan "process" (index -1)
  menjadi overlay yang sama, dengan konten langkah-langkah di dalamnya.
- Image reveal: `clip-path` wipe + parallax dalam frame untuk gambar showcase.
- Marquee halus di footer (teks kontak / stack), pause saat hover, hormati reduced motion.

### 7.5 Struktur file baru

```
src/lib/motion.ts              token + tier + prefersReduced
src/lib/actions/tilt.ts        action tilt kartu
src/lib/actions/magnetic.ts    action magnetik
src/lib/cursor.svelte.ts       state kursor
src/lib/components/Cursor.svelte
src/lib/components/Grain.svelte
docs/superpowers/specs/       dokumen ini
```

`global.css` tetap sumber gaya utama; token baru masuk di blok `html { ... }` yang sudah ada.

## 8. Anggaran performa dan cara mengukurnya

- Target 60fps di HP mid-range Android; tidak ada frame > 32ms saat scroll normal.
- Tambahan JS (gzip) maksimal ~60KB; tidak ada library baru selain plugin GSAP yang sudah ada.
- Maksimal satu canvas WebGL (sudah begitu), maksimal satu loop rAF.
- Efek berat (blur, grain, tilt, magnetik, particle) hanya di `full`/`lite` sesuai §7.1.
- Pengukuran: Chrome DevTools performance panel + `PerformanceObserver` long tasks,
  diuji di lebar 320 / 390 / 768 / 1024 / 1440 seperti release check yang sudah ada,
  plus emulasi CPU 4x slowdown untuk mensimulasikan HP mid-range.

## 9. Acceptance criteria per fase

- **B**: semua tombol CTA/nav punya magnetik + spring; kartu project tilt; kursor custom
  muncul di desktop dan hilang di touch; grain terlihat halus; suara opt-in bekerja dan
  tersimpan; `npm run check` dan `npm run build` hijau; tidak ada long task > 50ms saat idle.
- **A**: transisi antar chapter memakai mask; teks reveal per baris; warna halaman berubah
  per project; pause di tengah transisi menahan pose; reversibel saat scroll balik;
  fallback tanpa WebGL tetap berfungsi.
- **C**: overlay case study animasi shared-element, terikat history (back menutup,
  deep link membuka), Escape menutup dan fokus kembali; angka project bergulir; marquee
  footer; gambar reveal.
- **Cross-browser**: di Safari/iOS semua efek punya fallback yang rapi; overlay, tema,
  bahasa, audio dan navigasi keyboard berfungsi penuh tanpa efek berat.

## 10. Yang diputuskan di sini (call dari builder)

- Urutan kerja B → A → C, karena B membangun fondasi dan paling cepat memberi dampak.
- Tidak menambah library animasi baru; memakai GSAP yang sudah ada.
- Kursor custom dekoratif, kursor native tidak disembunyikan.
- `deviceTier()` sebagai satu-satunya gerbang performa, supaya aturan degradasi konsisten.
- Suara tetap opt-in dan tersimpan di `localStorage`.

## 11. Yang ditinggalkan untuk builder

- Nilai pasti easing/durasi tiap animasi, setelah diuji di browser.
- Detail visual label kursor dan bentuk overlay case study.
- Apakah `stage.ts` perlu dipecah jadi beberapa modul kalau tumbuh terlalu besar.
- Tes otomatis: belum ada test sekarang; minimal `npm run check` + build + checklist manual
  per fase; penambahan test unit untuk util `motion.ts` disarankan.

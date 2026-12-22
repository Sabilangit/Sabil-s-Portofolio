type L = { en: string; id: string }
export type AssetPath = string

export type ProjectImage = {
  src: AssetPath
  alt: L
  width: number
  height: number
}

export type ProjectCaseStudy = {
  problem: L
  approach: L
  highlights: L[]
  outcome: L
}

export type Project = {
  index: string
  name: string
  showcase: {
    scene: 'musa' | 'kompak' | 'kontribusiq'
    category: L
    description: L
    role: L
    technologies: string[]
  }
  status: 'Shipped' | 'In progress'
  kind: L
  description: L
  role: L
  tags: string[]
  source: string
  demo?: string
  /** Real assets taken from the project's own repository / live demo. */
  image: ProjectImage
  caseStudy: ProjectCaseStudy
}

export const projects: Project[] = [
  {
    index: '02',
    name: 'MUSA',
    showcase: {
      scene: 'musa',
      category: { en: 'Education', id: 'Edukasi' },
      description: {
        en: 'Children learn to recognize Rupiah through pictures and sound. Tap a banknote to hear its value in Indonesian.',
        id: 'Anak bisa belajar mengenal Rupiah lewat gambar dan suara. Ketuk uang di layar untuk mendengar nilainya.',
      },
      role: { en: 'UI design, development & audio', id: 'Desain UI, pengembangan & audio' },
      technologies: ['Flutter', 'Dart', 'Material 3'],
    },
    status: 'Shipped',
    kind: { en: 'Android app · Shipped to client', id: 'Aplikasi Android · Selesai untuk klien' },
    description: {
      en: 'An Android app that helps children with special needs learn Rupiah denominations using clear visual cards and audio cues.',
      id: 'Aplikasi Android untuk membantu anak berkebutuhan khusus mengenal pecahan Rupiah lewat kartu visual yang jelas dan panduan suara.',
    },
    role: {
      en: 'Implementation, UI design, audio integration',
      id: 'Implementasi, desain UI, integrasi audio',
    },
    tags: ['Flutter', 'Dart', 'Material 3', 'audioplayers', 'Android'],
    source: 'https://github.com/Sabilangit/MUSA',
    image: {
      src: 'projects/musa-showcase.jpg',
      alt: {
        en: 'MUSA app showcase featuring the Rp5.000 voice-assisted transaction screen and three learning modes',
        id: 'Pratinjau aplikasi MUSA yang menampilkan layar transaksi suara Rp5.000 dan tiga mode belajar',
      },
      width: 1024,
      height: 576,
    },
    caseStudy: {
      problem: {
        en: 'Children with special needs often face barriers recognizing Rupiah coin and banknote values and expressing payment amounts independently during real-world transactions.',
        id: 'Anak berkebutuhan khusus sering mengalami kesulitan saat mengenali pecahan uang koin maupun kertas Rupiah, serta saat menyebutkan nominal pembayaran secara mandiri di kehidupan sehari-hari.',
      },
      approach: {
        en: 'Designed a calm, low-clutter Android interface organized into three focused modes — Mengenal Uang, Transaksi Uang, and Minta Uang — pairing large visuals with instant voice playback.',
        id: 'Merancang antarmuka Android yang tenang dan tidak ramai dalam tiga mode terfokus — Mengenal Uang, Transaksi Uang, dan Minta Uang — dengan visual besar serta pemutaran suara langsung.',
      },
      highlights: [
        {
          en: 'Covers 9 Rupiah coin and banknote denominations from Rp500 to Rp100.000 with interactive spoken cues.',
          id: 'Mencakup 9 nominal uang koin dan kertas dari Rp500 sampai Rp100.000 dengan audio interaktif.',
        },
        {
          en: 'One-tap spoken transaction phrases so children can communicate directly when buying items.',
          id: 'Kalimat suara sekali ketuk sehingga anak bisa langsung menyampaikan nominal saat bertransaksi.',
        },
        {
          en: 'Built with Material 3 components and reliable local audio playback tailored for everyday accessibility.',
          id: 'Dibangun memakai komponen Material 3 dan pemutaran audio lokal yang stabil untuk pemakaian sehari-hari.',
        },
      ],
      outcome: {
        en: 'Completed and handed over directly to the client as an accessible Android learning and transaction companion.',
        id: 'Selesai dikerjakan dan diserahkan ke klien sebagai aplikasi bantu belajar serta transaksi Android yang ramah pengguna.',
      },
    },
  },
  {
    index: '03',
    name: 'KOMPAK',
    showcase: {
      scene: 'kompak',
      category: { en: 'Communication', id: 'Komunikasi' },
      description: {
        en: 'Children can express everyday needs with picture cards and a parent’s recorded voice, even offline.',
        id: 'Anak bisa menyampaikan kebutuhan sehari-hari lewat kartu bergambar dan rekaman suara orang tua, bahkan saat offline.',
      },
      role: {
        en: 'UI design, development, audio & camera',
        id: 'Desain UI, pengembangan, audio & kamera',
      },
      technologies: ['Flutter', 'Dart', 'SQLite'],
    },
    status: 'Shipped',
    kind: {
      en: 'Offline Android app · Shipped to client',
      id: 'Aplikasi Android offline · Selesai untuk klien',
    },
    description: {
      en: 'An offline Android app that helps children express everyday needs through illustrated cards and recorded voice.',
      id: 'Aplikasi Android offline untuk membantu anak menyampaikan kebutuhan sehari-hari lewat kartu bergambar dan rekaman suara orang tua.',
    },
    role: {
      en: 'Full implementation, UI design, audio and camera integration',
      id: 'Implementasi penuh, desain UI, integrasi audio & kamera',
    },
    tags: ['Flutter', 'SQLite', 'sqflite', 'record', 'image_cropper'],
    source: 'https://github.com/Sabilangit/Kompak',
    image: {
      src: 'projects/kompak-showcase.jpg',
      alt: {
        en: 'KOMPAK app showcase featuring illustrated daily need cards and parent-recorded voice communication',
        id: 'Pratinjau aplikasi KOMPAK yang menampilkan kartu kebutuhan harian bergambar dan rekaman suara orang tua',
      },
      width: 1024,
      height: 576,
    },
    caseStudy: {
      problem: {
        en: 'Children who struggle with verbal expression need an immediate, familiar communication aid at home that works reliably without depending on internet connectivity.',
        id: 'Anak yang kesulitan berkomunikasi secara verbal membutuhkan alat bantu yang cepat, akrab dipakai di rumah, dan tetap bisa berjalan tanpa koneksi internet.',
      },
      approach: {
        en: 'Created an offline-first Android AAC app structured around 8 daily need categories with large visual cards, parent-recorded voice clips, and a PIN-protected Parent Area for customization.',
        id: 'Membuat aplikasi AAC Android offline-first dengan 8 kategori kebutuhan harian, kartu gambar besar, rekaman suara orang tua, serta Area Orang Tua ber-PIN untuk penyesuaian konten.',
      },
      highlights: [
        {
          en: '8 everyday categories (eating, drinking, bathing, toilet, playing, shopping, sick, studying) accessible in one tap.',
          id: '8 kategori harian (makan, minum, mandi, toilet, bermain, belanja, sakit, dan belajar) yang bisa dipilih dalam sekali sentuh.',
        },
        {
          en: 'PIN-locked Parent Area allowing parents to add their own photos (with cropping) and record personal voice prompts directly on the device.',
          id: 'Area Orang Tua ber-PIN agar orang tua bisa menambahkan foto sendiri (lengkap dengan crop) dan merekam suara langsung di HP.',
        },
        {
          en: '100% offline local persistence using SQLite so cards and recordings stay fast and private.',
          id: 'Penyimpanan lokal 100% offline berbasis SQLite supaya kartu dan rekaman tetap cepat dibuka dan terjaga privasinya.',
        },
      ],
      outcome: {
        en: 'Delivered to the client as a complete offline Android communication tool ready for daily family use.',
        id: 'Diserahkan ke klien sebagai aplikasi komunikasi Android offline yang siap dipakai sehari-hari di rumah.',
      },
    },
  },
  {
    index: '01',
    name: 'KontribusiQ',
    showcase: {
      scene: 'kontribusiq',
      category: { en: 'Collaboration', id: 'Kolaborasi' },
      description: {
        en: 'How much did each teammate contribute? Pick a name to see their task scores, timeliness and peer reviews.',
        id: 'Seberapa besar kontribusi tiap anggota kelompok? Pilih nama untuk melihat nilai tugas, ketepatan waktu, dan penilaian teman.',
      },
      role: { en: 'Full-stack developer · Team of two', id: 'Pengembang full-stack · Tim dua orang' },
      technologies: ['JavaScript', 'Express', 'Firestore', 'Docker'],
    },
    status: 'In progress',
    kind: { en: 'Web app · In active development', id: 'Aplikasi web · Aktif dikembangkan' },
    description: {
      en: 'A group assignment web app that tracks member progress and peer reviews, so no one carries the team alone.',
      id: 'Aplikasi web tugas kelompok untuk memantau progres anggota dan penilaian rekan secara objektif, agar beban kerja tidak menumpuk di satu orang.',
    },
    role: {
      en: 'Co-developer · Full-stack web (team of 2)',
      id: 'Co-developer · Web full-stack (tim 2 orang)',
    },
    tags: ['HTML', 'CSS', 'JavaScript', 'Express', 'Firestore', 'Cloudinary', 'Docker'],
    source: 'https://github.com/Sabilangit/KontribusiQ',
    demo: 'https://kontribusi-q.vercel.app',
    image: {
      src: 'projects/kontribusiq-showcase.jpg',
      alt: {
        en: 'KontribusiQ web app showcase featuring weighted 40/20/40 contribution reports and PDF/Excel export',
        id: 'Pratinjau aplikasi web KontribusiQ yang menampilkan laporan kontribusi 40/20/40 berbobot serta ekspor PDF dan Excel',
      },
      width: 1024,
      height: 576,
    },
    caseStudy: {
      problem: {
        en: 'In university group assignments, uneven effort is difficult to document objectively — active members carry the workload while lecturers only see names listed on the final cover.',
        id: 'Di tugas kelompok kuliah, ketimpangan kontribusi sering sulit dibuktikan secara objektif — anggota yang aktif menanggung beban kerja, sementara dosen hanya melihat daftar nama di halaman cover.',
      },
      approach: {
        en: 'Built a full-stack web application that pairs weighted task assignments with proof-backed progress logs, anonymous peer reviews, and an explainable 40/20/40 score recommendation.',
        id: 'Membangun aplikasi web full-stack yang memadukan pembagian tugas berbobot, catatan progres lengkap dengan bukti, penilaian rekan anonim, dan rekomendasi skor 40/20/40 yang transparan.',
      },
      highlights: [
        {
          en: 'Transparent 40/20/40 scoring model (40% weighted tasks, 20% timeliness, 40% anonymous peer review).',
          id: 'Skema penilaian transparan 40/20/40 (40% tugas berbobot, 20% ketepatan waktu, 40% penilaian rekan anonim).',
        },
        {
          en: 'Exportable PDF and Excel contribution reports so lecturers can review evidence while retaining final grading control.',
          id: 'Laporan kontribusi bisa diunduh dalam format PDF dan Excel agar dosen mudah meninjau bukti sambil tetap memegang keputusan nilai akhir.',
        },
        {
          en: 'Built end-to-end with Express, Firestore, Cloudinary media proofs, and Dockerized deployment.',
          id: 'Dikembangkan dari frontend hingga backend dengan Express, Firestore, upload bukti lewat Cloudinary, dan deployment berbasis Docker.',
        },
      ],
      outcome: {
        en: 'Live demo deployed online and actively refined with focus on clear contribution reporting for students, team leads, and lecturers.',
        id: 'Live demo sudah online dan terus disempurnakan agar laporan kontribusi makin jelas untuk mahasiswa, ketua kelompok, dan dosen.',
      },
    },
  },
]

export type ToolkitItem = {
  name: string
  icon: AssetPath
  invertDark?: boolean
  brightenDark?: boolean
}

export type ToolkitGroup = {
  label: L
  note: L
  items: ToolkitItem[]
  usedIn: string[]
}

/** Capabilities, grouped by what they are used for — each tied to real projects. */
export const toolkit: ToolkitGroup[] = [
  {
    label: { en: 'Mobile', id: 'Mobile' },
    note: {
      en: 'Accessible, offline-capable Android apps.',
      id: 'Aplikasi Android yang mudah diakses dan bisa berjalan offline.',
    },
    items: [
      { name: 'Flutter', icon: 'icons/flutter.svg' },
      { name: 'Dart', icon: 'icons/dart.svg' },
      { name: 'Material 3', icon: 'icons/material3.svg' },
      { name: 'SQLite', icon: 'icons/sqlite.svg' },
    ],
    usedIn: ['MUSA', 'KOMPAK'],
  },
  {
    label: { en: 'Frontend', id: 'Frontend' },
    note: {
      en: 'Fast, clean interfaces built with modern web standards, TypeScript, Nuxt, and SvelteKit.',
      id: 'Antarmuka yang ringan, rapi, dan cepat dengan standar web modern, TypeScript, Nuxt, dan SvelteKit.',
    },
    items: [
      { name: 'HTML', icon: 'icons/html.svg' },
      { name: 'CSS', icon: 'icons/css.svg' },
      { name: 'JavaScript', icon: 'icons/javascript.svg' },
      { name: 'TypeScript', icon: 'icons/typescript.svg' },
      { name: 'Nuxt', icon: 'icons/nuxt.svg' },
      { name: 'SvelteKit', icon: 'icons/svelte.svg' },
    ],
    usedIn: ['KontribusiQ', 'Portfolio'],
  },
  {
    label: { en: 'Backend', id: 'Backend' },
    note: {
      en: 'APIs, data and auth for real users.',
      id: 'API, database, dan autentikasi untuk kebutuhan pengguna nyata.',
    },
    items: [
      { name: 'Node.js', icon: 'icons/nodejs.svg' },
      { name: 'Express', icon: 'icons/express.svg', invertDark: true },
      { name: 'Firestore', icon: 'icons/firestore.svg' },
      { name: 'Docker', icon: 'icons/docker.svg' },
    ],
    usedIn: ['KontribusiQ'],
  },
  {
    label: { en: 'Workflow', id: 'Workflow' },
    note: {
      en: 'Versioning, media and deployment.',
      id: 'Kontrol versi, manajemen media, dan deployment.',
    },
    items: [
      { name: 'Git', icon: 'icons/git.svg' },
      { name: 'GitHub', icon: 'icons/github.svg', invertDark: true },
      { name: 'Cloudinary', icon: 'icons/cloudinary.svg', brightenDark: true },
      { name: 'Vercel', icon: 'icons/vercel.svg', invertDark: true },
      { name: 'Firebase', icon: 'icons/firebase.svg' },
    ],
    usedIn: [],
  },
]

export const processSteps = [
  {
    id: ['Pahami', 'Apa yang sulit dikenali anak? Di MUSA, titik awalnya adalah membedakan pecahan uang.'],
    en: [
      'Understand',
      'What is hard for a child to recognise? For MUSA, I started with telling banknotes apart.',
    ],
    project: 'MUSA',
  },
  {
    id: [
      'Rancang',
      'Satu kartu KOMPAK mewakili satu kebutuhan. Gambar membantu anak memilih, rekaman orang tua menyuarakan pilihannya.',
    ],
    en: [
      'Design',
      'One KOMPAK card represents one need. Pictures help a child choose and a parent’s recording voices that choice.',
    ],
    project: 'KOMPAK',
  },
  {
    id: [
      'Bangun',
      'Di KOMPAK, data dan rekaman disimpan di perangkat supaya percakapan tetap bisa berlangsung tanpa internet.',
    ],
    en: [
      'Build',
      'KOMPAK stores data and recordings on the device so the conversation can continue offline.',
    ],
    project: 'KOMPAK',
  },
  {
    id: [
      'Uji',
      'Di KontribusiQ, saya bisa memeriksa skor dengan menghitung ulang tiga komponen. Coba ganti anggota di simulasi.',
    ],
    en: [
      'Test',
      'In KontribusiQ I can check a score by recalculating its three parts. Try switching members in the simulation.',
    ],
    project: 'KontribusiQ',
  },
  {
    id: [
      'Rilis',
      'MUSA dan KOMPAK sudah diserahkan ke klien. KontribusiQ punya demo web dan masih aktif dikembangkan.',
    ],
    en: [
      'Ship',
      'MUSA and KOMPAK shipped to clients. KontribusiQ has a live web demo and remains in active development.',
    ],
    project: 'KontribusiQ',
  },
] as const

export const contact = {
  email: 'sabilahmaddd@gmail.com',
  whatsapp: 'https://wa.me/6285137010239',
  instagram: 'https://www.instagram.com/sabilangit/',
  github: 'https://github.com/Sabilangit',
  linkedin: 'https://www.linkedin.com/in/sabil-ahmad-9a8113451',
}

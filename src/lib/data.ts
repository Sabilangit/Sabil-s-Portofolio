import type { asset } from '$app/paths';

type L = { en: string; id: string };
export type AssetPath = Parameters<typeof asset>[0];

export type ProjectImage = {
	src: AssetPath;
	alt: L;
	label?: L;
	width: number;
	height: number;
};

export type ProjectCaseStudy = {
	problem: L;
	approach: L;
	highlights: L[];
	outcome: L;
};

export type Project = {
	index: string;
	name: string;
	status: 'Shipped' | 'In progress';
	kind: L;
	description: L;
	role: L;
	tags: string[];
	source: string;
	demo?: string;
	/** Real assets taken from the project's own repository / live demo. */
	image: ProjectImage;
	detail?: ProjectImage;
	gallery?: ProjectImage[];
	caseStudy: ProjectCaseStudy;
	layout: 'wide' | 'offset' | 'full';
};

export const projects: Project[] = [
	{
		index: '01',
		name: 'KontribusiQ',
		status: 'In progress',
		kind: { en: 'Web app · In active development', id: 'Aplikasi web · Sedang dikembangkan' },
		description: {
			en: 'A group assignment web app that tracks member progress and peer reviews, so no one carries the team alone.',
			id: 'Aplikasi web tugas kelompok yang mencatat progres anggota dan penilaian sejawat, agar tidak ada yang menanggung tim sendirian.'
		},
		role: { en: 'Sole developer', id: 'Pengembang tunggal' },
		tags: ['HTML', 'CSS', 'JavaScript', 'Express', 'Firestore', 'Cloudinary', 'Docker'],
		source: 'https://github.com/Sabilangit/KontribusiQ',
		demo: 'https://kontribusi-q.vercel.app',
		image: {
			src: 'projects/kontribusiq-showcase.jpg',
			alt: {
				en: 'KontribusiQ web app showcase featuring weighted 40/20/40 contribution reports and PDF/Excel export',
				id: 'Tampilan aplikasi web KontribusiQ menampilkan laporan kontribusi 40/20/40 berbobot serta ekspor PDF dan Excel'
			},
			width: 1024,
			height: 576
		},
		caseStudy: {
			problem: {
				en: 'In university group assignments, uneven effort is difficult to document objectively — active members carry the workload while lecturers only see names listed on the final cover.',
				id: 'Pada tugas kelompok perkuliahan, ketimpangan kontribusi sulit dibuktikan secara objektif — anggota aktif menanggung beban kerja sementara dosen hanya melihat daftar nama di halaman sampul.'
			},
			approach: {
				en: 'Built a full-stack web application that pairs weighted task assignments with proof-backed progress logs, anonymous peer reviews, and an explainable 40/20/40 score recommendation.',
				id: 'Membangun aplikasi web full-stack yang menggabungkan pembagian tugas berbobot, catatan progres beserta bukti, penilaian rekan anonim, dan rekomendasi skor transparan 40/20/40.'
			},
			highlights: [
				{
					en: 'Transparent 40/20/40 scoring model (40% weighted tasks, 20% timeliness, 40% anonymous peer review).',
					id: 'Model skor transparan 40/20/40 (40% tugas berbobot, 20% ketepatan waktu, 40% penilaian rekan anonim).'
				},
				{
					en: 'Exportable PDF and Excel contribution reports so lecturers can review evidence while retaining final grading control.',
					id: 'Laporan kontribusi dapat diunduh dalam format PDF dan Excel agar dosen bisa meninjau bukti sambil tetap memegang keputusan nilai akhir.'
				},
				{
					en: 'Built end-to-end with Express, Firestore, Cloudinary media proofs, and Dockerized deployment.',
					id: 'Dikembangkan menyeluruh dengan Express, Firestore, bukti media Cloudinary, dan deployment berbasis Docker.'
				}
			],
			outcome: {
				en: 'Live demo deployed online and actively refined with focus on clear contribution reporting for students, team leads, and lecturers.',
				id: 'Demo live sudah online dan terus disempurnakan dengan fokus pada laporan kontribusi yang jelas bagi mahasiswa, ketua kelompok, dan dosen.'
			}
		},
		layout: 'full'
	},
	{
		index: '02',
		name: 'MUSA',
		status: 'Shipped',
		kind: { en: 'Android app · Shipped to client', id: 'Aplikasi Android · Diserahkan ke klien' },
		description: {
			en: 'An Android app that helps children with special needs learn Rupiah denominations using clear visual cards and audio cues.',
			id: 'Aplikasi Android yang membantu anak berkebutuhan khusus mengenal pecahan Rupiah lewat kartu visual yang jelas dan petunjuk suara.'
		},
		role: { en: 'Implementation, UI design, audio integration', id: 'Implementasi, desain UI, integrasi audio' },
		tags: ['Flutter', 'Dart', 'Material 3', 'audioplayers', 'Android'],
		source: 'https://github.com/Sabilangit/MUSA',
		image: {
			src: 'projects/musa-showcase.jpg',
			alt: {
				en: 'MUSA app showcase featuring the Rp5.000 voice-assisted transaction screen and three learning modes',
				id: 'Tampilan aplikasi MUSA menampilkan layar transaksi suara Rp5.000 dan tiga mode belajar'
			},
			width: 1024,
			height: 576
		},
		caseStudy: {
			problem: {
				en: 'Children with special needs often face barriers recognizing Rupiah coin and banknote values and expressing payment amounts independently during real-world transactions.',
				id: 'Anak berkebutuhan khusus sering mengalami hambatan dalam mengenali nominal uang koin maupun kertas Rupiah serta menyampaikan jumlah pembayaran secara mandiri saat bertransaksi.'
			},
			approach: {
				en: 'Designed a calm, low-clutter Android interface organized into three focused modes — Mengenal Uang, Transaksi Uang, and Minta Uang — pairing large visuals with instant voice playback.',
				id: 'Merancang antarmuka Android yang tenang dan minim gangguan dalam tiga mode terfokus — Mengenal Uang, Transaksi Uang, dan Minta Uang — memadukan visual besar dengan pemutaran suara langsung.'
			},
			highlights: [
				{
					en: 'Covers 9 Rupiah coin and banknote denominations from Rp500 to Rp100.000 with interactive spoken cues.',
					id: 'Mencakup 9 nominal uang koin dan kertas dari Rp500 hingga Rp100.000 lengkap dengan audio interaktif.'
				},
				{
					en: 'One-tap spoken transaction phrases so children can communicate directly when buying items.',
					id: 'Kalimat suara sekali ketuk agar anak dapat berkomunikasi langsung saat hendak membeli sesuatu.'
				},
				{
					en: 'Built with Material 3 components and reliable local audio playback tailored for everyday accessibility.',
					id: 'Dibangun dengan komponen Material 3 dan pemutaran audio lokal yang andal untuk aksesibilitas sehari-hari.'
				}
			],
			outcome: {
				en: 'Completed and handed over directly to the client as an accessible Android learning and transaction companion.',
				id: 'Selesai dibangun dan diserahkan langsung ke klien sebagai aplikasi bantu belajar dan transaksi Android yang aksesibel.'
			}
		},
		layout: 'wide'
	},
	{
		index: '03',
		name: 'KOMPAK',
		status: 'Shipped',
		kind: { en: 'Offline Android app · Shipped to client', id: 'Aplikasi Android offline · Diserahkan ke klien' },
		description: {
			en: 'An offline Android app that helps children express everyday needs through illustrated cards and recorded voice.',
			id: 'Aplikasi Android offline yang membantu anak menyampaikan kebutuhan sehari-hari lewat kartu bergambar dan suara rekaman.'
		},
		role: { en: 'Full implementation, UI design, audio and camera integration', id: 'Implementasi penuh, desain UI, integrasi audio dan kamera' },
		tags: ['Flutter', 'SQLite', 'sqflite', 'record', 'image_cropper'],
		source: 'https://github.com/Sabilangit/Kompak',
		image: {
			src: 'projects/kompak-showcase.jpg',
			alt: {
				en: 'KOMPAK app showcase featuring illustrated daily need cards and parent-recorded voice communication',
				id: 'Tampilan aplikasi KOMPAK menampilkan kartu kebutuhan harian bergambar dan komunikasi suara rekaman orang tua'
			},
			width: 1024,
			height: 576
		},
		caseStudy: {
			problem: {
				en: 'Children who struggle with verbal expression need an immediate, familiar communication aid at home that works reliably without depending on internet connectivity.',
				id: 'Anak yang kesulitan berkomunikasi secara verbal membutuhkan alat bantu yang cepat dan akrab di rumah, serta selalu bisa digunakan tanpa bergantung pada koneksi internet.'
			},
			approach: {
				en: 'Created an offline-first Android AAC app structured around 8 daily need categories with large visual cards, parent-recorded voice clips, and a PIN-protected Parent Area for customization.',
				id: 'Membuat aplikasi AAC Android offline-first berisi 8 kategori kebutuhan harian dengan kartu gambar besar, rekaman suara orang tua, serta Area Orang Tua ber-PIN untuk kustomisasi.'
			},
			highlights: [
				{
					en: '8 everyday categories (eating, drinking, bathing, toilet, playing, shopping, sick, studying) accessible in one tap.',
					id: '8 kategori harian (makan, minum, mandi, toilet, bermain, belanja, sakit, dan belajar) yang bisa dipilih sekali sentuh.'
				},
				{
					en: 'PIN-locked Parent Area allowing parents to add their own photos (with cropping) and record personal voice prompts directly on the device.',
					id: 'Area Orang Tua ber-PIN agar orang tua dapat menambah foto sendiri (dengan crop) dan merekam suara langsung di perangkat.'
				},
				{
					en: '100% offline local persistence using SQLite so cards and recordings stay fast and private.',
					id: 'Penyimpanan lokal 100% offline menggunakan SQLite agar kartu dan rekaman tetap cepat serta terjaga privasinya.'
				}
			],
			outcome: {
				en: 'Delivered to the client as a complete offline Android communication tool ready for daily family use.',
				id: 'Diserahkan ke klien sebagai aplikasi komunikasi Android offline yang siap digunakan dalam keseharian keluarga.'
			}
		},
		layout: 'offset'
	}
];

/** Capabilities, grouped by what they are used for — each tied to real projects. */
export const toolkit = [
	{
		label: { en: 'Mobile', id: 'Mobile' },
		note: { en: 'Accessible, offline-capable Android apps.', id: 'Aplikasi Android yang aksesibel dan bisa offline.' },
		items: ['Flutter', 'Dart', 'Material 3', 'SQLite', 'audioplayers'],
		usedIn: ['MUSA', 'KOMPAK']
	},
	{
		label: { en: 'Frontend', id: 'Frontend' },
		note: { en: 'Plain, fast interfaces without heavy frameworks.', id: 'Antarmuka sederhana dan cepat tanpa framework berat.' },
		items: ['HTML', 'CSS', 'JavaScript'],
		usedIn: ['KontribusiQ']
	},
	{
		label: { en: 'Backend', id: 'Backend' },
		note: { en: 'APIs, data and auth for real users.', id: 'API, data, dan autentikasi untuk pengguna nyata.' },
		items: ['Node.js', 'Express', 'Firestore', 'bcrypt', 'Docker'],
		usedIn: ['KontribusiQ']
	},
	{
		label: { en: 'Workflow', id: 'Alur kerja' },
		note: { en: 'Versioning, media and deployment.', id: 'Versi, media, dan deployment.' },
		items: ['Git', 'GitHub', 'Cloudinary', 'Vercel', 'Firebase'],
		usedIn: []
	}
];

export const processSteps = [
	{ en: ['Understand', 'Clarify the user, blocker, and useful outcome.'], id: ['Pahami', 'Perjelas pengguna, hambatan, dan hasil yang berguna.'] },
	{ en: ['Design', 'Map screens, data, and accessible interactions.'], id: ['Rancang', 'Petakan layar, data, dan interaksi yang aksesibel.'] },
	{ en: ['Build', 'Implement the smallest complete, verifiable version.'], id: ['Bangun', 'Implementasikan versi terkecil yang lengkap dan bisa diverifikasi.'] },
	{ en: ['Test', 'Check edge cases, failures, and real usage.'], id: ['Uji', 'Periksa kasus tepi, kegagalan, dan penggunaan nyata.'] },
	{ en: ['Ship', 'Document, deliver, and improve from feedback.'], id: ['Rilis', 'Dokumentasikan, serahkan, dan perbaiki dari masukan.'] }
] as const;

/**
 * Journey — milestones taken from the portfolio's own content.
 * Deliberately undated: no dates exist in the source material.
 */
export const journey = [
	{
		tag: { en: 'Foundation', id: 'Fondasi' },
		title: { en: 'Information Technology at UIN Antasari', id: 'Teknologi Informasi di UIN Antasari' },
		body: { en: 'Studying IT in Banjarbaru, South Kalimantan — the base for everything below.', id: 'Belajar TI di Banjarbaru, Kalimantan Selatan — dasar dari semua yang ada di bawah.' }
	},
	{
		tag: { en: 'Shipped', id: 'Rilis' },
		title: { en: 'MUSA delivered to a client', id: 'MUSA diserahkan ke klien' },
		body: { en: 'First Android app with a real client, built for children with special needs. Accessibility from day one.', id: 'Aplikasi Android pertama untuk klien nyata, dibuat untuk anak berkebutuhan khusus. Aksesibilitas sejak hari pertama.' }
	},
	{
		tag: { en: 'Shipped', id: 'Rilis' },
		title: { en: 'KOMPAK delivered to a client', id: 'KOMPAK diserahkan ke klien' },
		body: { en: 'Fully offline communication app — SQLite storage, voice recording and camera integration.', id: 'Aplikasi komunikasi offline penuh — penyimpanan SQLite, rekam suara, dan integrasi kamera.' }
	},
	{
		tag: { en: 'Building', id: 'Membangun' },
		title: { en: 'KontribusiQ, as sole developer', id: 'KontribusiQ, sebagai pengembang tunggal' },
		body: { en: 'A Node.js web app with Express, Firestore, Cloudinary and Docker. Live demo online, still in progress.', id: 'Aplikasi web Node.js dengan Express, Firestore, Cloudinary, dan Docker. Demo live sudah online, masih dikembangkan.' }
	},
	{
		tag: { en: 'Now learning', id: 'Sedang belajar' },
		title: { en: 'Backend security patterns & testing', id: 'Pola keamanan backend & pengujian' },
		body: { en: 'Making what I build harder to break and easier to trust.', id: 'Membuat yang saya bangun lebih sulit rusak dan lebih mudah dipercaya.' }
	}
];

export const contact = {
	email: 'sabilahmadd@gmail.com',
	github: 'https://github.com/Sabilangit',
	linkedin: 'https://www.linkedin.com/in/sabil-ahmad-9a8113451'
};

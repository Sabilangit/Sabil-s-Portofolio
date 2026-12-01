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
		kind: { en: 'Web app · In active development', id: 'Aplikasi web · Aktif dikembangkan' },
		description: {
			en: 'A group assignment web app that tracks member progress and peer reviews, so no one carries the team alone.',
			id: 'Aplikasi web tugas kelompok untuk memantau progres anggota dan penilaian rekan secara objektif, agar beban kerja tidak menumpuk di satu orang.'
		},
		role: { en: 'Sole developer', id: 'Solo developer' },
		tags: ['HTML', 'CSS', 'JavaScript', 'Express', 'Firestore', 'Cloudinary', 'Docker'],
		source: 'https://github.com/Sabilangit/KontribusiQ',
		demo: 'https://kontribusi-q.vercel.app',
		image: {
			src: 'projects/kontribusiq-showcase.jpg',
			alt: {
				en: 'KontribusiQ web app showcase featuring weighted 40/20/40 contribution reports and PDF/Excel export',
				id: 'Pratinjau aplikasi web KontribusiQ yang menampilkan laporan kontribusi 40/20/40 berbobot serta ekspor PDF dan Excel'
			},
			width: 1024,
			height: 576
		},
		caseStudy: {
			problem: {
				en: 'In university group assignments, uneven effort is difficult to document objectively — active members carry the workload while lecturers only see names listed on the final cover.',
				id: 'Di tugas kelompok kuliah, ketimpangan kontribusi sering sulit dibuktikan secara objektif — anggota yang aktif menanggung beban kerja, sementara dosen hanya melihat daftar nama di halaman cover.'
			},
			approach: {
				en: 'Built a full-stack web application that pairs weighted task assignments with proof-backed progress logs, anonymous peer reviews, and an explainable 40/20/40 score recommendation.',
				id: 'Membangun aplikasi web full-stack yang memadukan pembagian tugas berbobot, catatan progres lengkap dengan bukti, penilaian rekan anonim, dan rekomendasi skor 40/20/40 yang transparan.'
			},
			highlights: [
				{
					en: 'Transparent 40/20/40 scoring model (40% weighted tasks, 20% timeliness, 40% anonymous peer review).',
					id: 'Skema penilaian transparan 40/20/40 (40% tugas berbobot, 20% ketepatan waktu, 40% penilaian rekan anonim).'
				},
				{
					en: 'Exportable PDF and Excel contribution reports so lecturers can review evidence while retaining final grading control.',
					id: 'Laporan kontribusi bisa diunduh dalam format PDF dan Excel agar dosen mudah meninjau bukti sambil tetap memegang keputusan nilai akhir.'
				},
				{
					en: 'Built end-to-end with Express, Firestore, Cloudinary media proofs, and Dockerized deployment.',
					id: 'Dikembangkan dari frontend hingga backend dengan Express, Firestore, upload bukti lewat Cloudinary, dan deployment berbasis Docker.'
				}
			],
			outcome: {
				en: 'Live demo deployed online and actively refined with focus on clear contribution reporting for students, team leads, and lecturers.',
				id: 'Live demo sudah online dan terus disempurnakan agar laporan kontribusi makin jelas untuk mahasiswa, ketua kelompok, dan dosen.'
			}
		},
		layout: 'full'
	},
	{
		index: '02',
		name: 'MUSA',
		status: 'Shipped',
		kind: { en: 'Android app · Shipped to client', id: 'Aplikasi Android · Selesai untuk klien' },
		description: {
			en: 'An Android app that helps children with special needs learn Rupiah denominations using clear visual cards and audio cues.',
			id: 'Aplikasi Android untuk membantu anak berkebutuhan khusus mengenal pecahan Rupiah lewat kartu visual yang jelas dan panduan suara.'
		},
		role: { en: 'Implementation, UI design, audio integration', id: 'Implementasi, desain UI, integrasi audio' },
		tags: ['Flutter', 'Dart', 'Material 3', 'audioplayers', 'Android'],
		source: 'https://github.com/Sabilangit/MUSA',
		image: {
			src: 'projects/musa-showcase.jpg',
			alt: {
				en: 'MUSA app showcase featuring the Rp5.000 voice-assisted transaction screen and three learning modes',
				id: 'Pratinjau aplikasi MUSA yang menampilkan layar transaksi suara Rp5.000 dan tiga mode belajar'
			},
			width: 1024,
			height: 576
		},
		caseStudy: {
			problem: {
				en: 'Children with special needs often face barriers recognizing Rupiah coin and banknote values and expressing payment amounts independently during real-world transactions.',
				id: 'Anak berkebutuhan khusus sering mengalami kesulitan saat mengenali pecahan uang koin maupun kertas Rupiah, serta saat menyebutkan nominal pembayaran secara mandiri di kehidupan sehari-hari.'
			},
			approach: {
				en: 'Designed a calm, low-clutter Android interface organized into three focused modes — Mengenal Uang, Transaksi Uang, and Minta Uang — pairing large visuals with instant voice playback.',
				id: 'Merancang antarmuka Android yang tenang dan tidak ramai dalam tiga mode terfokus — Mengenal Uang, Transaksi Uang, dan Minta Uang — dengan visual besar serta pemutaran suara langsung.'
			},
			highlights: [
				{
					en: 'Covers 9 Rupiah coin and banknote denominations from Rp500 to Rp100.000 with interactive spoken cues.',
					id: 'Mencakup 9 nominal uang koin dan kertas dari Rp500 sampai Rp100.000 dengan audio interaktif.'
				},
				{
					en: 'One-tap spoken transaction phrases so children can communicate directly when buying items.',
					id: 'Kalimat suara sekali ketuk sehingga anak bisa langsung menyampaikan nominal saat bertransaksi.'
				},
				{
					en: 'Built with Material 3 components and reliable local audio playback tailored for everyday accessibility.',
					id: 'Dibangun memakai komponen Material 3 dan pemutaran audio lokal yang stabil untuk pemakaian sehari-hari.'
				}
			],
			outcome: {
				en: 'Completed and handed over directly to the client as an accessible Android learning and transaction companion.',
				id: 'Selesai dikerjakan dan diserahkan ke klien sebagai aplikasi bantu belajar serta transaksi Android yang ramah pengguna.'
			}
		},
		layout: 'wide'
	},
	{
		index: '03',
		name: 'KOMPAK',
		status: 'Shipped',
		kind: { en: 'Offline Android app · Shipped to client', id: 'Aplikasi Android offline · Selesai untuk klien' },
		description: {
			en: 'An offline Android app that helps children express everyday needs through illustrated cards and recorded voice.',
			id: 'Aplikasi Android offline untuk membantu anak menyampaikan kebutuhan sehari-hari lewat kartu bergambar dan rekaman suara orang tua.'
		},
		role: { en: 'Full implementation, UI design, audio and camera integration', id: 'Implementasi penuh, desain UI, integrasi audio & kamera' },
		tags: ['Flutter', 'SQLite', 'sqflite', 'record', 'image_cropper'],
		source: 'https://github.com/Sabilangit/Kompak',
		image: {
			src: 'projects/kompak-showcase.jpg',
			alt: {
				en: 'KOMPAK app showcase featuring illustrated daily need cards and parent-recorded voice communication',
				id: 'Pratinjau aplikasi KOMPAK yang menampilkan kartu kebutuhan harian bergambar dan rekaman suara orang tua'
			},
			width: 1024,
			height: 576
		},
		caseStudy: {
			problem: {
				en: 'Children who struggle with verbal expression need an immediate, familiar communication aid at home that works reliably without depending on internet connectivity.',
				id: 'Anak yang kesulitan berkomunikasi secara verbal membutuhkan alat bantu yang cepat, akrab dipakai di rumah, dan tetap bisa berjalan tanpa koneksi internet.'
			},
			approach: {
				en: 'Created an offline-first Android AAC app structured around 8 daily need categories with large visual cards, parent-recorded voice clips, and a PIN-protected Parent Area for customization.',
				id: 'Membuat aplikasi AAC Android offline-first dengan 8 kategori kebutuhan harian, kartu gambar besar, rekaman suara orang tua, serta Area Orang Tua ber-PIN untuk penyesuaian konten.'
			},
			highlights: [
				{
					en: '8 everyday categories (eating, drinking, bathing, toilet, playing, shopping, sick, studying) accessible in one tap.',
					id: '8 kategori harian (makan, minum, mandi, toilet, bermain, belanja, sakit, dan belajar) yang bisa dipilih dalam sekali sentuh.'
				},
				{
					en: 'PIN-locked Parent Area allowing parents to add their own photos (with cropping) and record personal voice prompts directly on the device.',
					id: 'Area Orang Tua ber-PIN agar orang tua bisa menambahkan foto sendiri (lengkap dengan crop) dan merekam suara langsung di HP.'
				},
				{
					en: '100% offline local persistence using SQLite so cards and recordings stay fast and private.',
					id: 'Penyimpanan lokal 100% offline berbasis SQLite supaya kartu dan rekaman tetap cepat dibuka dan terjaga privasinya.'
				}
			],
			outcome: {
				en: 'Delivered to the client as a complete offline Android communication tool ready for daily family use.',
				id: 'Diserahkan ke klien sebagai aplikasi komunikasi Android offline yang siap dipakai sehari-hari di rumah.'
			}
		},
		layout: 'offset'
	}
];

export type ToolkitItem = {
	name: string;
	icon: AssetPath;
	invertDark?: boolean;
	brightenDark?: boolean;
};

export type ToolkitGroup = {
	label: L;
	note: L;
	items: ToolkitItem[];
	usedIn: string[];
};

/** Capabilities, grouped by what they are used for — each tied to real projects. */
export const toolkit: ToolkitGroup[] = [
	{
		label: { en: 'Mobile', id: 'Mobile' },
		note: { en: 'Accessible, offline-capable Android apps.', id: 'Aplikasi Android yang mudah diakses dan bisa berjalan offline.' },
		items: [
			{ name: 'Flutter', icon: 'icons/flutter.svg' },
			{ name: 'Dart', icon: 'icons/dart.svg' },
			{ name: 'Material 3', icon: 'icons/material3.svg' },
			{ name: 'SQLite', icon: 'icons/sqlite.svg' }
		],
		usedIn: ['MUSA', 'KOMPAK']
	},
	{
		label: { en: 'Frontend', id: 'Frontend' },
		note: { en: 'Plain, fast interfaces without heavy frameworks.', id: 'Antarmuka yang ringan dan cepat tanpa kerumitan berlebih.' },
		items: [
			{ name: 'HTML', icon: 'icons/html.svg' },
			{ name: 'CSS', icon: 'icons/css.svg' },
			{ name: 'JavaScript', icon: 'icons/javascript.svg' }
		],
		usedIn: ['KontribusiQ']
	},
	{
		label: { en: 'Backend', id: 'Backend' },
		note: { en: 'APIs, data and auth for real users.', id: 'API, database, dan autentikasi untuk kebutuhan pengguna nyata.' },
		items: [
			{ name: 'Node.js', icon: 'icons/nodejs.svg' },
			{ name: 'Express', icon: 'icons/express.svg', invertDark: true },
			{ name: 'Firestore', icon: 'icons/firestore.svg' },
			{ name: 'Docker', icon: 'icons/docker.svg' }
		],
		usedIn: ['KontribusiQ']
	},
	{
		label: { en: 'Workflow', id: 'Workflow' },
		note: { en: 'Versioning, media and deployment.', id: 'Kontrol versi, manajemen media, dan deployment.' },
		items: [
			{ name: 'Git', icon: 'icons/git.svg' },
			{ name: 'GitHub', icon: 'icons/github.svg', invertDark: true },
			{ name: 'Cloudinary', icon: 'icons/cloudinary.svg', brightenDark: true },
			{ name: 'Vercel', icon: 'icons/vercel.svg', invertDark: true },
			{ name: 'Firebase', icon: 'icons/firebase.svg' }
		],
		usedIn: []
	}
];

export const processSteps = [
	{ en: ['Understand', 'Clarify the user, blocker, and useful outcome.'], id: ['Understand', 'Memahami kebutuhan pengguna, masalah utama, dan target yang ingin dicapai.'] },
	{ en: ['Design', 'Map screens, data, and accessible interactions.'], id: ['Design', 'Menyusun alur layar, struktur data, dan interaksi yang mudah dipahami.'] },
	{ en: ['Build', 'Implement the smallest complete, verifiable version.'], id: ['Build', 'Membangun versi inti terlebih dulu agar cepat rapi dan bisa langsung diuji.'] },
	{ en: ['Test', 'Check edge cases, failures, and real usage.'], id: ['Test', 'Mengecek skenario pinggiran, potensi bug, dan pemakaian di kondisi nyata.'] },
	{ en: ['Ship', 'Document, deliver, and improve from feedback.'], id: ['Ship', 'Merapikan dokumentasi, menyerahkan hasil, lalu menyempurnakannya dari masukan.'] }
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

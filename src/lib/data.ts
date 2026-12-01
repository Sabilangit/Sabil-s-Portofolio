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
		title: { en: 'Information Technology at UIN Antasari Banjarmasin', id: 'Teknologi Informasi di UIN Antasari Banjarmasin' },
		body: { en: 'Studying IT in Banjarmasin, South Kalimantan — the base for everything below.', id: 'Belajar TI di Banjarmasin, Kalimantan Selatan — dasar dari semua yang ada di bawah.' }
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

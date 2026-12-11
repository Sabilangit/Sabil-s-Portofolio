export type LocalizedText = { en: string; id: string };

export type BlueprintNode = {
	step: string;
	layer: LocalizedText;
	title: LocalizedText;
	detail: LocalizedText;
	chips: string[];
};

export type ProjectBlueprint = {
	code: string;
	platformBadge: LocalizedText;
	chromeLabel: string;
	chromeKind: 'browser' | 'mobile';
	summaryMetric: LocalizedText;
	nodes: [BlueprintNode, BlueprintNode, BlueprintNode];
};

export const projectBlueprints: Record<string, ProjectBlueprint> = {
	'01': {
		code: 'ARCH // 01',
		platformBadge: { en: 'Web App · Full-Stack', id: 'Aplikasi Web · Full-Stack' },
		chromeLabel: 'kontribusi-q.vercel.app',
		chromeKind: 'browser',
		summaryMetric: { en: '40/20/40 Scoring · PDF/Excel', id: 'Skor 40/20/40 · PDF/Excel' },
		nodes: [
			{
				step: '01',
				layer: { en: 'Client UI', id: 'Antarmuka' },
				title: { en: 'Weighted Task Workspace', id: 'Ruang Tugas Berbobot' },
				detail: {
					en: 'Proof-backed progress logs & anonymous peer reviews',
					id: 'Catatan progres berbukti & penilaian rekan anonim'
				},
				chips: ['HTML', 'CSS', 'JavaScript']
			},
			{
				step: '02',
				layer: { en: 'Core Engine', id: 'Mesin Inti' },
				title: { en: '40 / 20 / 40 Scoring', id: 'Model Skor 40 / 20 / 40' },
				detail: {
					en: '40% tasks · 20% timeliness · 40% peer review',
					id: '40% tugas · 20% ketepatan waktu · 40% rekan'
				},
				chips: ['Express', 'Docker']
			},
			{
				step: '03',
				layer: { en: 'Data & Export', id: 'Data & Ekspor' },
				title: { en: 'Evidence & Reports', id: 'Bukti & Laporan' },
				detail: {
					en: 'Media proof storage & exportable PDF / Excel',
					id: 'Penyimpanan bukti media & ekspor PDF / Excel'
				},
				chips: ['Firestore', 'Cloudinary']
			}
		]
	},
	'02': {
		code: 'ARCH // 02',
		platformBadge: { en: 'Android · Flutter', id: 'Android · Flutter' },
		chromeLabel: 'MUSA · Material 3',
		chromeKind: 'mobile',
		summaryMetric: { en: '3 Modes · 9 Rupiah Units', id: '3 Mode · 9 Pecahan Rupiah' },
		nodes: [
			{
				step: '01',
				layer: { en: 'Accessible UI', id: 'UI Aksesibel' },
				title: { en: 'Calm Visual Cards', id: 'Kartu Visual Tenang' },
				detail: {
					en: 'Large low-clutter cards built for special-needs learners',
					id: 'Kartu besar tidak ramai untuk anak berkebutuhan khusus'
				},
				chips: ['Flutter', 'Material 3']
			},
			{
				step: '02',
				layer: { en: 'Learning Flow', id: 'Alur Belajar' },
				title: { en: '3 Focused Modes', id: '3 Mode Terfokus' },
				detail: {
					en: 'Mengenal, Transaksi & Minta across Rp500–Rp100.000',
					id: 'Mengenal, Transaksi & Minta untuk 9 pecahan Rupiah'
				},
				chips: ['Dart', '9 Nominals']
			},
			{
				step: '03',
				layer: { en: 'Voice Feedback', id: 'Panduan Suara' },
				title: { en: 'Instant Audio Cues', id: 'Audio Sekali Ketuk' },
				detail: {
					en: 'One-tap local spoken transaction phrases on Android',
					id: 'Kalimat transaksi suara lokal langsung di Android'
				},
				chips: ['audioplayers', 'Android']
			}
		]
	},
	'03': {
		code: 'ARCH // 03',
		platformBadge: { en: 'Offline Android · AAC', id: 'Android Offline · AAC' },
		chromeLabel: 'KOMPAK · Offline SQLite',
		chromeKind: 'mobile',
		summaryMetric: { en: '8 Categories · 100% Offline', id: '8 Kategori · 100% Offline' },
		nodes: [
			{
				step: '01',
				layer: { en: 'Daily AAC', id: 'AAC Harian' },
				title: { en: '8 Need Categories', id: '8 Kategori Kebutuhan' },
				detail: {
					en: 'One-tap illustrated cards for everyday communication',
					id: 'Kartu bergambar sekali sentuh untuk komunikasi harian'
				},
				chips: ['Flutter', 'AAC']
			},
			{
				step: '02',
				layer: { en: 'Customization', id: 'Kustomisasi' },
				title: { en: 'PIN Parent Area', id: 'Area Orang Tua Ber-PIN' },
				detail: {
					en: 'Add cropped family photos & personal voice prompts',
					id: 'Tambah foto keluarga (crop) & rekaman suara orang tua'
				},
				chips: ['image_cropper', 'record']
			},
			{
				step: '03',
				layer: { en: 'Local Storage', id: 'Penyimpanan Lokal' },
				title: { en: '100% Offline SQLite', id: '100% Offline SQLite' },
				detail: {
					en: 'Fast, private on-device persistence without internet',
					id: 'Penyimpanan cepat & privat di perangkat tanpa internet'
				},
				chips: ['SQLite', 'sqflite']
			}
		]
	}
};

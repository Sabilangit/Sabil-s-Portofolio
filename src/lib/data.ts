export type Project = {
	index: string;
	name: string;
	status: string;
	description: string;
	role: string;
	tags: string[];
	source: string;
	demo?: string;
	preview: 'musa' | 'kompak' | 'kontribusiq';
};

export const projects: Project[] = [
	{
		index: '01',
		name: 'MUSA',
		status: 'Shipped',
		description: 'An Android app that helps children with special needs learn Rupiah denominations using clear visual cards and audio cues.',
		role: 'Implementation, UI design, audio integration',
		tags: ['Flutter', 'Material 3', 'audioplayers', 'Android'],
		source: 'https://github.com/Sabilangit/MUSA',
		preview: 'musa'
	},
	{
		index: '02',
		name: 'KOMPAK',
		status: 'Shipped',
		description: 'An offline Android app that helps children express everyday needs through illustrated cards and recorded voice.',
		role: 'Full implementation, UI design, audio and camera integration',
		tags: ['Flutter', 'SQLite', 'sqflite', 'record', 'image_cropper'],
		source: 'https://github.com/Sabilangit/Kompak',
		preview: 'kompak'
	},
	{
		index: '03',
		name: 'KontribusiQ',
		status: 'In progress',
		description: 'A group assignment web app that tracks member progress and peer reviews, so no one carries the team alone.',
		role: 'Sole developer',
		tags: ['HTML', 'CSS', 'JavaScript', 'Express', 'Firestore', 'Docker'],
		source: 'https://github.com/Sabilangit/KontribusiQ',
		demo: 'https://kontribusi-q.vercel.app',
		preview: 'kontribusiq'
	}
];

export const toolkit = [
	{ label: 'Mobile', items: ['Flutter', 'Dart', 'Material 3', 'SQLite'] },
	{ label: 'Frontend', items: ['HTML', 'CSS', 'JavaScript'] },
	{ label: 'Backend', items: ['Node.js', 'Express', 'Firestore', 'Docker'] },
	{ label: 'Workflow', items: ['Git', 'GitHub', 'Cloudinary', 'Vercel'] }
];

export const processSteps = [
	['Understand', 'Clarify the user, blocker, and useful outcome.'],
	['Design', 'Map screens, data, and accessible interactions.'],
	['Build', 'Implement the smallest complete, verifiable version.'],
	['Test', 'Check edge cases, failures, and real usage.'],
	['Ship', 'Document, deliver, and improve from feedback.']
] as const;

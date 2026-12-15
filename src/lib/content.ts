export const publicNavigation = [
	{ label: 'About', href: '#about' },
	{ label: 'Portfolio', href: '#portfolio' },
	{ label: 'Social', href: '#social' },
	{ label: 'Resources', href: '#resources' }
] as const;

export const portfolioCategories = [
	{ label: 'Rigging', slug: 'rigging' },
	{ label: '3D Modeling', slug: 'modelado-3d' }
] as const;

export type ProjectCard = {
	id: string;
	title: string;
	slug: string;
	excerpt: string;
	coverUrl: string | null;
	category: { name: string; slug: string } | null;
};

export type PublicationCard = {
	id: string;
	title: string;
	description: string;
	platform: string;
	platform_label?: string;
	presentation: string;
	coverUrl: string | null;
	source_url: string | null;
	video_url: string | null;
};

export type ResourceCard = {
	id: string;
	title: string;
	description: string;
	category: { name: string; slug: string } | null;
	external_url: string | null;
	fileUrl: string | null;
	coverUrl: string | null;
};

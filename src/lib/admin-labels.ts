export const statusLabels: Record<string, string> = {
	draft: 'Draft',
	published: 'Published',
	archived: 'Archived'
};

export const visibilityLabels: Record<string, string> = {
	public: 'Public',
	private: 'Admin only',
	protected: 'Protected'
};

export const platformLabels: Record<string, string> = {
	instagram: 'Instagram',
	facebook: 'Facebook',
	artstation: 'ArtStation',
	youtube: 'YouTube',
	threads: 'Threads',
	linkedin: 'LinkedIn',
	other: 'Other'
};

export function statusLabel(status: string): string {
	return statusLabels[status] ?? status;
}

export function platformLabel(platform: string, custom?: string | null): string {
	return custom || platformLabels[platform] || platform;
}

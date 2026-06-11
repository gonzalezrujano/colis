export type PostType = 'image' | 'video' | 'carousel';

export interface Post {
	id: string;
	type: PostType;
	url: string;
	urls?: string[]; // carousel: lista de URLs
	caption?: string;
	order: number;
}

export interface Highlight {
	id: string;
	name: string;
	cover_url?: string;
}

export interface Profile {
	account_name: string;
	username: string;
	bio?: string;
	profile_photo_url?: string;
	follower_count?: string;
	following_count?: number;
	post_count?: number;
	highlights: Highlight[];
	posts: Post[];
}

export function encodeProfile(profile: Profile): string {
	return btoa(unescape(encodeURIComponent(JSON.stringify(profile))));
}

export function decodeProfile(hash: string): Profile | null {
	try {
		return JSON.parse(decodeURIComponent(escape(atob(hash))));
	} catch {
		return null;
	}
}

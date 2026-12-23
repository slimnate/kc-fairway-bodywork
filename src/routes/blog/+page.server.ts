import type { PageServerLoad } from './$types';
import { listPublishedPosts } from '$lib/server/blog';

export const load: PageServerLoad = async () => {
	try {
		return { posts: await listPublishedPosts(), loadFailed: false };
	} catch (err) {
		console.error('[blog] list load failed', err);
		return { posts: [], loadFailed: true };
	}
};

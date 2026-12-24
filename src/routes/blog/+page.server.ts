import type { PageServerLoad } from './$types';
import { getAllPosts } from '$lib/blog/posts';

export const load: PageServerLoad = () => {
	return { posts: getAllPosts() };
};

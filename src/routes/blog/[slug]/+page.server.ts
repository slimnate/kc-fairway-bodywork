import type { PageServerLoad } from './$types';
import { error, redirect } from '@sveltejs/kit';
import { getPost, getRelatedPosts, renderPost } from '$lib/blog/posts';

export const load: PageServerLoad = ({ params }) => {
	const post = getPost(params.slug);
	if (!post) error(404, 'Post not found');

	// One clean address per post (fixes old links with capitals or extra slashes).
	if (params.slug !== post.slug) redirect(301, `/blog/${post.slug}`);

	const { content: _content, ...summary } = post; // eslint-disable-line @typescript-eslint/no-unused-vars
	return { post: summary, html: renderPost(post), related: getRelatedPosts(post) };
};

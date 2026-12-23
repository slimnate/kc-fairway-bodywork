import type { PageServerLoad } from './$types';
import { error, redirect } from '@sveltejs/kit';
import {
	cleanSlug,
	getPublishedPost,
	listPublishedPosts,
	resolveConvexImages,
	type BlogPostSummary
} from '$lib/server/blog';
import { renderMarkdown } from '$lib/server/markdown';

export const load: PageServerLoad = async ({ params }) => {
	const post = await getPublishedPost(params.slug);
	if (!post) error(404, 'Post not found');

	// One clean address per post (fixes the old "/blog//psoas-..." style links).
	if (params.slug !== post.slug) redirect(301, `/blog/${post.slug}`);

	const html = renderMarkdown(await resolveConvexImages(post.content));

	// Related posts: share a tag first, then newest. Never fail the page over this.
	let related: BlogPostSummary[] = [];
	try {
		const all = (await listPublishedPosts()).filter((p) => p.slug !== post.slug);
		const shared = (p: BlogPostSummary) => p.tags.filter((t) => post.tags.includes(t)).length;
		related = all
			.map((p, i) => ({ p, score: shared(p), i }))
			.sort((a, b) => b.score - a.score || a.i - b.i)
			.slice(0, 3)
			.map(({ p }) => p);
	} catch {
		related = [];
	}

	// Send the finished HTML, not the raw post text.
	const { content: _content, ...publicPost } = post; // eslint-disable-line @typescript-eslint/no-unused-vars
	return { post: publicPost, html, related, canonicalSlug: cleanSlug(post.slug) };
};

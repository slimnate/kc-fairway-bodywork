/**
 * Server-only blog data access. Every blog page, the sitemap, and related posts
 * read posts through these helpers, so slugs and errors are handled one way.
 */
import { error } from '@sveltejs/kit';
import { ConvexHttpClient } from 'convex/browser';
import { PUBLIC_CONVEX_URL } from '$env/static/public';
import { api } from '../../convex/_generated/api';

export type BlogAuthor = {
	firstName?: string;
	lastName?: string;
	profilePictureUrl?: string;
};

export type BlogPostSummary = {
	slug: string;
	title: string;
	excerpt?: string;
	tags: string[];
	featuredImageUrl?: string;
	publishedAt?: number;
	updatedAt?: number;
	author: BlogAuthor | null;
};

export type BlogPost = BlogPostSummary & { content: string };

/** Lowercase, trim, and strip leading/trailing slashes ("/psoas-x" -> "psoas-x"). */
export function cleanSlug(slug: string): string {
	return (slug ?? '')
		.trim()
		.replace(/^\/+|\/+$/g, '')
		.toLowerCase();
}

function convex(): ConvexHttpClient {
	return new ConvexHttpClient(PUBLIC_CONVEX_URL);
}

// eslint-disable-next-line @typescript-eslint/no-explicit-any
function toSummary(post: any): BlogPostSummary {
	return {
		slug: cleanSlug(post.slug),
		title: post.title,
		excerpt: post.excerpt ?? undefined,
		tags: Array.isArray(post.tags) ? post.tags.filter(Boolean) : [],
		featuredImageUrl: post.featuredImageUrl ?? undefined,
		publishedAt: post.publishedAt ?? undefined,
		updatedAt: post.updatedAt ?? undefined,
		// Only public author fields. Never send the author's email to the browser.
		author: post.author
			? {
					firstName: post.author.firstName ?? undefined,
					lastName: post.author.lastName ?? undefined,
					profilePictureUrl: post.author.profilePictureUrl ?? undefined
				}
			: null
	};
}

/** All published posts, newest first, with clean slugs. Throws 503 if Convex is unreachable. */
export async function listPublishedPosts(): Promise<BlogPostSummary[]> {
	let posts;
	try {
		posts = await convex().query(api.blog.getPublishedPosts, {});
	} catch (err) {
		console.error('[blog] listPublishedPosts failed', err);
		error(503, 'The blog is temporarily unavailable. Please try again in a few minutes.');
	}
	const seen = new Set<string>();
	return (posts ?? [])
		.map(toSummary)
		.filter((p: BlogPostSummary) => p.slug && !seen.has(p.slug) && seen.add(p.slug));
}

/**
 * One published post by slug, or null. Tries the slug as given, the cleaned slug,
 * and the cleaned slug with a leading "/" (one older post was saved that way).
 */
export async function getPublishedPost(slug: string): Promise<BlogPost | null> {
	const clean = cleanSlug(slug);
	if (!clean) return null;
	const candidates = [...new Set([slug, clean, `/${clean}`])];
	const client = convex();
	try {
		for (const candidate of candidates) {
			const post = await client.query(api.blog.getPostBySlug, { slug: candidate });
			if (post && post.status === 'published') {
				return { ...toSummary(post), content: post.content ?? '' };
			}
		}
	} catch (err) {
		console.error('[blog] getPublishedPost failed', { slug, err });
		error(503, 'The blog is temporarily unavailable. Please try again in a few minutes.');
	}
	return null;
}

/** Replace ![alt](convex:<storageId>) image references with real URLs. Never throws. */
export async function resolveConvexImages(markdown: string): Promise<string> {
	const ids = [...new Set([...markdown.matchAll(/\]\(convex:([^)\s]+)\)/g)].map((m) => m[1]))];
	if (ids.length === 0) return markdown;
	const client = convex();
	const results = await Promise.allSettled(
		// eslint-disable-next-line @typescript-eslint/no-explicit-any
		ids.map((id) => client.action(api.uploads.getPublicUrl, { id: id as any }))
	);
	let out = markdown;
	results.forEach((result, i) => {
		const url = result.status === 'fulfilled' ? result.value?.url : null;
		if (url) out = out.split(`](convex:${ids[i]})`).join(`](${url})`);
		else console.error('[blog] could not resolve image', ids[i]);
	});
	return out;
}

/**
 * Blog posts live as files in src/lib/blog/posts/ (one .md file per post).
 * The file name is the post's web address: posts/psoas-storage-of-all-stress.md
 * becomes /blog/psoas-storage-of-all-stress. Images go in static/img/blog/<post>/.
 *
 * Each file starts with a short header, then the post written in Markdown:
 *
 * ---
 * title: The post title
 * excerpt: One or two sentences for the blog list and Google.
 * tags: Golf, Low Back Pain
 * published: 2026-03-16
 * updated: 2026-03-16
 * cover: /img/blog/my-post/cover.jpg
 * author: Anthony Snell
 * ---
 * ## First heading
 * The post text...
 */
import { marked } from 'marked';

export type BlogPostSummary = {
	slug: string;
	title: string;
	excerpt: string;
	tags: string[];
	/** YYYY-MM-DD */
	published: string;
	/** YYYY-MM-DD */
	updated: string;
	cover: string;
	author: string;
};

export type BlogPost = BlogPostSummary & { content: string };

const files = import.meta.glob('/src/lib/blog/posts/*.md', {
	query: '?raw',
	import: 'default',
	eager: true
}) as Record<string, string>;

function parsePost(filePath: string, raw: string): BlogPost {
	const slug = filePath
		.split('/')
		.pop()!
		.replace(/\.md$/, '')
		.toLowerCase();
	const text = raw.replace(/\r\n/g, '\n');
	const header: Record<string, string> = {};
	let content = text;
	const match = text.match(/^---\n([\s\S]*?)\n---\n?/);
	if (match) {
		for (const line of match[1].split('\n')) {
			const at = line.indexOf(':');
			if (at > 0) header[line.slice(0, at).trim()] = line.slice(at + 1).trim();
		}
		content = text.slice(match[0].length);
	}
	return {
		slug,
		title: header.title || slug,
		excerpt: header.excerpt ?? '',
		tags: (header.tags ?? '')
			.split(',')
			.map((t) => t.trim())
			.filter(Boolean),
		published: header.published ?? '',
		updated: header.updated || header.published || '',
		cover: header.cover ?? '',
		author: header.author ?? '',
		content: content.trim()
	};
}

const allPosts: BlogPost[] = Object.entries(files)
	.map(([filePath, raw]) => parsePost(filePath, raw))
	.sort((a, b) => b.published.localeCompare(a.published));

function summary(post: BlogPost): BlogPostSummary {
	const { content: _content, ...rest } = post; // eslint-disable-line @typescript-eslint/no-unused-vars
	return rest;
}

/** Every post, newest first, without the post text. */
export function getAllPosts(): BlogPostSummary[] {
	return allPosts.map(summary);
}

/** One post by its web address, or null. */
export function getPost(slug: string): BlogPost | null {
	const clean = (slug ?? '').trim().replace(/^\/+|\/+$/g, '').toLowerCase();
	return allPosts.find((p) => p.slug === clean) ?? null;
}

/** Up to 3 other posts, sharing a tag first, then newest. */
export function getRelatedPosts(post: BlogPostSummary): BlogPostSummary[] {
	return allPosts
		.filter((p) => p.slug !== post.slug)
		.map((p, i) => ({ p, shared: p.tags.filter((t) => post.tags.includes(t)).length, i }))
		.sort((a, b) => b.shared - a.shared || a.i - b.i)
		.slice(0, 3)
		.map(({ p }) => summary(p));
}

/** The post text as HTML. Posts are written by us, so no extra cleaning is needed. */
export function renderPost(post: BlogPost): string {
	return marked.parse(post.content, { gfm: true, breaks: true, async: false }) as string;
}

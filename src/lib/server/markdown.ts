/**
 * Markdown -> safe HTML for blog posts, with no extra sanitizer package.
 * Raw HTML in a post is shown as text, and links/images only allow safe URL types.
 * (The old setup used sanitize-html, whose newer versions crash this server. See the fix notes.)
 */
import { Marked, type Tokens } from 'marked';

const SITE_ORIGIN = 'https://kcfairwaybodywork.com';

function escapeHtml(value: string): string {
	return value
		.replace(/&/g, '&amp;')
		.replace(/</g, '&lt;')
		.replace(/>/g, '&gt;')
		.replace(/"/g, '&quot;')
		.replace(/'/g, '&#39;');
}

/** Returns the URL if it is http(s), mailto, tel, or a site-relative path; otherwise null. */
function safeUrl(href: string | null | undefined): string | null {
	if (!href) return null;
	try {
		const url = new URL(href, SITE_ORIGIN);
		if (['http:', 'https:', 'mailto:', 'tel:'].includes(url.protocol)) return href;
	} catch {
		/* invalid URL */
	}
	return null;
}

function isExternal(href: string): boolean {
	try {
		const url = new URL(href, SITE_ORIGIN);
		return /^https?:$/.test(url.protocol) && !url.hostname.endsWith('kcfairwaybodywork.com');
	} catch {
		return false;
	}
}

const md = new Marked({
	gfm: true,
	breaks: true,
	async: false,
	renderer: {
		html(token: Tokens.HTML | Tokens.Tag) {
			return escapeHtml(token.text);
		},
		link(token: Tokens.Link) {
			const text = this.parser.parseInline(token.tokens);
			const href = safeUrl(token.href);
			if (!href) return text;
			const title = token.title ? ` title="${escapeHtml(token.title)}"` : '';
			const target = isExternal(href) ? ' target="_blank" rel="noopener noreferrer"' : '';
			return `<a href="${escapeHtml(href)}"${title}${target}>${text}</a>`;
		},
		image(token: Tokens.Image) {
			const src = safeUrl(token.href);
			if (!src) return escapeHtml(token.text ?? '');
			const title = token.title ? ` title="${escapeHtml(token.title)}"` : '';
			return `<img src="${escapeHtml(src)}" alt="${escapeHtml(token.text ?? '')}"${title} loading="lazy" decoding="async" />`;
		}
	}
});

export function renderMarkdown(markdown: string): string {
	try {
		return md.parse(markdown ?? '') as string;
	} catch (err) {
		console.error('[blog] markdown render failed', err);
		return `<p>${escapeHtml(markdown ?? '').replace(/\n/g, '<br />')}</p>`;
	}
}

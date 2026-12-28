<script lang="ts">
	import type { PageData } from './$types';
	import meta, { BOOKING_URL, ogImageUrl } from '$lib/data/meta';
	import SeoHead from '$lib/components/SeoHead.svelte';
	import JsonLd from '$lib/components/JsonLd.svelte';
	import { formatPostDate } from '$lib/blog/format';

	let { data }: { data: PageData } = $props();
	const post = $derived(data.post);
	const relatedPosts = $derived(data.related);

	const postUrl = $derived(`${meta.siteUrl}/blog/${post.slug}`);
	const imageUrl = $derived(post.cover ? `${meta.siteUrl}${post.cover}` : ogImageUrl);

	// Tells Google this page is a blog post, who wrote it and when.
	const articleJsonLd = $derived({
		'@context': 'https://schema.org',
		'@type': 'BlogPosting',
		headline: post.title,
		description: post.excerpt,
		image: imageUrl,
		datePublished: post.published,
		dateModified: post.updated || post.published,
		author: {
			'@type': 'Person',
			name: post.author || 'Anthony Snell',
			url: `${meta.siteUrl}/about`
		},
		publisher: {
			'@type': 'Organization',
			name: meta.name,
			logo: { '@type': 'ImageObject', url: `${meta.siteUrl}/img/logo.webp` }
		},
		mainEntityOfPage: postUrl,
		keywords: post.tags.join(', ')
	});
</script>

<SeoHead
	title="{post.title} | {meta.name}"
	description={post.excerpt || meta.description}
	ogImage={imageUrl}
	ogType="article"
/>
<JsonLd data={articleJsonLd} />

<article class="mx-auto w-full max-w-3xl px-2 pt-28 pb-12 text-left md:pt-32">
	<!-- Breadcrumb -->
	<nav aria-label="Breadcrumb" class="text-base-content/70 mb-6 text-sm">
		<a href="/blog" class="hover:text-secondary underline-offset-4 hover:underline">Blog</a>
		{#if post.tags[0]}
			<span class="mx-2" aria-hidden="true">/</span>
			<a
				href="/blog?tag={encodeURIComponent(post.tags[0])}"
				class="hover:text-secondary underline-offset-4 hover:underline">{post.tags[0]}</a
			>
		{/if}
	</nav>

	<!-- Title and details -->
	<header class="mb-8">
		<h1 class="text-secondary text-3xl leading-tight font-bold md:text-5xl md:leading-tight">
			{post.title}
		</h1>
		<div class="text-base-content/75 mt-5 flex flex-wrap items-center gap-x-3 gap-y-2 text-sm">
			<img
				src="/img/snelly.webp"
				alt=""
				width="40"
				height="40"
				loading="lazy"
				decoding="async"
				class="h-10 w-10 rounded-full object-cover"
			/>
			<a href="/about" class="text-base-content font-semibold underline-offset-4 hover:underline"
				>{post.author || 'Anthony Snell'}, LMT</a
			>
			{#if post.published}
				<span aria-hidden="true">·</span>
				<time datetime={post.published}>{formatPostDate(post.published)}</time>
			{/if}
			<span aria-hidden="true">·</span>
			<span>{post.readMinutes} min read</span>
		</div>
	</header>

	<!-- Cover photo -->
	{#if post.cover}
		<figure class="mb-10 overflow-hidden rounded-2xl">
			<img
				src={post.cover}
				alt={post.coverAlt || post.title}
				width="1200"
				height="675"
				fetchpriority="high"
				decoding="async"
				class="aspect-video w-full object-cover"
			/>
		</figure>
	{/if}

	<!-- Post text -->
	<div
		class="post-body prose prose-lg text-base-content prose-headings:text-secondary prose-headings:font-bold prose-h2:mt-12 prose-h2:mb-4 prose-h2:text-2xl md:prose-h2:text-3xl prose-h3:mt-8 prose-h3:text-xl prose-p:leading-relaxed prose-strong:text-base-content prose-a:text-secondary prose-a:underline-offset-4 prose-li:my-1 prose-li:marker:text-secondary prose-hr:border-base-content/20 max-w-none"
	>
		{@html data.html}
	</div>

	<!-- Tags -->
	{#if post.tags.length > 0}
		<div class="mt-10 flex flex-wrap gap-2">
			{#each post.tags as tag}
				<a
					href="/blog?tag={encodeURIComponent(tag)}"
					class="badge border-secondary/40 bg-base-100/60 text-base-content hover:border-secondary hover:text-secondary transition-all"
				>
					{tag}
				</a>
			{/each}
		</div>
	{/if}

	<!-- Booking card -->
	<aside
		class="border-secondary/40 bg-base-100/60 mt-14 rounded-2xl border p-8 text-center shadow-lg"
		aria-label="Book a session"
	>
		<h2 class="text-secondary text-2xl font-bold md:text-3xl">Ready to unlock motion?</h2>
		<p class="text-base-content/85 mx-auto mt-3 max-w-xl">
			Book a session at KC Fairway Bodywork in Midtown Kansas City. Bodywork for golfers, athletes
			and anyone who wants to move better and hurt less.
		</p>
		<div class="mt-6 flex flex-col items-center gap-4">
			<a
				href={BOOKING_URL}
				target="_blank"
				rel="noopener noreferrer"
				class="btn btn-secondary btn-lg btn-grow-hover rounded-full px-10 font-semibold shadow-lg"
				>Book a session</a
			>
			<a href="/golf" class="text-base-content/80 hover:text-secondary text-sm underline underline-offset-4"
				>See how I work with golfers</a
			>
		</div>
	</aside>
</article>

<!-- Related posts -->
{#if relatedPosts.length > 0}
	<section class="bg-blur px-2 pt-16 pb-12">
		<div class="mx-auto max-w-6xl">
			<h2 class="text-secondary mb-8 text-center text-2xl font-bold md:text-3xl">Keep reading</h2>
			<div class="grid gap-6 md:grid-cols-3">
				{#each relatedPosts as relatedPost}
					<a
						href="/blog/{relatedPost.slug}"
						class="card bg-base-100/70 group border-primary/20 hover:border-secondary h-full overflow-hidden border text-left shadow-lg transition-all hover:-translate-y-1 hover:shadow-xl"
					>
						<div class="card-body gap-2 p-5">
							{#if relatedPost.tags[0]}
								<span class="text-secondary text-xs font-semibold tracking-wide uppercase"
									>{relatedPost.tags[0]}</span
								>
							{/if}
							<h3 class="text-secondary line-clamp-2 text-lg leading-snug font-bold group-hover:underline">
								{relatedPost.title}
							</h3>
							<p class="text-base-content/60 mt-auto pt-2 text-xs">
								{relatedPost.readMinutes} min read
							</p>
						</div>
					</a>
				{/each}
			</div>
			<div class="pt-10 text-center">
				<a href="/blog" class="btn btn-primary shadow-lg transition-all hover:shadow-xl">
					Back to Blog
				</a>
			</div>
		</div>
	</section>
{/if}

<style>
	/* Long links wrap instead of making the page slide sideways on phones. */
	.post-body {
		overflow-wrap: anywhere;
	}

	/* A quote block ("> " in a post) shows as a takeaways box. */
	.post-body :global(blockquote) {
		font-style: normal;
		quotes: none;
		border-left: 4px solid var(--color-secondary);
		background: color-mix(in oklab, var(--color-base-100) 70%, transparent);
		border-radius: 0 0.75rem 0.75rem 0;
		padding: 0.75rem 1.25rem;
	}

	.post-body :global(blockquote p::before),
	.post-body :global(blockquote p::after) {
		content: none;
	}

	.post-body :global(img) {
		border-radius: 0.75rem;
		margin-inline: auto;
	}
</style>

<script lang="ts">
	import type { PageData } from './$types';
	import meta, { ogImageUrl } from '$lib/data/meta';
	import SeoHead from '$lib/components/SeoHead.svelte';
	import JsonLd from '$lib/components/JsonLd.svelte';

	let { data }: { data: PageData } = $props();

	const relatedPosts = $derived(data.related ?? []);

	const articleJsonLd = $derived({
		'@context': 'https://schema.org',
		'@type': 'BlogPosting',
		headline: data.post.title,
		description: data.post.excerpt ?? meta.description,
		image: data.post.featuredImageUrl ?? ogImageUrl,
		datePublished: data.post.publishedAt ? new Date(data.post.publishedAt).toISOString() : undefined,
		dateModified: data.post.updatedAt ? new Date(data.post.updatedAt).toISOString() : undefined,
		author: { '@type': 'Person', name: 'Anthony Snell, LMT' },
		publisher: { '@type': 'Organization', name: meta.name, url: meta.siteUrl },
		mainEntityOfPage: `${meta.siteUrl}/blog/${data.post.slug}`
	});

	function formatDate(timestamp: number | undefined) {
		if (!timestamp) return '';
		return new Date(timestamp).toLocaleDateString('en-US', {
			year: 'numeric',
			month: 'long',
			day: 'numeric',
			timeZone: 'America/Chicago'
		});
	}
</script>

<SeoHead
	title="{data.post.title} - {meta.title}"
	description={data.post.excerpt ?? meta.description}
	keywords={data.post.tags.join(', ')}
	ogImage={data.post.featuredImageUrl ?? ogImageUrl}
/>
<JsonLd data={articleJsonLd} />

<!-- Hero Section -->
	<section class="px-0 pt-32 md:px-6">
		<div class="bg-base-300/50 mx-auto max-w-6xl rounded-md border-1 px-4 md:px-8">
			<!-- Featured Image -->
			{#if data.post.featuredImageUrl}
				<div class="mb-8 overflow-hidden rounded-2xl">
					<img
						src={data.post.featuredImageUrl}
						alt={data.post.title}
						width="1200"
						height="630"
						fetchpriority="high"
						decoding="async"
						class="h-auto max-h-[400px] w-full max-w-[1200px] object-contain"
					/>
				</div>
			{/if}

			<!-- Post Header -->
			<div class="mb-8 space-y-4">
				<h1 class="text-secondary text-4xl font-bold uppercase md:text-5xl">
					{data.post.title}
				</h1>

				{#if data.post.excerpt}
					<p class="text-base-content/85 text-xl">{data.post.excerpt}</p>
				{/if}

				<!-- Meta Information -->
				<div class="flex flex-wrap items-center justify-between gap-4 text-sm">
					{#if data.post.author}
						<div class="flex items-center gap-2">
							{#if data.post.author.profilePictureUrl}
								<img
									src={data.post.author.profilePictureUrl}
									alt="{data.post.author.firstName} {data.post.author.lastName}"
									width="40"
									height="40"
									loading="lazy"
									decoding="async"
									class="h-10 w-10 rounded-full"
								/>
							{:else}
								<div
									class="bg-primary/10 text-primary flex h-10 w-10 items-center justify-center rounded-full font-semibold"
								>
									{data.post.author.firstName?.[0] || 'A'}
								</div>
							{/if}
							<span class="text-base-content/80">
								{data.post.author.firstName}
								{data.post.author.lastName}
							</span>
						</div>
					{/if}
					{#if data.post.publishedAt}
						<span class="text-base-content/60">{formatDate(data.post.publishedAt)}</span>
					{/if}
				</div>

				<!-- Tags -->
				{#if data.post.tags.length > 0}
					<div class="flex flex-wrap gap-2">
						{#each data.post.tags as tag}
							<a
								href="/blog?tag={encodeURIComponent(tag)}"
								class="badge border-primary/30 bg-primary/10 text-primary hover:border-primary hover:bg-primary/20 shadow-sm transition-all"
							>
								{tag}
							</a>
						{/each}
					</div>
				{/if}
			</div>
		</div>
	</section>

	<!-- Post Content Section -->
	<section class="px-0 py-12 text-left md:px-6">
		<div class="mx-auto max-w-6xl">
			<div class="prose prose-lg text-base-content max-w-none">
				{@html data.html}
			</div>
		</div>
	</section>

	<!-- Related Posts Section -->
	{#if relatedPosts.length > 0}
		<section class="bg-blur px-6 pt-24 pb-12">
			<div class="mx-auto max-w-7xl">
				<h2
					class="text-primary text-shadow-primary-content mb-6 text-center text-3xl font-bold uppercase text-shadow-md md:text-4xl"
				>
					Related Posts
				</h2>
				<div class="grid gap-6 md:grid-cols-3">
					{#each relatedPosts as relatedPost (relatedPost.slug)}
						<a
							href="/blog/{relatedPost.slug}"
							class="card bg-base-100/70 group border-primary/30 hover:border-primary h-full transform border-2 shadow-lg transition-all hover:scale-105 hover:shadow-xl"
						>
							<div class="card-body p-4">
								<h3
									class="card-title text-primary group-hover:text-primary/80 line-clamp-2 text-sm transition-colors"
								>
									{relatedPost.title}
								</h3>
								{#if relatedPost.excerpt}
									<p class="text-base-content/70 line-clamp-2 text-xs">
										{relatedPost.excerpt}
									</p>
								{/if}
							</div>
						</a>
					{/each}
				</div>
			</div>
		</section>
	{/if}

	<div class="mx-auto max-w-4xl pt-6 pb-12 text-center">
		<a href="/blog" class="btn btn-primary shadow-lg transition-all hover:shadow-xl">
			Back to Blog
		</a>
	</div>

<style>
	:global(.prose img) {
		max-width: 80%;
		max-height: 100%;
		display: block;
		margin: auto;
		object-fit: contain;
	}
</style>

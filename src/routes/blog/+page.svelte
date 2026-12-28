<script lang="ts">
	import { page } from '$app/stores';
	import { goto } from '$app/navigation';
	import meta, { getPageDescription } from '$lib/data/meta';
	import SeoHead from '$lib/components/SeoHead.svelte';
	import { formatPostDate } from '$lib/blog/format';
	import type { PageData } from './$types';

	let { data }: { data: PageData } = $props();

	// Read from URL query parameters (automatically updates when URL changes)
	const selectedTag = $derived($page.url.searchParams.get('tag') || null);
	const searchQueryFromUrl = $derived($page.url.searchParams.get('search') || '');

	// Local state for search input (synced with URL)
	let searchQuery = $state(searchQueryFromUrl);
	let currentPage = $state(1);
	const postsPerPage = 10;

	// Sync searchQuery with URL when URL changes (e.g., browser back/forward)
	$effect(() => {
		if (searchQueryFromUrl !== searchQuery) {
			searchQuery = searchQueryFromUrl;
		}
	});

	// Every post is in the page already; filter by tag and search here.
	const allTags = $derived(
		Array.from(new Set(data.posts.flatMap((post) => post.tags).filter(Boolean))).sort()
	);
	const allPosts = $derived(
		data.posts.filter((post) => {
			if (selectedTag && !post.tags.includes(selectedTag)) return false;
			if (!searchQuery) return true;
			const q = searchQuery.toLowerCase();
			return (
				post.title.toLowerCase().includes(q) ||
				post.excerpt.toLowerCase().includes(q) ||
				post.tags.some((tag) => tag.toLowerCase().includes(q))
			);
		})
	);

	// Paginate posts
	const totalPages = $derived(Math.ceil(allPosts.length / postsPerPage));
	const paginatedPosts = $derived(
		allPosts.slice((currentPage - 1) * postsPerPage, currentPage * postsPerPage)
	);

	function handleTagClick(tag: string) {
		const newTag = selectedTag === tag ? null : tag;
		currentPage = 1; // Reset to first page when filtering

		// Update URL with new tag filter
		const url = new URL($page.url);
		if (newTag) {
			url.searchParams.set('tag', newTag);
		} else {
			url.searchParams.delete('tag');
		}
		// Preserve search query if it exists
		if (searchQuery) {
			url.searchParams.set('search', searchQuery);
		}
		goto(url.pathname + url.search, { noScroll: true });
	}

	function handleSearch() {
		currentPage = 1; // Reset to first page when searching

		// Update URL with search query
		const url = new URL($page.url);
		if (searchQuery) {
			url.searchParams.set('search', searchQuery);
		} else {
			url.searchParams.delete('search');
		}
		// Preserve tag filter if it exists
		if (selectedTag) {
			url.searchParams.set('tag', selectedTag);
		}
		goto(url.pathname + url.search, { noScroll: true });
	}

	function handleClearTag() {
		currentPage = 1; // Reset to first page when clearing filter

		// Update URL to remove tag filter
		const url = new URL($page.url);
		url.searchParams.delete('tag');
		// Preserve search query if it exists
		if (searchQuery) {
			url.searchParams.set('search', searchQuery);
		}
		goto(url.pathname + url.search, { noScroll: true });
	}
</script>

<SeoHead title="Blog | {meta.name}" description={getPageDescription('/blog')} />

<!-- Hero Section -->
<section class="bg-blur px-6 pt-24 pb-8 text-center">
	<div class="mx-auto max-w-3xl">
		<h1 class="text-secondary mb-4 text-4xl font-bold uppercase md:text-5xl">Blog</h1>
		<p class="text-base-content/85 mx-auto max-w-2xl text-lg">
			Short, practical reads on mobility, pain and golf from Anthony Snell, LMT, in Midtown Kansas
			City.
		</p>
	</div>
</section>

<!-- Search and topics -->
<section class="px-2 pb-6">
	<div class="mx-auto flex max-w-6xl flex-col items-center gap-4">
		<input
			type="search"
			placeholder="Search posts..."
			aria-label="Search posts"
			class="input input-bordered border-primary/30 focus:border-secondary focus:outline-secondary w-full max-w-md"
			bind:value={searchQuery}
			oninput={handleSearch}
		/>

		{#if allTags.length > 0}
			<div class="flex flex-wrap justify-center gap-2" aria-label="Filter by topic">
				<button
					class="badge badge-lg cursor-pointer transition-all {selectedTag === null
						? 'border-secondary bg-secondary text-secondary-content'
						: 'border-secondary/40 bg-base-100/60 text-base-content hover:border-secondary'}"
					onclick={handleClearTag}
				>
					All
				</button>
				{#each allTags as tag}
					<button
						class="badge badge-lg cursor-pointer transition-all {selectedTag === tag
							? 'border-secondary bg-secondary text-secondary-content'
							: 'border-secondary/40 bg-base-100/60 text-base-content hover:border-secondary'}"
						onclick={() => handleTagClick(tag)}
					>
						{tag}
					</button>
				{/each}
			</div>
		{/if}
	</div>
</section>

<!-- Posts Grid Section -->
<section class="grow px-2 pt-4 pb-16">
	<div class="mx-auto max-w-6xl">
		{#if paginatedPosts.length === 0}
			<div class="card bg-base-100/70 mx-auto max-w-2xl border shadow-xl">
				<div class="card-body py-12 text-center">
					<p class="text-base-content/70 text-lg">No blog posts found</p>
					{#if searchQuery || selectedTag}
						<p class="text-base-content/60 mt-2 text-sm">
							Try a different search or topic.
						</p>
					{/if}
				</div>
			</div>
		{:else}
			<div class="grid gap-6 md:grid-cols-2 lg:grid-cols-3">
				{#each paginatedPosts as post}
					<a
						href="/blog/{post.slug}"
						class="card bg-base-100/70 group border-primary/20 hover:border-secondary h-full overflow-hidden border text-left shadow-lg transition-all hover:-translate-y-1 hover:shadow-xl"
					>
						<figure class="bg-base-300 aspect-video overflow-hidden">
							{#if post.cover}
								<img
									src={post.cover}
									alt={post.coverAlt || post.title}
									width="1200"
									height="675"
									loading="lazy"
									decoding="async"
									class="h-full w-full object-cover transition-transform duration-300 group-hover:scale-105"
								/>
							{:else}
								<div
									class="from-base-300 to-base-100 flex h-full w-full items-center justify-center bg-linear-to-br"
								>
									<img src="/img/logo_256.webp" alt="" width="256" height="128" class="w-32 opacity-80" />
								</div>
							{/if}
						</figure>
						<div class="card-body gap-3 p-6">
							{#if post.tags[0]}
								<span class="text-secondary text-xs font-semibold tracking-wide uppercase"
									>{post.tags[0]}</span
								>
							{/if}
							<h2 class="text-secondary text-xl leading-snug font-bold group-hover:underline">
								{post.title}
							</h2>
							{#if post.excerpt}
								<p class="text-base-content/85 line-clamp-3 text-sm">{post.excerpt}</p>
							{/if}
							<div class="text-base-content/60 mt-auto flex flex-wrap gap-2 pt-2 text-xs">
								{#if post.published}
									<time datetime={post.published}>{formatPostDate(post.published)}</time>
									<span aria-hidden="true">·</span>
								{/if}
								<span>{post.readMinutes} min read</span>
							</div>
						</div>
					</a>
				{/each}
			</div>

			<!-- Pagination -->
			{#if totalPages > 1}
				<div class="mt-12 flex justify-center gap-2">
					<button
						class="btn border-primary/30 hover:border-primary hover:bg-primary/10"
						onclick={() => (currentPage = Math.max(1, currentPage - 1))}
						disabled={currentPage === 1}
					>
						Previous
					</button>
					{#each Array(totalPages) as _, i}
						<button
							class="btn {currentPage === i + 1
								? 'btn-primary'
								: 'border-primary/30 hover:border-primary hover:bg-primary/10'}"
							onclick={() => (currentPage = i + 1)}
						>
							{i + 1}
						</button>
					{/each}
					<button
						class="btn border-primary/30 hover:border-primary hover:bg-primary/10"
						onclick={() => (currentPage = Math.min(totalPages, currentPage + 1))}
						disabled={currentPage === totalPages}
					>
						Next
					</button>
				</div>
			{/if}
		{/if}
	</div>
</section>

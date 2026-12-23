<script lang="ts">
	import JsonLd from './JsonLd.svelte';
	import { buildTestimonialsJsonLd } from '$lib/seo/testimonials-schema';

	const jsonLd = buildTestimonialsJsonLd();
</script>

{#if jsonLd}
	<JsonLd data={jsonLd} />
{/if}

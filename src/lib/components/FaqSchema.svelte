<script lang="ts">
	import JsonLd from './JsonLd.svelte';
	import { buildFaqPageJsonLd } from '$lib/seo/faq-schema';
</script>

<JsonLd data={buildFaqPageJsonLd()} />

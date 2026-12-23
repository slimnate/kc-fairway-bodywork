<script lang="ts">
	import JsonLd from './JsonLd.svelte';
	import { buildLocalBusinessJsonLd } from '$lib/seo/structured-data';
</script>

<JsonLd data={buildLocalBusinessJsonLd()} />

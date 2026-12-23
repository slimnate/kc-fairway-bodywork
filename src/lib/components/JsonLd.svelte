<script lang="ts">
	/**
	 * Outputs one <script type="application/ld+json"> tag in <head>.
	 * Svelte does not fill in {curly} values inside a <script> tag, which is why the
	 * old components printed the literal text "{jsonLd}". {@html} fixes that.
	 */
	let { data }: { data: unknown } = $props();
	const json = $derived(JSON.stringify(data).replace(/</g, '\\u003c'));
</script>

<svelte:head>
	{@html '<script type="application/ld+json">' + json + '</' + 'script>'}
</svelte:head>

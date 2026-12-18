<script lang="ts">
	import { page } from '$app/state';

	import { track } from '$lib/analytics';

	const notFound = $derived(page.status === 404);

	// Døde lenker: hvilke adresser folk lander på som ikke finnes, og hvor de kom fra
	$effect(() => {
		track('page_error', { status: page.status, path: page.url.pathname, referrer: document.referrer || undefined });
	});
</script>

<svelte:head>
	<title>{notFound ? 'Out of bounds' : 'Noe gikk galt'} · Stovner Frisbeeklubb</title>
</svelte:head>

<section class="wrap py-20 md:py-32">
	<div class="max-w-3xl">
		<p class="label mb-4">{page.status}</p>
		{#if notFound}
			<h1 class="h1">Out of bounds</h1>
			<p class="mt-6 max-w-[38rem] text-xl text-muted">Du landet utenfor banen. Siden finnes ikke, eller har blitt flyttet.</p>
		{:else}
			<h1 class="h1">Noe gikk galt</h1>
			<p class="mt-6 max-w-[38rem] text-xl text-muted">Prøv igjen om litt.</p>
		{/if}
		<a href="/" class="btn btn-clay mt-8">Ta straffekast og gå tilbake til forsiden</a>
	</div>
</section>

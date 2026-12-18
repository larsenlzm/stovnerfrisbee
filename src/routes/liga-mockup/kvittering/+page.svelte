<script lang="ts">
	// MOCKUP – hardkodede data, slettes etter godkjenning
	import LigaBand from '../LigaBand.svelte';

	const facts = [
		['Runde', '3, onsdag 12. mai'],
		['Klasse', 'MA1'],
		['Betalt', '100 kr med Vipps'],
		['Innsjekk', '16:00–17:30 ved klubbhuset'],
		['Start', '18:00, gruppene kommer 17:40']
	];
</script>

<svelte:head>
	<title>Du er påmeldt · Vårligaen 2027</title>
</svelte:head>

<LigaBand title="Du er påmeldt, Kari!" subtitle="Vi ses på Stovner onsdag." backHref="/liga-mockup" backLabel="Vårligaen 2027" />

<div class="mx-auto max-w-6xl px-4 pt-12 pb-20">
	<div class="max-w-xl">
		<dl>
			{#each facts as [k, v]}
				<div class="flex gap-5 border-b border-[var(--color-border)] py-3.5">
					<dt class="w-24 shrink-0 text-[var(--color-muted)]">{k}</dt>
					<dd class="font-semibold text-[var(--color-text)]">{v}</dd>
				</div>
			{/each}
		</dl>
		<p class="mt-6 text-[var(--color-muted)]">Kvitteringen er sendt til kari@example.no. Neste uke husker vi deg, så påmeldingen tar ett trykk.</p>
		<p class="mt-6"><a href="/liga-mockup" class="font-medium text-[var(--color-primary)] hover:underline">Tilbake til Vårligaen 2027</a></p>
	</div>
</div>

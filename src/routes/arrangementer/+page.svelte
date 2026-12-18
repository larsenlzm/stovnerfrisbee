<script lang="ts">
	import PageHeader from '$lib/components/PageHeader.svelte';
	import EventRow from '$lib/components/EventRow.svelte';
	import { events } from '$lib/data/content';
	import { osloToday } from '$lib/events/live';
	import { track } from '$lib/analytics';

	const today = osloToday();
	const upcoming = events.filter(e => !e.endDate || e.endDate >= today);
	// Sist avsluttede først
	const ended = events
		.filter(e => e.endDate && e.endDate < today)
		.sort((a, b) => b.endDate!.localeCompare(a.endDate!));

	// Avsluttede: de siste vises, resten bak «Vis flere»
	const ENDED_CUTOFF = 5;
	let showAllEnded = $state(false);
	const visibleEnded = $derived(showAllEnded ? ended : ended.slice(0, ENDED_CUTOFF));

	// Ukentlig golf som går nå («Hver torsdag …») får et eget mørkegrønt felt over lista
	const weekly = upcoming.find(e => e.date.startsWith('Hver'));
	const listed = upcoming.filter(e => e !== weekly);

	const eventSchema = {
		"@context": "https://schema.org",
		"@graph": upcoming.map(e => ({
			"@type": "SportsEvent",
			"name": e.title,
			"description": e.description,
			"startDate": e.startDate ?? e.endDate ?? undefined,
			"endDate": e.endDate ?? undefined,
			"eventStatus": "https://schema.org/EventScheduled",
			"eventAttendanceMode": "https://schema.org/OfflineEventAttendanceMode",
			"location": {
				"@type": "Place",
				"name": e.course ?? "Stovner Discgolfpark",
				"address": {
					"@type": "PostalAddress",
					"addressLocality": "Oslo",
					"addressCountry": "NO"
				}
			},
			"organizer": {
				"@type": "SportsClub",
				"name": "Stovner Frisbeeklubb",
				"url": "https://stovnerfrisbee.no"
			},
			...(e.link ? { "url": e.link } : {})
		}))
	};

	const dgscene = 'https://www.discgolfscene.com/course/2776/stovner-disc-golf-park/tournaments';
	const platforms = [
		{ name: 'DGScene', href: dgscene },
		{ name: 'UDisc', href: 'https://udisc.com/events?courseId=ZiBrXtmJjmsj8DWRe' },
		{ name: 'Tjing', href: 'https://tjing.se/courses/236c64b2-652b-4b8c-aa41-93e2144877c7' }
	];
</script>

<svelte:head>
	<title>Arrangementer · Stovner Frisbeeklubb</title>
	{#if upcoming.length > 0}
		{@html `<script type="application/ld+json">${JSON.stringify(eventSchema)}</script>`}
	{/if}
</svelte:head>

<PageHeader title="Arrangementer" subtitle="Turneringer, ukentlig golf og ligaspill. Mange av arrangementene passer for alle nivåer." />

<div class="wrap flex flex-col gap-20 pb-24 md:gap-24">
	{#if weekly}
		{@const ext = weekly.link?.startsWith('http') ?? false}
		<!-- Fast mørkegrønn i begge modusene, så tekstfargene settes her -->
		<section data-event={weekly.title} class="flex flex-wrap items-center gap-8 rounded-md bg-green p-8 text-[#F2F0E8] md:p-10">
			<div class="flex min-w-0 flex-[999_1_420px] flex-col gap-2">
				<p class="text-[15px] font-bold tracking-[0.04em] text-peach uppercase">{weekly.date}</p>
				<h2 class="font-display text-[40px] leading-none font-extrabold md:text-[44px]">{weekly.title}</h2>
				<p class="text-on-green">{weekly.description}</p>
			</div>
			{#if weekly.link}
				<a href={weekly.link} target={ext ? '_blank' : undefined} rel={ext ? 'noopener noreferrer' : undefined} class="btn btn-peach whitespace-nowrap">
					{weekly.linkText ?? 'Les mer'}<span class="sr-only"> om {weekly.title}{ext ? ' (åpnes i ny fane)' : ''}</span>
				</a>
			{/if}
		</section>
	{/if}

	<section aria-labelledby="kommende" class="grid gap-x-12 gap-y-6 lg:grid-cols-[1fr_2.6fr]">
		<div>
			<h2 id="kommende" class="h2">Kommende</h2>
		</div>
		{#if listed.length > 0}
			<ul class="border-t border-line">
				{#each listed as event}
					<EventRow {...event} />
				{/each}
			</ul>
		{:else}
			<!-- Utenom sesongen: si hva som skjer og hvor man får beskjed, i stedet for en tom liste -->
			<p class="max-w-xl text-muted">
				Ingen arrangementer er satt opp akkurat nå. Nye turneringer legges ut her og på
				<a href={dgscene} target="_blank" rel="noopener noreferrer" class="link">DGScene</a>
				så snart de er klare. Følg oss på
				<a href="https://www.facebook.com/Stovnerfrisbeeklubb" target="_blank" rel="noopener noreferrer" class="link">Facebook</a>
				for å få beskjed. Banene er åpne og gratis for alle, så du kan spille når du vil.
			</p>
		{/if}
	</section>

	{#if ended.length > 0}
		<section aria-labelledby="avsluttede" class="grid gap-x-12 gap-y-6 lg:grid-cols-[1fr_2.6fr]">
			<div>
				<h2 id="avsluttede" class="font-display text-[34px] leading-none font-extrabold md:text-[36px]">Avsluttede</h2>
				<p class="mt-3 text-muted">Resultater finner du på arrangementets side.</p>
			</div>
			<div>
				<ul id="avsluttede-liste" class="border-t border-line">
					{#each visibleEnded as event}
						<EventRow {...event} ended />
					{/each}
				</ul>
				{#if ended.length > ENDED_CUTOFF}
					<button
						type="button"
						onclick={() => {
							showAllEnded = !showAllEnded;
							track('ended_events_toggle', { open: showAllEnded });
						}}
						aria-expanded={showAllEnded}
						aria-controls="avsluttede-liste"
						class="btn btn-outline mt-6 cursor-pointer"
					>
						{showAllEnded ? 'Vis færre' : `Vis flere (${ended.length - ENDED_CUTOFF})`}
					</button>
				{/if}
			</div>
		</section>
	{/if}

	<section class="flex flex-wrap items-center gap-x-6 gap-y-2 border-t-2 border-ink pt-8">
		<p class="min-w-0 flex-[999_1_400px]">Påmelding og resultater finner du på DGScene, UDisc og Tjing.</p>
		{#each platforms as p}
			<a href={p.href} target="_blank" rel="noopener noreferrer" class="link inline-flex min-h-11 items-center">
				{p.name}<span class="sr-only"> (åpnes i ny fane)</span>
			</a>
		{/each}
	</section>
</div>

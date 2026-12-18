<script lang="ts">
	import EventRow from '$lib/components/EventRow.svelte';
	import ShareMeta from '$lib/components/ShareMeta.svelte';
	import StatusBanner from '$lib/components/StatusBanner.svelte';
	import { events, courses } from '$lib/data/content';
	import { liveEvent, osloToday } from '$lib/events/live';

	const today = osloToday();
	// Det som vises i statusstripen, hopper «Det skjer» over
	const live = liveEvent(events, today)?.event;
	const notEnded = (e: (typeof events)[number]) => !e.endDate || e.endDate >= today;
	const isWeekly = (e: (typeof events)[number]) => e.category.includes('Ukentlig');

	// Kommende enkeltarrangementer og ligaer, men Torsdagsgolf får egen rad nederst (som i designet)
	const torsdagsgolf = events.find((e) => e.title === 'Torsdagsgolf' && notEnded(e));
	const upcoming = events.filter((e) => notEnded(e) && e !== live && e.title !== 'Torsdagsgolf').slice(0, torsdagsgolf ? 2 : 3);

	const [stovner, forsheimer] = courses;
	const km = (m: number) => m.toLocaleString('nb-NO');

	const strip = [
		{ src: '/wulf.jpg', alt: 'Spiller i Stovner Frisbeeklubb-drakt ser utover banen', position: 'object-[50%_30%]' },
		{ src: '/ncmaster.jpg', alt: 'Gruppebilde av spillere samlet etter en turnering', position: 'object-center' },
		{ src: '/sponsor.jpg', alt: 'Spillere samlet under WeAreDiscgolf-teltet ved banen', position: 'object-[50%_40%]' }
	];
</script>

<svelte:head>
	<title>Stovner Frisbeeklubb</title>
	{@html `<script type="application/ld+json">${JSON.stringify({
		"@context": "https://schema.org",
		"@type": ["SportsClub", "NonprofitOrganization"],
		"name": "Stovner Frisbeeklubb",
		"legalName": "Stovner Frisbee Klubb",
		"alternateName": "Stovner Frisbee",
		"description": "En av Norges eldste discidrettsklubber, stiftet i 1985. Vi driver discgolfbaner i Stovnerlia og arrangerer turneringer og ukentlig golf for alle nivåer.",
		"url": "https://stovnerfrisbee.no",
		"logo": "https://stovnerfrisbee.no/stovnerlogo.jpg",
		"foundingDate": "1985",
		"sport": "Discgolf",
		"taxID": "894417382",
		"address": {
			"@type": "PostalAddress",
			"streetAddress": "Idas vei 35",
			"postalCode": "0981",
			"addressLocality": "Oslo",
			"addressRegion": "Oslo",
			"addressCountry": "NO"
		},
		"sameAs": [
			"https://www.facebook.com/Stovnerfrisbeeklubb",
			"https://www.instagram.com/stovnerfrisbee",
			"https://udisc.com/events?courseId=ZiBrXtmJjmsj8DWRe"
		],
		"memberOf": {
			"@type": "SportsOrganization",
			"name": "Norges amerikanske idretters forbund (NAIF)"
		},
		"offers": {
			"@type": "Offer",
			"name": "Medlemskap i Stovner Frisbeeklubb",
			"description": "Bli medlem og delta i turneringer, ligaspill og ukentlig golf. Støtt banene i Stovnerlia.",
			"url": "https://stovnerfrisbee.no/bli-medlem"
		}
	})}</script>`}
</svelte:head>

<ShareMeta title="Stovner Frisbeeklubb" description="En discgolfperle nord i Groruddalen siden 1985." />

<StatusBanner />

<!-- Toppseksjon: fast mørkegrønn i begge modusene, så tekstfargene settes her -->
<section data-track-section="hero" class="bg-green text-[#F2F0E8]">
	<div class="wrap flex flex-wrap items-end gap-10 pt-16">
		<div class="flex min-w-0 flex-[999_1_460px] flex-col gap-[22px] pb-16">
			<p class="label text-peach">Siden 1985</p>
			<h1 class="h1">Discgolf i Groruddalen</h1>
			<p class="max-w-[540px] text-[21px]">
				Vi er en av Norges eldste discidrettsklubber. Vi driver to gratis baner, Stovner og Forsheimer, og arrangerer ligaer, turneringer og Torsdagsgolf for alle nivåer.
			</p>
			<div class="flex flex-wrap items-center gap-5">
				<a href="/ny-til-discgolf" data-track="frontpage-hero" class="btn btn-peach">Ny til discgolf? Start her</a>
				<a href="/banene" class="inline-flex min-h-11 items-center font-bold text-[#F2F0E8] underline underline-offset-3 hover:decoration-2">Se banene</a>
			</div>
		</div>
		<div class="ph aspect-[4/5] min-w-0 flex-[1_1_420px] rounded-t bg-green-2 max-sm:aspect-[4/3]">
			<img
				src="/forside/hero.webp"
				alt="Spillere på banen på Stovner, sett gjennom blomstrende busker"
				width="1400"
				height="1050"
				class="object-[50%_40%]"
				fetchpriority="high"
			/>
		</div>
	</div>
</section>

<div class="wrap flex flex-col gap-[88px] pt-[72px] pb-[88px]">
	<!-- Det skjer -->
	<section aria-labelledby="det-skjer" class="flex flex-wrap gap-x-12 gap-y-4">
		<div class="min-w-0 flex-[1_1_260px]">
			<h2 id="det-skjer" class="h2 mb-3">Det skjer</h2>
			<p class="mb-3 text-muted">Sesongen starter i april.</p>
			<a href="/arrangementer" class="link inline-flex min-h-11 items-center">Alle arrangementer</a>
		</div>
		<ul class="min-w-0 flex-[999_1_560px] border-t border-line">
			{#each upcoming as event}
				<EventRow title={event.title} date={event.date} description={event.description} link={event.link} linkText={event.linkText} />
			{/each}
			{#if torsdagsgolf}
				<EventRow title="Torsdagsgolf" date="Torsdager" description={`${torsdagsgolf.date}. ${torsdagsgolf.description}`} link={torsdagsgolf.link} linkText={torsdagsgolf.linkText} />
			{/if}
			{#if upcoming.length === 0 && !torsdagsgolf}
				<li class="border-b border-line py-6 text-muted">Ingen arrangementer er satt opp ennå. Følg med her og i UDisc.</li>
			{/if}
		</ul>
	</section>

	<!-- Banene -->
	<section aria-labelledby="baner" class="flex flex-col gap-6">
		<div class="flex flex-wrap items-baseline justify-between gap-3">
			<h2 id="baner" class="h2">To baner, begge gratis</h2>
			<a href="/banene" class="link inline-flex min-h-11 items-center">Mer om banene</a>
		</div>
		<div class="flex flex-wrap gap-6">
			<a href="/banene#stovner" class="group flex min-w-0 flex-[1_1_340px] flex-col gap-3.5 text-ink no-underline">
				<div class="ph aspect-[3/2] rounded">
					<img src="/rocker.jpg" alt="Kurv med gult flagg på gresset foran det røde klubbhuset på Stovner" width="1920" height="1080" loading="lazy" decoding="async" />
				</div>
				<span class="h3 text-[28px] group-hover:underline">{stovner.name}</span>
				<span class="text-muted">{stovner.holes} hull, par {stovner.par}, {km(stovner.distanceM)} m. Teknisk og bratt i Stovnerlia, med kortbane for nybegynnere. T-bane til Rommen.</span>
			</a>
			<!-- Forskjøvet 48px ned -->
			<a href="/banene#forsheimer" class="group flex min-w-0 flex-[1_1_340px] flex-col gap-3.5 text-ink no-underline sm:mt-12">
				<div class="ph aspect-[3/2] rounded">
					<img src="/forsheimer.jpg" alt="Kurv med en oransje disc på en bergknaus i solnedgang på Forsheimer" width="1600" height="1200" loading="lazy" decoding="async" />
				</div>
				<span class="h3 text-[28px] group-hover:underline">Forsheimer DiscgolfPark</span>
				<span class="text-muted">{forsheimer.holes} hull, par {forsheimer.par}, {km(forsheimer.distanceM)} m. Utfordrende terreng med stor høydeforskjell. T-bane til Rommen eller Stovner.</span>
			</a>
		</div>
	</section>

	<!-- Bli med i klubben: fremhevet felt -->
	<section aria-labelledby="bli-med" class="flex flex-wrap items-center gap-10 rounded-md bg-panel p-8 sm:p-10">
		<div class="flex min-w-0 flex-[999_1_420px] flex-col gap-3">
			<h2 id="bli-med" class="h2 text-[40px]">Bli med i klubben</h2>
			<p class="text-muted2">
				Medlemskap gir deg ligaer, klubbtur, klubbmesterskap, innetrening om vinteren og rabatt hos WeAreDiscgolf. Kontingenten går rett til banene.
			</p>
		</div>
		<div class="flex flex-[1_1_240px] flex-col gap-3">
			<p><span class="block font-display text-5xl leading-none font-extrabold">500 kr</span> <span class="mt-1 block whitespace-nowrap text-muted">senior per år</span></p>
			<a href="/bli-medlem" data-track="frontpage-membership" class="btn btn-clay self-start">Se medlemskap</a>
		</div>
	</section>

	<!-- Bildestripe 3:4, midterste bilde 48px ned. På mobil en rad man sveiper sidelengs. -->
	<section aria-label="Bilder fra klubben" class="-mx-6 flex snap-x snap-mandatory gap-4 overflow-x-auto px-6 pb-1 sm:mx-0 sm:px-0">
		{#each strip as photo, i}
			<div class="ph aspect-[3/4] flex-[1_0_240px] snap-start rounded {i === 1 ? 'mt-12' : ''}">
				<img src={photo.src} alt={photo.alt} class={photo.position} loading="lazy" decoding="async" />
			</div>
		{/each}
	</section>
</div>

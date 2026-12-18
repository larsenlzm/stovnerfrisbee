<script lang="ts">
	// MOCKUP – hardkodede data, slettes etter godkjenning. «I dag» er mandag 10. mai.
	// Bygget etter designet «D · Mer ekte» på Design-canvaset, med nettsidens egne farger, skrift, meny og footer.
	import ShareMeta from '$lib/components/ShareMeta.svelte';

	type Round = { n: number; date: string; state: 'done' | 'open' | 'upcoming'; opens?: string; players?: number };
	const rounds: Round[] = [
		{ n: 1, date: 'Onsdag 28. april', state: 'done' },
		{ n: 2, date: 'Onsdag 5. mai', state: 'done' },
		{ n: 3, date: 'Onsdag 12. mai', state: 'open', players: 42 },
		{ n: 4, date: 'Onsdag 19. mai', state: 'upcoming', opens: 'åpner man. 17. mai' },
		{ n: 5, date: 'Onsdag 26. mai', state: 'upcoming', opens: 'åpner man. 24. mai' },
		{ n: 6, date: 'Onsdag 2. juni', state: 'upcoming', opens: 'åpner man. 31. mai' },
		{ n: 7, date: 'Onsdag 9. juni', state: 'upcoming', opens: 'åpner man. 7. juni' },
		{ n: 8, date: 'Onsdag 16. juni – siste runde', state: 'upcoming', opens: 'åpner man. 14. juni' }
	];
	const maxPlayers = 90;
	const sponsors = [
		{ name: 'Innova Disc Golf', src: '/sponsorer/innova.png', href: 'https://www.innovadiscs.com/', cls: 'h-12 brightness-0 dark:invert' },
		{ name: 'We Are Disc Golf', src: '/sponsorer/we-are-disc-golf.svg', href: 'https://wearediscgolf.no/', cls: 'h-16' }
	];
	const gallery = [
		{ src: '/ncmaster.jpg', alt: 'Spillerne samlet før start', offset: false },
		{ src: '/rocker.jpg', alt: 'Kurven ved klubbhuset, der innsjekken er', offset: true },
		{ src: '/bane.jpg', alt: 'Kurv på Stovner Discgolfpark', offset: false }
	];

	let open = $state(false);

	const row = 'flex items-baseline gap-5 border-b border-[var(--color-border)] py-3.5';
	const num = 'w-7 shrink-0 text-[var(--color-muted)]';
	const h2 = 'text-3xl font-extrabold tracking-tight text-[var(--color-text)] sm:text-4xl';
</script>

<svelte:head>
	<title>Vårligaen 2027 · Stovner Frisbeeklubb</title>
</svelte:head>

<ShareMeta title="Vårligaen 2027 · Stovner Frisbeeklubb" description="PDGA-liga på Stovner hver onsdag i vår. Åpen for alle." image="/wulf.jpg" alt="Spiller på Stovner Discgolfpark" />

<!-- Toppen -->
<section class="bg-[var(--color-primary-dark)] text-white dark:bg-[var(--color-surface-2)] dark:text-[var(--color-text)]">
	<div class="mx-auto flex max-w-6xl flex-wrap items-end gap-10 px-4 pt-14">
		<div class="flex min-w-0 flex-[999_1_460px] flex-col gap-5 pb-14">
			<img src="/stovnerlogo.jpg" alt="Stovner Frisbeeklubb" width="132" height="132" class="h-[132px] w-[132px] -rotate-6 rounded-full" />
			<h1 class="text-[clamp(60px,13vw,96px)] leading-[0.92] font-extrabold tracking-[-0.03em]">Vårligaen<br />2027</h1>
			<p class="max-w-xl text-xl leading-relaxed">
				Velkommen til Vårligaen, presentert av We Are Disc Golf og Team Innova Norge! Hver onsdag i vår møtes vi på Stovner for 18 hull med shotgunstart.
				Ligaen er for alle, enten du spiller din første PDGA-runde eller jakter rating.
			</p>
			<p class="text-white/75 dark:text-[var(--color-muted)]">Åtte onsdager, 28. april til 16. juni. Ta med Vipps, discene dine og godt humør.</p>
		</div>
		<div class="min-w-0 flex-[1_1_420px]">
			<img src="/wulf.jpg" alt="Spiller i Stovner-trøye ser utover banen" class="aspect-[4/3] w-full rounded-t object-cover sm:aspect-[4/5]" />
		</div>
	</div>
</section>

<div class="mx-auto flex max-w-6xl flex-col gap-20 px-4 pt-16 pb-20">
	<!-- Rundene -->
	<section id="runder" aria-labelledby="rh" class="flex flex-wrap gap-12">
		<div class="min-w-0 flex-[1_1_260px]">
			<h2 id="rh" class={h2}>Rundene</h2>
			<p class="mt-3 text-[var(--color-muted)]">Påmeldingen åpner kl. 08 mandagen før, og det er plass til {maxPlayers}. Stenger onsdag kl. 17.</p>
			<p class="mt-4"><a href="#" class="font-medium text-[var(--color-primary)] hover:underline">Sammenlagt på PDGA ↗</a></p>
		</div>

		<div class="flex min-w-0 flex-[999_1_560px] flex-col">
			{#each rounds as r}
				{#if r.state === 'open'}
					<!-- Raden åpner og lukker påmeldingsfeltet; «Meld på» går rett til påmeldingen -->
					<div class="{row} min-h-14 items-center">
						<button
							onclick={() => (open = !open)}
							aria-expanded={open}
							aria-controls="paamelding"
							class="flex grow cursor-pointer items-baseline gap-5 text-left"
						>
							<span class="w-7 shrink-0 font-bold text-[var(--color-accent)]">{r.n}</span>
							<span class="grow font-bold text-[var(--color-text)]">
								{r.date} <span class="font-normal text-[var(--color-muted)]">{r.players} av {maxPlayers} påmeldt</span>
							</span>
							<svg class="h-4 w-4 shrink-0 self-center text-[var(--color-muted)] transition-transform {open ? 'rotate-180' : ''}" viewBox="0 0 16 16" fill="none" aria-hidden="true"><path d="M4 6l4 4 4-4" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round" /></svg>
						</button>
						{#if !open}
							<a href="/liga-mockup/pamelding" class="shrink-0 rounded-full bg-[var(--color-accent)] px-4 py-2 text-base font-bold whitespace-nowrap text-white hover:bg-[var(--color-accent-dark)]">Meld på</a>
						{/if}
					</div>
					{#if open}
						<div id="paamelding" role="region" aria-label="Påmelding runde {r.n}" class="my-2 flex flex-col gap-3.5 rounded-md bg-[var(--color-primary-dark)] p-6 text-white dark:bg-[var(--color-surface-2)] dark:text-[var(--color-text)]">
							<div class="h-2 overflow-hidden rounded-full bg-white/20" role="img" aria-label="{r.players} av {maxPlayers} plasser tatt">
								<div class="h-full rounded-full bg-[var(--color-accent)]" style="width: {((r.players ?? 0) / maxPlayers) * 100}%"></div>
							</div>
							<p>{maxPlayers - (r.players ?? 0)} plasser igjen. 100 kr med Vipps. Innsjekk 16:00–17:30, gruppene kommer 17:40, og vi starter 18:00.</p>
							<div class="flex flex-wrap items-center gap-5">
								<a href="/liga-mockup/pamelding" class="rounded-full bg-[var(--color-accent)] px-5 py-3.5 font-bold text-white hover:bg-[var(--color-accent-dark)]">Meld meg på – 100 kr</a>
								<a href="#" class="underline">Se hvem som er påmeldt</a>
							</div>
						</div>
					{/if}
				{:else if r.state === 'done'}
					<div class={row}>
						<span class={num}>{r.n}</span>
						<span class="grow text-[var(--color-text)]">{r.date}</span>
						<a href="#" class="font-medium text-[var(--color-primary)] hover:underline">Resultater</a>
					</div>
				{:else}
					<div class="{row} {r.n === rounds.length ? 'border-b-0' : ''}">
						<span class={num}>{r.n}</span>
						<span class="grow text-[var(--color-text)]">{r.date}</span>
						<span class="text-base whitespace-nowrap text-[var(--color-muted)]">{r.opens}</span>
					</div>
				{/if}
			{/each}
		</div>
	</section>

	<!-- Fra forrige onsdag -->
	<section aria-labelledby="fh" class="flex flex-wrap gap-10 rounded-md bg-[var(--color-surface-2)] p-7">
		<div class="min-w-0 flex-[1_1_220px]">
			<p class="text-sm font-bold tracking-wide text-[var(--color-accent)] uppercase">Fra forrige onsdag</p>
			<h2 id="fh" class="mt-1.5 text-3xl font-extrabold tracking-tight text-[var(--color-text)]">Runde 2, 5. mai</h2>
		</div>
		<div class="grid min-w-0 flex-[2_1_520px] grid-cols-[repeat(auto-fit,minmax(180px,1fr))] gap-7">
			<div>
				<p class="text-4xl leading-none font-extrabold text-[var(--color-text)]">1 150 kr</p>
				<p class="mt-1 text-[var(--color-muted)]">i ace poten nå. Ingen ace sist, så den ruller videre.</p>
			</div>
			<div>
				<p class="text-2xl leading-tight font-extrabold text-[var(--color-text)]">Ola Nordmann, hull 7</p>
				<p class="mt-1 text-[var(--color-muted)]">siste ace i ligaen</p>
			</div>
			<div>
				<p class="font-bold text-[var(--color-text)]">Klassevinnere</p>
				<p class="text-[var(--color-muted)]">MPO: Per Hansen<br />FPO: Ingrid Holm<br />MA3: Sindre Moe</p>
			</div>
		</div>
	</section>

	<!-- Bilder -->
	<section aria-label="Bilder fra ligakvelder" class="flex gap-4 overflow-x-auto pb-1">
		{#each gallery as g}
			<img src={g.src} alt={g.alt} loading="lazy" class="aspect-[3/4] min-w-[240px] flex-1 rounded object-cover {g.offset ? 'mt-12' : ''}" />
		{/each}
	</section>

	<!-- Spilledagen -->
	<section aria-labelledby="dh" class="flex flex-wrap gap-14">
		<div class="flex min-w-0 flex-[1_1_420px] flex-col gap-4 text-[var(--color-text)]">
			<h2 id="dh" class={h2}>En onsdag på Stovner</h2>
			<p>
				<strong>16:00</strong> åpner innsjekken. Påmeldingen stenger <strong>17:00</strong>, og innsjekken <strong>17:30</strong>, da har vi et kort spillermøte.
				Gruppene kommer <strong>17:40</strong>, og <strong>18:00</strong> går alle ut samtidig.
			</p>
			<p>Kommer du for første gang? Si ifra ved innsjekken, så hjelper vi deg i gang. <a href="/banene" class="font-medium text-[var(--color-primary)] hover:underline">Slik finner du banen</a></p>
		</div>
		<a href="/banene" class="block min-w-0 flex-[1_1_380px]">
			<img src="/forside/hero.webp" alt="Utsikt over Stovner Discgolfpark" loading="lazy" class="aspect-[4/3] w-full rounded object-cover" />
		</a>
	</section>

	<!-- Penger og regler -->
	<section class="flex flex-wrap gap-14 text-[var(--color-text)]">
		<div class="flex min-w-0 flex-[1_1_420px] flex-col gap-3">
			<h2 class={h2}>Hvor går hundrelappen?</h2>
			<p>60 kr går rett tilbake til dere som premier. 20 kr går til PDGA og betalingsgebyr, og 20 kr til klubben.</p>
			<p>Vinneren i hver klasse får 30 kr per spiller i klassen. Ace poten er 10 kr per spiller og deles av alle som får ace. Sammenlagtvinnerne får 20 kr per klassedeltaker over sesongen.</p>
		</div>
		<div class="flex min-w-0 flex-[1_1_380px] flex-col gap-3">
			<h2 class={h2}>Greit å vite</h2>
			<p>Du velger én klasse og spiller i den hele sesongen.</p>
			<p>Ingen refusjon ved avbud. Avlyser vi, får alle pengene tilbake.</p>
			<p>Delt førsteplass? Omspill på hull 1 og 2 rett etter runden.</p>
		</div>
	</section>

	<!-- Klubben og sponsorene -->
	<section class="flex flex-wrap items-center gap-10 border-t-2 border-[var(--color-text)] pt-8">
		<p class="min-w-0 flex-[999_1_420px] text-[var(--color-text)]">
			Stovner Frisbeeklubb ble stiftet i 1985 og er en av Norges eldste discidrettsklubber. Lave skuldre, alle skal med, og det skal være moro.
			<a href="/bli-medlem" class="font-medium text-[var(--color-primary)] hover:underline">Bli medlem</a>
		</p>
		<div class="flex flex-[1_1_320px] flex-wrap items-center gap-8">
			{#each sponsors as s}
				<a href={s.href} target="_blank" rel="noopener noreferrer" class="hover:opacity-80">
					<img src={s.src} alt={s.name} class="w-auto {s.cls}" />
				</a>
			{/each}
		</div>
	</section>
</div>

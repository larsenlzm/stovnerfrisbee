<script lang="ts">
	import PageHeader from '$lib/components/PageHeader.svelte';
	import { courses, events } from '$lib/data/content';
	import { liveEventAt, osloToday } from '$lib/events/live';

	const today = osloToday();

	function formatRoundTime(minutes: number): string {
		const h = Math.floor(minutes / 60);
		const m = minutes % 60;
		return m === 0 ? `ca. ${h} t` : `ca. ${h} t ${m} min`;
	}

	// «Hund, vogn og barnevogn er lov. Ingen toalett eller vann.» ut fra fasilitetene i content.ts
	const amenityNames = { dogs: 'hund', cart: 'vogn', stroller: 'barnevogn', restrooms: 'toalett', water: 'vann' } as const;
	type AmenityKey = keyof typeof amenityNames;
	function list(words: string[]): string {
		return words.length > 1 ? `${words.slice(0, -1).join(', ')} og ${words.at(-1)}` : (words[0] ?? '');
	}
	function amenityText(amenities: Record<AmenityKey, boolean>): string {
		const keys = Object.keys(amenityNames) as AmenityKey[];
		const yes = list(keys.filter((k) => amenities[k]).map((k) => amenityNames[k]));
		const no = list(keys.filter((k) => !amenities[k]).map((k) => amenityNames[k]));
		return [yes && `${yes[0].toUpperCase()}${yes.slice(1)} er lov.`, no && `Ingen ${no}.`].filter(Boolean).join(' ');
	}

	const photos: Record<string, { src: string; alt: string }> = {
		'Stovner Discgolfpark': { src: '/rocker.jpg', alt: 'Kurv med gult flagg på gresset foran det røde klubbhuset på Stovner' },
		'Forsheimer DiscgolfPark 2023': { src: '/forsheimer.jpg', alt: 'Kurv med en oransje disc på en bergknaus i solnedgang på Forsheimer' }
	};
</script>

<svelte:head>
	<title>Banene · Stovner Frisbeeklubb</title>
</svelte:head>

<PageHeader
	title="Banene"
	subtitle="Vi driver to 18-hullsbaner i Groruddalen. Begge er gratis og åpne for alle. Vis hensyn, og rydd etter deg."
/>

<div class="wrap flex flex-col gap-24 pb-24">
	{#each courses as course, i}
		{@const status = liveEventAt(events, course.eventCourse ?? course.name, today)}
		{@const closed = 'closed' in course && course.closed && today >= course.closed.from ? course.closed : undefined}
		{@const photo = photos[course.name]}
		{@const id = `bane-${i + 1}`}
		<section id={i === 0 ? 'stovner' : 'forsheimer'} aria-labelledby={id} class="flex scroll-mt-24 flex-col gap-8">
			{#if photo}
				<div class="ph aspect-[3/2] rounded-[4px] md:aspect-[21/9]">
					<img src={photo.src} alt={photo.alt} class="object-[50%_40%]" />
				</div>
			{/if}

			<div class="grid gap-12 md:grid-cols-[1.7fr_1fr]">
				<div class="flex min-w-0 flex-col gap-4">
					<p class="label">{i === 0 ? 'Hjemmebanen · ' : ''}Siden {course.established}</p>
					<h2 {id} class="h2">{course.name}</h2>

					<!-- Status: arrangement på banen i dag eller i morgen, samme regler som statusstripen på forsiden -->
					<p data-event={status?.event.title} class="flex items-start gap-2.5">
						<span class="mt-[0.55em] size-2.5 shrink-0 rounded-full {status || closed ? 'bg-clay' : 'bg-green dark:bg-link'}" aria-hidden="true"></span>
						<span>
							{#if closed}
								<strong>Vinterstengt.</strong> <span class="text-muted">{closed.text}</span>
							{:else if status}
								<strong>{status.when === 'today' ? 'I dag' : 'I morgen'}: {status.event.title}.</strong>
								<span class="text-muted">Banen kan være stengt for andre spillere.</span>
								{#if status.event.link}
									{@const ext = status.event.link.startsWith('http')}
									<a
										href={status.event.link}
										target={ext ? '_blank' : undefined}
										rel={ext ? 'noopener noreferrer' : undefined}
										data-track="banene-status"
										class="link">Mer info<span class="sr-only"> om {status.event.title}{ext ? ' (åpnes i ny fane)' : ''}</span></a
									>
								{/if}
							{:else}
								<span class="text-muted">Ingen arrangementer på banen i dag eller i morgen.</span>
							{/if}
						</span>
					</p>

					<p>{course.description}{'designer' in course && course.designer ? ` Banen er tegnet av ${course.designer}.` : ''}</p>
					{#if 'beginners' in course && course.beginners}
						<p>{course.beginners.join(' ')}</p>
					{/if}
					<p><strong>Kom deg dit:</strong> {course.directions.join(' ')}</p>

					<div class="flex flex-wrap gap-x-6 gap-y-1">
						<a href={course.udiscLink} target="_blank" rel="noopener noreferrer" class="link inline-flex min-h-11 items-center">
							Se banen i UDisc<span class="sr-only"> (åpnes i ny fane)</span>
						</a>
						<a
							href="https://www.google.com/maps?q={course.coords.lat},{course.coords.lng}"
							target="_blank"
							rel="noopener noreferrer"
							class="link inline-flex min-h-11 items-center"
						>
							Kart til hull 1<span class="sr-only"> (åpnes i ny fane)</span>
						</a>
					</div>
				</div>

				<div class="content-start border-t-2 border-ink pt-5">
					<dl class="grid grid-cols-2 gap-x-6 gap-y-5">
						<div><dt class="text-[15px] text-muted">Hull</dt><dd class="font-display text-[32px] leading-tight font-extrabold">{course.holes}</dd></div>
						<div><dt class="text-[15px] text-muted">Par</dt><dd class="font-display text-[32px] leading-tight font-extrabold">{course.par}</dd></div>
						<div><dt class="text-[15px] text-muted">Lengde</dt><dd class="font-display text-[32px] leading-tight font-extrabold">{course.distanceM.toLocaleString('nb-NO')} m</dd></div>
						<div><dt class="text-[15px] text-muted">Runde</dt><dd class="font-display text-[32px] leading-tight font-extrabold">{formatRoundTime(course.roundTimeMin)}</dd></div>
					</dl>
					<p class="mt-5 text-base text-muted2">
						Vanskegrad: {course.difficulty.toLowerCase()}. Kurver: {course.baskets}. Utkast: {course.tees.toLowerCase()}. {amenityText(course.amenities)}
					</p>
				</div>
			</div>
		</section>
	{/each}

	<section class="flex flex-wrap items-center gap-8 rounded-md bg-panel p-8 md:p-9">
		<p class="min-w-0 flex-[999_1_420px] text-xl">
			Banene drives av medlemskontingent og dugnad. Vil du hjelpe til, er medlemskap det beste stedet å starte.
		</p>
		<a href="/bli-medlem" class="btn btn-clay">Bli medlem</a>
	</section>
</div>

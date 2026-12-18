<script lang="ts">
	import { events, closedCourse } from '$lib/data/content';
	import { liveEvent, osloToday } from '$lib/events/live';

	// Samme regler som før: et arrangement på en av banene i dag eller i morgen går foran vinterstengt
	const today = osloToday();
	const current = liveEvent(events, today);
	const live = current?.event;
	const closed = current ? undefined : closedCourse(today);
</script>

<!-- Peach-stripe under toppmenyen. Fast farge i begge modusene, så teksten er alltid mørk. -->
{#if current && live}
	<div data-event={live.title} data-track-section="status-banner" class="bg-peach text-peach-ink">
		<div class="wrap flex flex-col gap-1 py-3 text-[17px] sm:flex-row sm:items-center sm:justify-between sm:gap-6">
			<p>
				<span class="mr-1.5 font-bold tracking-[0.04em] uppercase">{current.when === 'today' ? 'Pågår nå:' : 'I morgen:'}</span>
				<span class="font-bold">{live.title}</span> på {live.course} {current.when === 'today' ? 'i dag' : 'i morgen'}.
				Banen kan være stengt for andre spillere under arrangementet.
			</p>
			{#if live.link}
				<a
					href={live.link}
					target={live.link.startsWith('http') ? '_blank' : undefined}
					rel={live.link.startsWith('http') ? 'noopener noreferrer' : undefined}
					data-track="frontpage-live"
					class="inline-flex min-h-11 shrink-0 items-center font-bold underline underline-offset-3 hover:decoration-2"
				>
					Mer info<span class="sr-only"> om {live.title}{live.link.startsWith('http') ? ' (åpnes i ny fane)' : ''}</span>
				</a>
			{/if}
		</div>
	</div>
{:else if closed?.closed}
	<div data-track-section="status-banner" class="bg-peach text-peach-ink">
		<div class="wrap flex flex-col gap-1 py-3 text-[17px] sm:flex-row sm:items-center sm:justify-between sm:gap-6">
			<p>
				<span class="mr-1.5 font-bold tracking-[0.04em] uppercase">Vinterstengt:</span>
				<span class="font-bold">{closed.name}</span>. {closed.closed.text}
			</p>
			<a href="/banene" data-track="frontpage-closed" class="inline-flex min-h-11 shrink-0 items-center font-bold underline underline-offset-3 hover:decoration-2">Se banene</a>
		</div>
	</div>
{/if}

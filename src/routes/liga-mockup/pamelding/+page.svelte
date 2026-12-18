<script lang="ts">
	// MOCKUP – hardkodede data, slettes etter godkjenning
	import { page } from '$app/state';
	import LigaBand from '../LigaBand.svelte';

	const remembered = $derived(page.url.searchParams.has('husket'));
	const divisions = [
		{ code: 'MPO', name: 'Mixed Pro Open' },
		{ code: 'FPO', name: 'Female Pro Open' },
		{ code: 'MA1', name: 'Mixed Amatør 1' },
		{ code: 'MA3', name: 'Mixed Amatør 3' },
		{ code: 'FA3', name: 'Female Amatør 3' },
		{ code: 'FA4', name: 'Female Amatør 4' },
		{ code: 'MJ18', name: 'Mixed Junior 18' },
		{ code: 'FJ18', name: 'Female Junior 18' }
	];
	let division = $state('');
	// MPO og FPO vises først; resten kommer fram med «Se flere klasser»
	let showAll = $state(false);
	const visible = $derived(showAll ? divisions : divisions.slice(0, 2));

	const input =
		'mt-2 w-full rounded-lg border border-[var(--color-border)] bg-[var(--color-surface)] px-4 py-3 text-[var(--color-text)] focus:border-[var(--color-primary)] focus:outline-none';
	const label = 'block font-semibold text-[var(--color-text)]';
	const hint = 'mt-1.5 text-sm text-[var(--color-muted)]';
	const pay =
		'inline-flex w-full items-center justify-center rounded-full bg-[var(--color-accent)] px-6 py-4 text-lg font-bold text-white hover:bg-[var(--color-accent-dark)] sm:w-auto';
</script>

<svelte:head>
	<title>Påmelding runde 3 · Vårligaen 2027</title>
</svelte:head>

<LigaBand title="Påmelding runde 3" subtitle="Onsdag 12. mai kl. 18" meta="42 av 90 plasser tatt" backHref="/liga-mockup" backLabel="Vårligaen 2027" />

<div class="mx-auto max-w-6xl px-4 pt-12 pb-20">
	<div class="max-w-xl">
		{#if remembered}
			<p class="text-[var(--color-muted)]">Du meldte deg på sist som</p>
			<p class="mt-1 text-3xl font-extrabold tracking-tight text-[var(--color-text)]">Kari Nordmann</p>
			<p class="mt-1 text-[var(--color-muted)]">MA1, PDGA 123456. Premie til konto som slutter på 8903.</p>
			<div class="mt-8"><button class={pay}>Betal 100 kr med Vipps</button></div>
			<p class="mt-6 flex gap-6 text-sm">
				<a href="/liga-mockup/pamelding" class="font-medium text-[var(--color-primary)] hover:underline">Endre opplysninger</a>
				<a href="/liga-mockup/pamelding" class="text-[var(--color-muted)] hover:underline">Ikke deg?</a>
			</p>
		{:else}
			<form class="flex flex-col gap-8" onsubmit={(e) => e.preventDefault()}>
				<div>
					<label class={label} for="name">Navn</label>
					<input id="name" class={input} autocomplete="name" />
				</div>
				<div class="grid gap-8 sm:grid-cols-2">
					<div>
						<label class={label} for="email">E-post</label>
						<input id="email" type="email" class={input} autocomplete="email" />
						<p class={hint}>Kvitteringen sendes hit.</p>
					</div>
					<div>
						<label class={label} for="phone">Mobil</label>
						<input id="phone" type="tel" class={input} autocomplete="tel" />
					</div>
				</div>
				<fieldset>
					<legend class={label}>Klasse</legend>
					<p class={hint}>Du spiller i samme klasse hele sesongen.</p>
					<div class="mt-3 flex flex-wrap gap-2">
						{#each visible as d}
							<label
								class="cursor-pointer rounded-full border px-4 py-2 text-sm font-semibold transition-colors
								{division === d.code
									? 'border-[var(--color-primary)] bg-[var(--color-primary)] text-white'
									: 'border-[var(--color-border)] text-[var(--color-text)] hover:border-[var(--color-primary)]'}"
							>
								<input type="radio" name="division" value={d.code} bind:group={division} class="sr-only" />
								{d.code} <span class="font-normal {division === d.code ? 'text-white/80' : 'text-[var(--color-muted)]'}">{d.name}</span>
							</label>
						{/each}
						{#if !showAll}
							<button type="button" onclick={() => (showAll = true)} class="rounded-full px-4 py-2 text-sm font-semibold text-[var(--color-primary)] hover:underline">
								Se flere klasser
							</button>
						{/if}
					</div>
				</fieldset>

				<div>
					<label class={label} for="pdga">PDGA-nummer <span class="font-normal text-[var(--color-muted)]">(valgfritt)</span></label>
					<input id="pdga" inputmode="numeric" class={input} />
				</div>
				<div>
					<label class={label} for="konto">Kontonummer for premie <span class="font-normal text-[var(--color-muted)]">(valgfritt)</span></label>
					<input id="konto" inputmode="numeric" placeholder="1234 56 78903" class={input} />
					<p class={hint}>Vinner du, overfører klubben premien hit. Vi sletter det etter sesongen.</p>
				</div>

				<div>
					<button class={pay}>Betal 100 kr med Vipps</button>
					<p class="mt-4 text-sm text-[var(--color-muted)]">
						Du er påmeldt når betalingen er gjennomført. Ingen refusjon ved avbud, men avlyser vi, får alle pengene tilbake.
						<a href="#" class="text-[var(--color-primary)] hover:underline">Personvern</a>
					</p>
				</div>
			</form>
		{/if}

		<p class="mt-16 text-xs text-[var(--color-muted)]">
			Mockup: <a href="?husket" class="underline">vis husket spiller</a>, <a href="/liga-mockup/kvittering" class="underline">vis kvittering</a>
		</p>
	</div>
</div>

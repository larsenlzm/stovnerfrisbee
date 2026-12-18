<script lang="ts">
	import ShareMeta from '$lib/components/ShareMeta.svelte';
	import HoleIllustration from '$lib/components/HoleIllustration.svelte';

	const steps = [
		{
			title: 'Ta T-banen til Rommen',
			text: 'Linje 5, så seks minutter å gå til Stovner Discgolfpark. Med bil parkerer du ved Rommen skole og kultursenter.',
			link: { href: '/banene', label: 'Se banene' }
		},
		{
			title: 'Spill kortbanen først',
			text: 'Hele banen er 18 hull og regnes som vanskelig. Begynn med de ni korteste hullene.'
		},
		{
			title: 'Kom på Torsdagsgolf',
			text: 'Hver torsdag 17:30–20:30 i sesongen, for alle nivåer. Den beste måten å bli kjent med folk på banen.',
			link: { href: '/arrangementer', label: 'Se arrangementer' }
		}
	];

	const rules = [
		'Hvert hull starter fra et merket utkast. Den med færrest kast på forrige hull kaster først.',
		'Neste kast tas fra der discen landet. Den som er lengst fra kurven, kaster først.',
		'Ha ett støttepunkt på bakken rett bak der discen ligger.',
		'Mer enn 10 meter fra kurven kan du løpe inn. Nærmere må du bli stående bak der discen lå.',
		'Utenfor banen gir ett straffekast. Du kaster videre fra der discen krysset grensen.',
		'Hullet er ferdig når discen ligger i kurven eller henger i kjettingene. Færrest kast gjennom banen vinner.'
	];
</script>

<svelte:head>
	<title>Ny til discgolf · Stovner Frisbeeklubb</title>
</svelte:head>

<ShareMeta
	title="Ny til discgolf · Stovner Frisbeeklubb"
	description="Som golf, bare med en disc og en kurv. Slik kommer du i gang på Stovner."
	image="/arkiv/kurv-stovner.jpg"
	alt="Kurv med gult flagg mellom trærne på Stovner"
/>

<div class="wrap flex flex-col gap-[88px] pt-16 pb-[88px]">
	<!-- Topp: overskriften dominerer, kvadratisk bilde til høyre -->
	<section class="flex flex-wrap items-center gap-12">
		<div class="flex min-w-0 flex-[999_1_480px] flex-col gap-5">
			<p class="label">Ny til discgolf</p>
			<h1 class="h1">Som golf, bare med en disc og en kurv</h1>
			<p class="max-w-[560px] text-[21px]">
				Du kaster fra utkastet og prøver å få discen i kurven på færrest mulig kast. Banen er gratis og åpen for alle, så du trenger bare en disc for å komme i gang.
			</p>
		</div>
		<div class="ph aspect-square min-w-0 flex-[1_1_380px] rounded">
			<img src="/arkiv/kurv-stovner.jpg" alt="Kurv med gult flagg mellom trærne på Stovner" width="640" height="640" fetchpriority="high" />
		</div>
	</section>

	<!-- Slik kommer du i gang -->
	<section aria-labelledby="start" class="flex flex-col gap-7">
		<h2 id="start" class="h2">Slik kommer du i gang</h2>
		<ol class="grid grid-cols-[repeat(auto-fit,minmax(240px,1fr))] gap-8">
			{#each steps as step, i}
				<li class="flex flex-col gap-2 border-t-[3px] border-green pt-4 dark:border-line">
					<span class="font-display text-[40px] leading-none font-extrabold text-clay-text" aria-hidden="true">{i + 1}</span>
					<strong class="text-xl">{step.title}</strong>
					<span class="text-muted">{step.text}</span>
					{#if step.link}
						<a href={step.link.href} class="link inline-flex min-h-11 items-center self-start">{step.link.label}</a>
					{/if}
				</li>
			{/each}
		</ol>
	</section>

	<!-- Reglene -->
	<section aria-labelledby="regler" class="flex flex-wrap gap-14">
		<div class="min-w-0 flex-[1_1_260px]">
			<h2 id="regler" class="h2 mb-3">Reglene, kort fortalt</h2>
			<p class="text-muted">Det er alt du trenger for din første runde.</p>
			<div class="mt-8 w-full max-w-[15rem]">
				<HoleIllustration />
			</div>
		</div>
		<ul class="min-w-0 flex-[999_1_560px]">
			{#each rules as rule, i}
				<li class="py-3.5 {i < rules.length - 1 ? 'border-b border-line' : ''}">{rule}</li>
			{/each}
		</ul>
	</section>

	<!-- Vis hensyn og backhand: fast mørkegrønt felt, tekstfargene settes her -->
	<section class="flex flex-wrap gap-10 rounded-md bg-green p-8 text-[#F2F0E8] sm:p-10">
		<div class="flex min-w-0 flex-[1_1_300px] flex-col gap-3">
			<h2 class="h3 text-4xl">Vis hensyn</h2>
			<p class="text-on-green">
				Ikke kast hvis du kan treffe folk eller dyr, og rop «FORE!» hvis kastet går mot noen. Stå stille når andre kaster. Vent til gruppa foran er ferdig, og spør før du går forbi. Knekk ingen greiner, og ta med søppelet hjem.
			</p>
		</div>
		<div class="flex min-w-0 flex-[1_1_300px] flex-col gap-3">
			<h2 class="h3 text-4xl">Backhand</h2>
			<p class="text-on-green">
				Det vanligste kastet, og det de fleste lærer først. Stå med beina på skulderbredde og før armen bakover i brysthøyde. Trekk discen fram i en rett linje, roter overkroppen og flytt vekten over på forfoten.
			</p>
		</div>
	</section>

	<!-- Utstyr -->
	<section aria-labelledby="utstyr" class="flex flex-wrap items-center gap-10 border-t-2 border-ink pt-10">
		<div class="flex min-w-0 flex-[999_1_420px] flex-col gap-2.5">
			<h2 id="utstyr" class="h3 text-4xl">Trenger du utstyr?</h2>
			<p class="text-muted2">Medlemmer kan låne utstyr fra klubben og får rabatt hos WeAreDiscgolf. Spør oss om hvordan lånet fungerer.</p>
		</div>
		<div class="flex flex-[1_1_260px] flex-wrap items-center gap-4">
			<a href="/bli-medlem" class="btn btn-clay">Bli medlem</a>
			<a href="/kontakt" class="link inline-flex min-h-11 items-center">Kontakt oss</a>
		</div>
	</section>
</div>

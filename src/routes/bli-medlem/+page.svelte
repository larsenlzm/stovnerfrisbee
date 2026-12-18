<script lang="ts">
	import ShareMeta from '$lib/components/ShareMeta.svelte';

	const benefits = [
		{ text: 'Ligaspill, turneringer og lavterskelarrangementer' },
		{ text: 'Innetrening om vinteren fram til sesongstart, påmelding i Spond', href: '/for-medlemmer#innetrening', linkText: 'Om innetreningen' },
		{ text: 'Klubbtur og klubbmesterskap, bare for medlemmer' },
		{ text: 'Reisestøtte til din første norgescup, NM eller turnering i utlandet. Søk styret.', href: '/for-medlemmer#reisestotte', linkText: 'Om reisestøtte' },
		{ text: 'Lån av klubbutstyr: verktøy, stoler, telt og TechDisc' },
		{ text: 'Rabatt på discgolfutstyr hos wearediscgolf' },
		{ text: 'Stemmerett på årsmøtet' }
	];
</script>

<svelte:head>
	<title>Bli medlem · Stovner Frisbeeklubb</title>
</svelte:head>

<ShareMeta
	title="Bli medlem · Stovner Frisbeeklubb"
	description="Kontingenten går rett til å holde banene i stand og gjøre dem bedre."
	image="/wulf.jpg"
	alt="Stovner Frisbeeklubb"
/>

<div class="wrap flex flex-col gap-20 pt-12 pb-20 md:gap-[88px] md:pt-16 md:pb-[88px]">
	<header class="flex max-w-[780px] flex-col gap-4">
		<h1 class="h1">Bli medlem</h1>
		<p class="text-[21px]">
			Kontingenten går rett til å holde banene i stand og gjøre dem bedre. Du får være med på det klubben finner på, hele året.
		</p>
		<a href="/for-medlemmer" class="link inline-flex min-h-11 items-center self-start">Allerede medlem? Se hva klubben tilbyr</a>
	</header>

	<!-- Priser: senior dominerer, junior og støtte ved siden av -->
	<section aria-labelledby="priser" class="flex flex-col gap-6">
		<h2 id="priser" class="sr-only">Priser</h2>
		<div class="flex flex-wrap gap-5">
			<div class="flex min-w-0 flex-[2_1_320px] flex-col gap-2.5 rounded-md bg-green p-8 text-[#F2F0E8]">
				<span class="font-bold">Senior</span>
				<span class="font-display text-[64px] leading-none font-extrabold">500 kr</span>
				<span class="text-on-green">per år, pluss 105 kr i NAIF-avgift</span>
			</div>
			<div class="flex min-w-0 flex-[1_1_220px] flex-col gap-2.5 rounded-md bg-panel p-8">
				<span class="font-bold">Junior</span>
				<span class="font-display text-5xl leading-none font-extrabold">100 kr</span>
				<span class="text-muted">pluss 105 kr i NAIF-avgift</span>
			</div>
			<div class="flex min-w-0 flex-[1_1_220px] flex-col gap-2.5 rounded-md bg-panel p-8">
				<span class="font-bold">Støttemedlem</span>
				<span class="font-display text-5xl leading-none font-extrabold">100 kr</span>
				<span class="text-muted">for deg som vil støtte banene</span>
			</div>
		</div>
		<p class="text-base text-muted">NAIF-avgiften går til Norges amerikanske idretters forbund.</p>
	</section>

	<section aria-labelledby="fordeler" class="flex flex-wrap gap-12">
		<div class="min-w-0 flex-[1_1_260px]">
			<h2 id="fordeler" class="h2">Det får du</h2>
		</div>
		<ul class="flex min-w-0 flex-[999_1_560px] flex-col">
			{#each benefits as b, i}
				<li class="py-3.5 {i < benefits.length - 1 ? 'border-b border-line' : ''}">
					{b.text}
					{#if b.href}
						<a href={b.href} class="link ml-1 whitespace-nowrap">{b.linkText}</a>
					{/if}
				</li>
			{/each}
		</ul>
	</section>

	<!-- Én tydelig handling: innmelding i Spond. Fast peach-farge, så teksten er alltid mørk. -->
	<section aria-labelledby="slik" class="flex flex-wrap items-center gap-8 rounded-md bg-peach p-8 text-peach-ink md:gap-10 md:p-10">
		<div class="flex min-w-0 flex-[999_1_420px] flex-col gap-3">
			<h2 id="slik" class="font-display text-[34px] leading-[1.05] font-extrabold md:text-[40px]">Meld deg inn i Spond</h2>
			<p>Registrer deg på klubbens Spond-side. Du får betalingsforespørselen i Spond-appen etterpå.</p>
		</div>
		<a
			href="https://club.spond.com/landing/signup/sfrisbeek"
			target="_blank"
			rel="noopener noreferrer"
			data-track="bli-medlem-spond"
			class="btn bg-[#1A1F1B] whitespace-nowrap text-[#F2F0E8] hover:bg-[#2E5440]"
		>
			Bli medlem i Spond<span class="sr-only"> (åpnes i ny fane)</span>
		</a>
	</section>

	<section class="flex flex-wrap gap-12 border-t-2 border-ink pt-10">
		<div class="flex min-w-0 flex-[1_1_320px] flex-col gap-2.5">
			<h2 class="h3 text-[32px]">Spørsmål?</h2>
			<p class="text-muted2">
				Klubben har også støtte for deg som ellers ikke har råd til å reise på turnering. Lurer du på noe, ta kontakt.
			</p>
			<a href="/kontakt" class="link inline-flex min-h-11 items-center self-start">Gå til kontaktsiden</a>
		</div>
		<div id="grasrotandelen" class="flex min-w-0 scroll-mt-24 flex-[1_1_320px] flex-col gap-2.5">
			<h2 class="h3 text-[32px]">Støtt uten å bli medlem</h2>
			<p class="text-muted2">
				Velg Stovner Frisbeeklubb som grasrotmottaker hos Norsk Tipping. 7 % av spillet ditt går til klubben, uten at det koster deg noe.
				Søk opp klubben i appen, eller bruk organisasjonsnummeret <strong class="text-ink">894 417 382</strong>.
			</p>
			<a
				href="https://www.norsk-tipping.no/grasrotandelen/din-mottaker/894417382"
				target="_blank"
				rel="noopener noreferrer"
				class="link inline-flex min-h-11 items-center self-start"
			>
				Bli grasrotgiver<span class="sr-only"> (åpnes i ny fane)</span>
			</a>
		</div>
	</section>
</div>

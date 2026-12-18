<script lang="ts">
	import ShareMeta from '$lib/components/ShareMeta.svelte';
	import { boardMembers } from '$lib/data/content';

	const values = [
		{ title: 'Inkludering', desc: 'Discgolf er for alle aldre, bakgrunner og nivåer.' },
		{ title: 'Fellesskap', desc: 'Vi er mer enn en idrettsklubb, vi er en gjeng som liker å kaste disc.' },
		{ title: 'Friluftsliv', desc: 'Banene ligger i naturen, og vi bruker uteområdene i Groruddalen.' },
		{ title: 'Dugnad', desc: 'Frivillig innsats holder klubben og banene i gang.' }
	];

	const milestones = [
		{ year: 1985, text: 'Stovner Frisbeeklubb stiftes 7. august.' },
		{ year: 1993, text: 'Banen på Stovner bygges med hjemmesveisede kurver, etter ett år med spilling på pinner.' },
		{ year: 2000, text: 'Oslo Open blir Norges første PDGA-sanksjonerte turnering.' },
		{ year: 2001, text: 'Oslo Open arrangeres som EM i discgolf, Norges første B-tier.' },
		{ year: 2012, text: 'Oslo Open blir Norges første A-tier.' },
		{ year: 2012, text: 'Forsheimer DiskGolfPark åpner.' },
		{ year: 2018, text: 'NM i discgolf på Stovner.' },
		{ year: 2021, text: 'Norges første ukesgolf som PDGA League.' },
		{ year: 2022, text: 'NM i discgolf på Stovner.' },
		{ year: 2025, text: 'Klubben fyller 40 år.' },
		{ year: 2027, text: 'Norges Cup #4 på Stovner.' }
	];
</script>

<svelte:head>
	<title>Om klubben · Stovner Frisbeeklubb</title>
</svelte:head>

<ShareMeta
	title="Om klubben · Stovner Frisbeeklubb"
	description="En av Norges eldste discidrettsklubber siden 1985"
	image="/rocker.jpg"
	alt="Stovner Frisbeeklubb"
/>

<!-- Mørkegrønn toppseksjon, fast farge i begge modusene -->
<section class="bg-green text-[#F2F0E8]">
	<div class="wrap flex flex-wrap items-center gap-12 py-16">
		<div class="flex min-w-0 flex-[999_1_460px] flex-col gap-5">
			<p class="font-display text-[clamp(96px,18vw,180px)] leading-[0.85] font-extrabold tracking-[-0.04em] text-peach" aria-hidden="true">1985</p>
			<h1 class="font-display text-[clamp(36px,5vw,44px)] leading-[1.05] font-extrabold text-balance">Over 40 år med frisbee i Groruddalen</h1>
			<p class="max-w-[560px] text-xl text-on-green">
				Stovner Frisbeeklubb er en av Norges eldste discidrettsklubber, med hjem på Stovner i Oslo. Vi fylte 40 i 2025, og miljøet er bygget opp av frivillige gjennom fire tiår.
			</p>
		</div>
		<div class="ph aspect-[4/5] min-w-0 flex-[1_1_280px] bg-green-2">
			<img src="/forside/hero.webp" alt="Spillere på banen på Stovner, sett gjennom blomstrende busker" class="object-[50%_40%]" fetchpriority="high" />
		</div>
	</div>
</section>

<div class="wrap flex flex-col gap-20 pt-16 pb-20 md:gap-[88px] md:pt-20 md:pb-[88px]">
	<section aria-labelledby="verdier" class="flex flex-col gap-7">
		<h2 id="verdier" class="h2">Det vi står for</h2>
		<div class="grid grid-cols-[repeat(auto-fit,minmax(230px,1fr))] gap-8">
			{#each values as v}
				<div class="flex flex-col gap-1.5 border-t-[3px] border-ink pt-4">
					<h3 class="font-display text-2xl font-extrabold">{v.title}</h3>
					<p class="text-muted">{v.desc}</p>
				</div>
			{/each}
		</div>
	</section>

	<!-- Milepæler: årstall i egen kolonne, linjer mellom radene -->
	<section aria-labelledby="milepaeler" class="flex flex-wrap gap-12">
		<div class="flex min-w-0 flex-[1_1_260px] flex-col gap-4">
			<h2 id="milepaeler" class="h2">Milepæler</h2>
			<p class="text-muted">
				Klubben har fostret verdensmestere, europamestere og norgesmestere, men holder fast ved røttene: lave skuldre, alle skal med, og det skal være moro.
			</p>
			<!-- Svart strektegning: alltid på hvit rund bunn, så den leses i begge modusene -->
			<img
				src="/arkiv/stovner-disc-club-logo.png"
				alt="Fra arkivet: et gammelt klubbmerke (Stovner Disc Club, Frisbee Team Oslo, Norway)"
				width="720"
				height="716"
				class="mt-4 size-40 rounded-full bg-white p-3"
				loading="lazy"
				decoding="async"
			/>
		</div>
		<div class="min-w-0 flex-[999_1_560px]">
			<ol>
				{#each milestones as m}
					<li class="grid grid-cols-[4.5rem_1fr] gap-x-4 border-b border-line py-3.5">
						<span class="date text-xl tabular-nums">{m.year}</span>
						<span>{m.text}</span>
					</li>
				{/each}
			</ol>
			<p class="mt-4 text-base text-muted">
				Nasjonale førstegangsår fra <a href="https://dgno.no/milepaeler" target="_blank" rel="noopener noreferrer" class="link">dgno.no<span class="sr-only"> (åpnes i ny fane)</span></a>.
			</p>
		</div>
	</section>

	<section id="styret" aria-labelledby="styret-h" class="flex scroll-mt-24 flex-wrap gap-12">
		<div class="min-w-0 flex-[1_1_260px]">
			<h2 id="styret-h" class="h2">Styret</h2>
			<p class="mt-4 text-muted">Spørsmål om turneringer går til <a href="mailto:td@stovnerfrisbee.no" class="link">td@stovnerfrisbee.no</a>.</p>
		</div>
		<ul class="grid min-w-0 flex-[999_1_560px] grid-cols-[repeat(auto-fit,minmax(240px,1fr))] gap-x-8 gap-y-6">
			{#each boardMembers as member}
				<li class="flex items-center gap-3.5">
					<div class="ph size-20 shrink-0 rounded-full">
						<img src={member.image} alt="" width="160" height="160" loading="lazy" decoding="async" />
					</div>
					<div class="min-w-0">
						<p class="font-bold">{member.name}</p>
						<p class="text-muted">
							{member.role}{#if member.email}
								· <a href="mailto:{member.email}" class="link">e-post<span class="sr-only"> til {member.name}</span></a>{/if}
						</p>
					</div>
				</li>
			{/each}
		</ul>
	</section>

	<section id="kontakt" aria-labelledby="kh" class="flex flex-wrap gap-10 rounded-md bg-panel p-8 md:p-10">
		<div class="flex min-w-0 flex-[999_1_400px] flex-col gap-2.5">
			<h2 id="kh" class="font-display text-[34px] leading-[1.05] font-extrabold md:text-[40px]">Ta kontakt</h2>
			<p class="text-muted2">Lurer du på noe om baner, arrangementer eller medlemskap? Send oss en e-post.</p>
			<a href="mailto:kontakt@stovnerfrisbee.no" class="font-display text-[22px] font-extrabold break-all text-link underline underline-offset-4 sm:text-[28px]">kontakt@stovnerfrisbee.no</a>
		</div>
		<div class="flex min-w-0 flex-[1_1_220px] flex-col gap-1 text-muted2">
			<strong class="text-ink">Stovner Frisbeeklubb</strong>
			<span>Idas vei 35, 0981 Oslo</span>
			<span>Org.nr. 894 417 382</span>
		</div>
	</section>
</div>

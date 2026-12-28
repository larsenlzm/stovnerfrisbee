<script lang="ts">
	import ShareMeta from '$lib/components/ShareMeta.svelte';
	import { track } from '$lib/analytics';

	const toc = [
		{ href: '#start', label: 'Kom i gang' },
		{ href: '#disc', label: 'Første disc' },
		{ href: '#kast', label: 'Kast' },
		{ href: '#regler', label: 'Regler' },
		{ href: '#hensyn', label: 'Vis hensyn' },
		{ href: '#videre', label: 'Når du har spilt litt' }
	];

	const steps = [
		{
			title: 'Skaff deg en disc',
			text: 'Du trenger bare én. Kjøp en midrange, eller avtal å låne en av oss på Torsdagsgolf.',
			link: { href: '#disc', label: 'Slik velger du' }
		},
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
			text: 'Torsdager i sesongen, 17:30–20:30, for alle nivåer. Den beste måten å bli kjent med folk på banen.',
			link: { href: '/arrangementer', label: 'Se arrangementer' }
		}
	];

	// Tverrsnitt av discene, samme form som i designet
	const discs = [
		{
			name: 'Putter',
			text: 'Smal og butt kant. Flyr sakte og rett, og brukes til putting og korte kast.',
			alt: 'Tverrsnitt av en putter med smal, butt kant',
			d: 'M10 31 Q15 21 21 18 Q100 11 179 18 Q185 21 190 31 L188 42 L179 42 L179 24 Q100 17 21 24 L21 42 L12 42 Z'
		},
		{
			name: 'Midrange',
			text: 'Litt bredere kant. Går lenger enn putteren og er fortsatt lett å styre. Start her.',
			alt: 'Tverrsnitt av en midrange med middels bred kant',
			d: 'M10 34 Q18 21 28 18 Q100 11 172 18 Q182 21 190 34 L184 42 L172 42 L172 24 Q100 17 28 24 L28 42 L16 42 Z'
		},
		{
			name: 'Driver',
			text: 'Bred og skarp kant. Laget for lange kast, men må kastes hardt for å fly riktig. Vent litt.',
			alt: 'Tverrsnitt av en driver med bred, skarp kant',
			d: 'M10 37 Q23 21 39 18 Q100 11 161 18 Q177 21 190 37 L178 42 L161 42 L161 24 Q100 17 39 24 L39 42 L22 42 Z'
		}
	];

	const throws = [
		{
			name: 'Backhand',
			text: 'Stå med siden mot målet og beina i skulderbredde. Før armen bakover i brysthøyde, trekk discen fram i en rett linje og flytt vekten over på forfoten. Dette kastet kan gå lengst.'
		},
		{
			name: 'Forehand',
			text: 'Stå vendt mot målet og kast fra siden av kroppen, litt som når du kaster en ball. Noen synes det er lettere enn backhand. Fint til innspill og trange linjer.'
		},
		{
			name: 'Putt',
			text: 'Det korte kastet i kurven. Det finnes mange måter å gjøre det på, så prøv deg fram til det som føles riktig.'
		}
	];

	const rules = [
		'Hvert hull starter fra et merket utkast. Den med færrest kast på forrige hull kaster først.',
		'Neste kast tas fra der discen landet. Den som er lengst fra kurven, kaster først.',
		'Ha ett støttepunkt på bakken rett bak der discen ligger.',
		'Mer enn 10 meter fra kurven kan du løpe inn. Nærmere må du bli stående bak der discen lå.',
		'Utenfor banen gir ett straffekast. Du kaster videre fra der discen krysset grensen.',
		'Hullet er ferdig når discen ligger i kurven eller henger i kjettingene.'
	];

	const scores = [
		{ value: '−1', name: 'Birdie', text: '2 kast, ett under par.' },
		{ value: '0', name: 'Par', text: '3 kast, akkurat på par.' },
		{ value: '+1', name: 'Bogey', text: '4 kast, ett over par.' }
	];

	const etiquette = [
		'Ikke kast hvis du kan treffe folk eller dyr. Rop «FORE!» med en gang hvis kastet går mot noen.',
		'Vent til gruppa foran er ferdig. Er gruppa bak raskere enn dere, slipp dem forbi. Spør før du selv går forbi noen.',
		'Ta det rolig når andre kaster. Knekk ingen greiner, og ta med søppelet hjem.'
	];

	const problems = [
		{
			q: 'Driveren går kortere enn midrangen?',
			a: 'Helt vanlig. Raske discer faller tidlig hvis de ikke får nok fart. Bytt til en med lavere speed.'
		},
		{
			q: 'Discen stiger og stopper?',
			a: 'Da er nesevinkelen for høy, altså at forkanten peker opp. Hold nesen flat eller litt ned når du slipper.'
		},
		{ q: 'Discen går aldri dit du siktet?', a: 'Dropp tilløpet. Kast stillestående til backhanden sitter.' },
		{ q: 'Mye å tenke på?', a: 'Glem tallene og bare kast. Det skal være moro.' }
	];

	// Banen sett ovenfra: sikte (stiplet), flukt, kurv og vinkel ved slipp
	const angles = [
		{
			name: 'Hyzer',
			alt: 'Hyzer: banen svinger til venstre',
			aim: 'M100 192 L180 88',
			path: 'M100 192 C140 140 128 70 46 26',
			basket: [46, 26],
			tilt: -24,
			lead: '',
			text: 'Venstre kant ned. Sikt til høyre for kurven og la discen svinge tilbake. Forutsigbart, og et trygt valg inn mot kurven.'
		},
		{
			name: 'Flatt',
			alt: 'Flatt kast: nesten rett, med litt venstre på slutten',
			aim: 'M100 192 L111 22',
			path: 'M100 192 C104 130 108 72 88 24',
			basket: [88, 24],
			tilt: 0,
			lead: 'Start her.',
			text: 'Parallelt med bakken. Går nesten rett og faller litt til venstre på slutten.'
		},
		{
			name: 'Anhyzer',
			alt: 'Anhyzer: banen svinger til høyre',
			aim: 'M100 192 L20 88',
			path: 'M100 192 C60 140 72 70 154 26',
			basket: [154, 26],
			tilt: 24,
			lead: '',
			text: 'Høyre kant ned. Sikt til venstre for kurven og la discen svinge mot høyre. Vanskeligere å styre, men fin rundt et hjørne.'
		}
	];

	const flightNumbers = [
		{ value: '5', name: 'Speed', text: 'Hvor hardt du må kaste for at den skal fly som den skal. Lavt tall er lettest.' },
		{ value: '5', name: 'Glide', text: 'Hvor lenge den holder seg i lufta.' },
		{ value: '0', name: 'Turn', text: 'Hvor mye den svinger til høyre i starten. Minus betyr mer sving.' },
		{ value: '0', name: 'Fade', text: 'Hvor hardt den faller til venstre på slutten.' }
	];

	const glossary = [
		{
			title: 'På banen',
			sub: 'Ting du ser på skiltene',
			words: [
				['Tee', 'Utkastet, der hvert hull starter.'],
				['OB', 'Utenfor banen. Koster ett straffekast.'],
				['Mando', 'Et merke du må passere på riktig side.'],
				['Droppsone', 'Merket plass du kaster fra, for eksempel etter bom på mando.']
			]
		},
		{
			title: 'Disc og kast',
			sub: 'For backhand med høyre hånd',
			words: [
				['Overstabil', 'En disc som faller hardt til venstre.'],
				['Understabil', 'En disc som lett svinger til høyre.'],
				['Innspill', 'Kast som skal legge discen nær kurven.'],
				['Flexkast', 'Kastes med anhyzer. Går først til høyre, så tilbake til venstre.']
			]
		}
	];

	const onToggle = (e: Event & { currentTarget: HTMLDetailsElement }, title: string) =>
		track('disclosure_toggle', { id: e.currentTarget.id, title, open: e.currentTarget.open });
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

{#snippet chevron()}
	<svg
		width="28"
		height="28"
		viewBox="0 0 24 24"
		fill="none"
		stroke="currentColor"
		stroke-width="2.5"
		stroke-linecap="round"
		stroke-linejoin="round"
		aria-hidden="true"
		class="shrink-0 transition-transform group-open:rotate-180"
	>
		<path d="M6 9l6 6 6-6" />
	</svg>
{/snippet}

{#snippet summary(id: string, title: string, teaser: string)}
	<summary class="flex min-h-11 cursor-pointer list-none items-center gap-5 py-[22px] [&::-webkit-details-marker]:hidden">
		<span class="flex min-w-0 flex-1 flex-col gap-1">
			<h3 {id} class="h3 text-[clamp(24px,6vw,30px)] group-hover/s:text-clay-text">{title}</h3>
			<span class="text-muted">{teaser}</span>
		</span>
		{@render chevron()}
	</summary>
{/snippet}

<div class="wrap flex flex-col gap-[88px] pt-16 pb-[88px]">
	<!-- Topp: overskriften dominerer, kvadratisk bilde til høyre -->
	<section class="flex flex-wrap items-center gap-12">
		<div class="flex min-w-0 flex-[999_1_480px] flex-col gap-5">
			<p class="label">Ny til discgolf</p>
			<h1 class="h1 text-[clamp(40px,12.5vw,84px)]">Som golf, bare med en disc og en kurv</h1>
			<p class="max-w-[560px] text-[21px]">
				Du kaster fra utkastet og prøver å få discen i kurven på færrest mulig kast. Banen er gratis og åpen for alle, så du trenger bare en disc for å komme i gang.
			</p>
		</div>
		<div class="ph aspect-square min-w-0 flex-[1_1_380px] rounded">
			<img src="/arkiv/kurv-stovner.jpg" alt="Kurv med gult flagg mellom trærne på Stovner" width="640" height="640" fetchpriority="high" />
		</div>
	</section>

	<!-- Innhold på siden -->
	<nav aria-label="På denne siden" data-track-section="toc" class="flex flex-wrap items-center gap-x-7 border-y border-line py-2">
		<span class="text-muted">På denne siden:</span>
		{#each toc as item}
			<a href={item.href} class="inline-flex min-h-11 items-center font-semibold text-link underline underline-offset-3 hover:text-clay-text">{item.label}</a>
		{/each}
	</nav>

	<!-- Slik kommer du i gang -->
	<section aria-labelledby="start" class="flex scroll-mt-24 flex-col gap-7">
		<h2 id="start" class="h2 scroll-mt-24">Slik kommer du i gang</h2>
		<ol class="grid grid-cols-[repeat(auto-fit,minmax(230px,1fr))] gap-8">
			{#each steps as step, i}
				<li class="flex flex-col gap-2 border-t-[3px] border-link pt-4">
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

	<!-- Første disc -->
	<section aria-labelledby="disc" class="flex flex-col gap-10">
		<div class="flex max-w-[760px] flex-col gap-3.5 text-xl">
			<h2 id="disc" class="h2 scroll-mt-24">Start med én midrange</h2>
			<p>
				Det finnes over tusen godkjente discer, men du trenger bare én. En midrange er lett å kaste, og du kan putte med den også. Innova Mako3 og Discraft Buzzz er gode førstevalg.
			</p>
			<p>
				<strong>Har du ingen disc?</strong> Du kan låne på Torsdagsgolf i sesongen, men det må avtales på forhånd.
				<a href="mailto:kontakt@stovnerfrisbee.no" class="link">Send oss en e-post</a>, så legger vi av noen til deg.
			</p>
			<p><strong>Vil du ta med en venn?</strong> Medlemmer kan låne discer til folk de vil introdusere for sporten.</p>
		</div>
		<div class="flex flex-wrap gap-10">
			{#each discs as disc}
				<div class="flex min-w-0 flex-[1_1_240px] flex-col gap-2.5">
					<svg viewBox="8 12 184 32" role="img" aria-label={disc.alt} class="block h-auto w-full max-w-[240px]">
						<path d={disc.d} fill="var(--link)" />
					</svg>
					<h3 class="h3">{disc.name}</h3>
					<p class="text-muted">{disc.text}</p>
				</div>
			{/each}
		</div>
	</section>

	<!-- Kast -->
	<section aria-labelledby="kast" class="flex flex-wrap gap-x-14 gap-y-8">
		<div class="min-w-0 flex-[1_1_260px]">
			<h2 id="kast" class="h2 mb-3 scroll-mt-24">Tre kast holder lenge</h2>
			<p class="text-muted">
				Lær grepet først, og slipp discen flatt, parallelt med bakken. På YouTube har Scott Stokely, Latitude 64 og Paul Ulibarri gode videoer for nybegynnere.
			</p>
		</div>
		<div class="flex min-w-0 flex-[999_1_560px] flex-col">
			{#each throws as t}
				<div class="flex flex-wrap gap-x-8 gap-y-1 border-b border-line py-[18px]">
					<h3 class="h3 flex-[0_0_150px] text-2xl leading-[1.3]">{t.name}</h3>
					<p class="min-w-0 flex-[1_1_300px]">{t.text}</p>
				</div>
			{/each}
		</div>
	</section>

	<!-- Reglene -->
	<section aria-labelledby="regler" class="flex flex-wrap gap-14">
		<div class="min-w-0 flex-[1_1_260px]">
			<h2 id="regler" class="h2 mb-3 scroll-mt-24">Reglene, kort fortalt</h2>
			<p class="text-muted">Det er alt du trenger for din første runde. De fullstendige reglene lages av PDGA, det internasjonale forbundet.</p>
		</div>
		<div class="flex min-w-0 flex-[999_1_560px] flex-col gap-7">
			<ul>
				{#each rules as rule, i}
					<li class="py-3.5 {i < rules.length - 1 ? 'border-b border-line' : ''}">{rule}</li>
				{/each}
			</ul>
			<div class="flex flex-col gap-5 border-t-[3px] border-link pt-5">
				<p>
					<strong>Slik teller du:</strong> Hvert hull har et par, det antallet kast en god spiller forventes å bruke. Du teller hvor mange kast du er over eller under par, og legger sammen alle hullene. Lavest score vinner. På et par 3-hull blir det slik:
				</p>
				<dl class="grid grid-cols-[repeat(auto-fit,minmax(92px,1fr))] gap-x-4 gap-y-5">
					{#each scores as s}
						<div class="flex flex-col gap-1">
							<dt class="flex flex-col gap-x-2.5 gap-y-0.5 sm:flex-row sm:flex-wrap sm:items-baseline">
								<span class="font-display text-[52px] leading-none font-extrabold text-clay-text">{s.value}</span>
								<strong>{s.name}</strong>
							</dt>
							<dd class="text-[17px] text-muted">{s.text}</dd>
						</div>
					{/each}
				</dl>
				<p>
					Ender du på +5 etter runden, har du brukt fem kast mer enn par. Mange bogeyer er helt vanlig i starten. Kommer discen i kurven på første kast, heter det ace.
				</p>
			</div>
		</div>
	</section>

	<!-- Vis hensyn -->
	<section aria-labelledby="hensyn" class="flex flex-wrap gap-x-14 gap-y-6">
		<div class="min-w-0 flex-[1_1_260px]">
			<h2 id="hensyn" class="h2 scroll-mt-24">Vis hensyn</h2>
		</div>
		<ul class="min-w-0 flex-[999_1_560px]">
			{#each etiquette as item, i}
				<li class="py-3.5 {i < etiquette.length - 1 ? 'border-b border-line' : ''}">{item}</li>
			{/each}
		</ul>
	</section>

	<!-- Klar for første runde -->
	<section aria-labelledby="klar" class="flex flex-wrap items-center gap-10 border-t-2 border-ink pt-10">
		<div class="flex min-w-0 flex-[999_1_420px] flex-col gap-2.5">
			<h2 id="klar" class="h3 text-4xl">Klar for første runde?</h2>
			<p class="text-muted2">
				Ta med drikke og gode sko, for det er ikke vann eller toalett ved banen. Mangler du disc, kan du
				<a href="mailto:kontakt@stovnerfrisbee.no" class="link">avtale å låne på Torsdagsgolf</a>. Liker du det, er du velkommen som
				<a href="/bli-medlem" class="link">medlem</a>.
			</p>
		</div>
		<div class="flex flex-[1_1_260px] flex-wrap items-center gap-4">
			<a href="/banene" class="btn btn-clay">Finn veien til banen</a>
			<a href="mailto:kontakt@stovnerfrisbee.no" class="link inline-flex min-h-11 items-center">Spør oss om noe</a>
		</div>
	</section>

	<!-- Når du har spilt litt: sammenleggbare seksjoner -->
	<section aria-labelledby="videre" class="flex flex-col gap-8 border-t-2 border-ink pt-12">
		<div class="flex max-w-[760px] flex-col gap-3">
			<h2 id="videre" class="h2 scroll-mt-24">Når du har spilt litt</h2>
			<p class="text-xl">Dette trenger du ikke på første runde. Kom tilbake når du lurer på hvorfor discen svinger.</p>
		</div>
		<div class="border-t border-line">
			<details id="feil-detaljer" open class="group group/s border-b border-line" ontoggle={(e) => onToggle(e, 'Går det ikke som du vil?')}>
				{@render summary('feil', 'Går det ikke som du vil?', 'Fire vanlige problemer, og hva du kan gjøre')}
				<div class="grid grid-cols-[repeat(auto-fit,minmax(min(100%,420px),1fr))] gap-x-14 gap-y-7 pt-2 pb-9">
					{#each problems as p}
						<div>
							<strong class="text-xl">{p.q}</strong>
							<p class="mt-1 text-muted">{p.a}</p>
						</div>
					{/each}
				</div>
			</details>

			<details id="vinkel-detaljer" class="group group/s border-b border-line" ontoggle={(e) => onToggle(e, 'Vinkelen styrer svingen')}>
				{@render summary('vinkel', 'Vinkelen styrer svingen', 'Hyzer, flatt og anhyzer')}
				<div class="pt-2 pb-9">
					<!-- Fast mørkegrønt felt: tekstfargene settes her -->
					<div class="flex flex-col gap-8 rounded-md bg-green p-[clamp(24px,4vw,40px)] text-[#F2F0E8]">
						<p class="max-w-[640px] text-on-green">
							Sett ovenfra, for backhand med høyre hånd. Den stiplede linja er dit du sikter, og prikken er kurven. Den lille discen viser vinkelen når du slipper, sett bakfra.
						</p>
						<div class="flex flex-wrap gap-10">
							{#each angles as a}
								<div class="flex min-w-0 flex-[1_1_220px] flex-row items-center gap-4 sm:flex-col sm:items-stretch sm:gap-2.5">
									<svg viewBox="0 0 200 230" role="img" aria-label={a.alt} class="block h-auto w-28 max-w-[240px] shrink-0 sm:w-full">
										<path d={a.aim} fill="none" stroke="#C9D8CC" stroke-width="2.5" stroke-dasharray="3 8" stroke-linecap="round" />
										<path d={a.path} fill="none" stroke="#E8A27C" stroke-width="5" stroke-linecap="round" />
										<circle cx={a.basket[0]} cy={a.basket[1]} r="8" fill="#F2F0E8" />
										<rect x="84" y="196" width="32" height="20" rx="2" fill="#C9D8CC" />
										<ellipse cx="158" cy="206" rx="26" ry="6" fill="#F2F0E8" transform="rotate({a.tilt} 158 206)" />
									</svg>
									<div class="flex min-w-0 flex-1 flex-col gap-1.5">
										<h4 class="h3 text-2xl">{a.name}</h4>
										<p class="text-on-green">
											{#if a.lead}<strong class="text-[#F2F0E8]">{a.lead}</strong>{/if}
											{a.text}
										</p>
									</div>
								</div>
							{/each}
						</div>
					</div>
				</div>
			</details>

			<details id="tall-detaljer" class="group group/s border-b border-line" ontoggle={(e) => onToggle(e, 'Tallene på discen')}>
				{@render summary('tall', 'Tallene på discen', 'Speed, glide, turn og fade')}
				<div class="pt-2 pb-9">
					<div class="flex flex-col gap-6 rounded-md bg-panel p-[clamp(24px,4vw,36px)]">
						<p class="text-muted2">De fire tallene sier hvordan discen flyr. Her er en Mako3:</p>
						<dl class="grid grid-cols-[repeat(auto-fit,minmax(120px,1fr))] gap-6">
							{#each flightNumbers as n}
								<div class="flex flex-col gap-1">
									<dt class="flex items-baseline gap-2.5">
										<span class="font-display text-[52px] leading-none font-extrabold text-clay-text">{n.value}</span>
										<strong>{n.name}</strong>
									</dt>
									<dd class="text-[17px] text-muted2">{n.text}</dd>
								</div>
							{/each}
						</dl>
						<p class="text-base text-muted">Retningene gjelder backhand med høyre hånd. Kaster du med venstre, er det motsatt.</p>
					</div>
				</div>
			</details>

			<details id="ord-detaljer" class="group group/s border-b border-line" ontoggle={(e) => onToggle(e, 'Ord du hører på banen')}>
				{@render summary('ord', 'Ord du hører på banen', 'Fra mando til flexkast')}
				<div class="flex flex-col gap-7 pt-2 pb-9">
					<div class="grid grid-cols-[repeat(auto-fit,minmax(min(100%,380px),1fr))] gap-x-14 gap-y-10">
						{#each glossary as group}
							<div class="flex flex-col gap-1.5">
								<h4 class="h3">{group.title}</h4>
								<p class="text-base text-muted">{group.sub}</p>
								<dl>
									{#each group.words as [word, meaning]}
										<div class="border-b border-line py-3">
											<dt class="font-bold">{word}</dt>
											<dd class="text-muted">{meaning}</dd>
										</div>
									{/each}
								</dl>
							</div>
						{/each}
					</div>
					<p>
						Vil du ha flere? Se <a href="https://wearediscgolf.no/guide/discgolfens-ordbok-2/" class="link">hele ordboka hos WeAreDiscgolf</a>.
					</p>
				</div>
			</details>
		</div>
	</section>

	<p class="text-base text-muted">
		Deler av siden bygger på
		<a href="https://www.reddit.com/r/discgolf/comments/rztja3/an_absolute_beginners_guide_to_disc_golf/" class="link">en nybegynnerguide av Isaac på r/discgolf</a>
		og <a href="https://wearediscgolf.no/guide/vinkler/" class="link">guidene til WeAreDiscgolf</a>.
	</p>
</div>

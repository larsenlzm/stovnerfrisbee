<script lang="ts">
	import PageHeader from '$lib/components/PageHeader.svelte';
</script>

<svelte:head>
	<title>Kontakt · Stovner Frisbeeklubb</title>
</svelte:head>

<PageHeader title="Kontakt og sponsorer" subtitle="Spørsmål, samarbeid eller henvendelser. Vi svarer normalt innen et par dager." image="/sponsor.jpg" alt="Sponsor" />

<div class="wrap flex flex-col gap-20 pb-20 md:gap-[88px] md:pb-[88px]">
	<section aria-labelledby="kontakt-h" class="flex flex-wrap gap-12">
		<div class="min-w-0 flex-[1_1_260px]">
			<h2 id="kontakt-h" class="h2">Ta kontakt</h2>
		</div>
		<div class="flex min-w-0 flex-[999_1_560px] flex-col gap-4">
			<a href="mailto:kontakt@stovnerfrisbee.no" class="font-display text-[26px] font-extrabold break-all text-link underline underline-offset-4 md:text-4xl">kontakt@stovnerfrisbee.no</a>
			<p class="max-w-[38rem] text-muted">
				Følg oss på
				<a href="https://www.facebook.com/Stovnerfrisbeeklubb" target="_blank" rel="noopener noreferrer" class="link">Facebook<span class="sr-only"> (åpnes i ny fane)</span></a>
				og
				<a href="https://www.instagram.com/stovnerfrisbee" target="_blank" rel="noopener noreferrer" class="link">Instagram<span class="sr-only"> (åpnes i ny fane)</span></a>
				for oppdateringer, bilder og nyheter fra klubben. Styret finner du på
				<a href="/om-klubben#styret" class="link">Om klubben</a>.
			</p>
			<dl class="mt-2 border-t border-line">
				<div class="grid grid-cols-[8rem_1fr] gap-4 border-b border-line py-3.5">
					<dt class="font-bold">Adresse</dt>
					<dd>Idas vei 35, 0981 Oslo</dd>
				</div>
				<div class="grid grid-cols-[8rem_1fr] gap-4 border-b border-line py-3.5">
					<dt class="font-bold">Org.nr.</dt>
					<dd>894 417 382</dd>
				</div>
			</dl>
		</div>
	</section>

	<!-- Én tydelig handling: sponsorforespørsel -->
	<section aria-labelledby="sponsor-h" class="flex flex-wrap items-start gap-10 rounded-md bg-panel p-8 md:p-10">
		<div class="flex min-w-0 flex-[999_1_420px] flex-col gap-4">
			<h2 id="sponsor-h" class="font-display text-[34px] leading-[1.05] font-extrabold md:text-[40px]">Sponsorsamarbeid</h2>
			<p class="text-muted2">
				Stovner Frisbeeklubb er en aktiv lokalidrettsklubb med røtter tilbake til 1985 og medlem av Norges
				idrettsforbund gjennom Oslo idrettskrets. Vi driver to baner og arrangerer ligaer, turneringer og
				klubbmesterskap, i samarbeid med blant andre Sune Sport/WE ARE DISC GOLF, Stovner Rockefabrikk og
				Bydel Stovner.
			</p>
			<p class="text-muted2">
				Som sponsor får du synlighet overfor et engasjert og voksende discgolfmiljø i Oslo-regionen. Vi er
				åpne for ulike former for samarbeid, og finner gjerne noe som fungerer for begge parter.
			</p>
		</div>
		<a href="mailto:kontakt@stovnerfrisbee.no?subject=Sponsorforespørsel" class="btn btn-clay self-center whitespace-nowrap">
			Send en forespørsel
		</a>
	</section>
</div>

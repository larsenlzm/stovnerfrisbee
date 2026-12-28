<script lang="ts">
	import LeagueResults from '$lib/components/LeagueResults.svelte';
	import data from '$lib/data/varligaen2026.json';
</script>

<svelte:head>
	<title>Vårligaen 2026 · Stovner Frisbeeklubb</title>
</svelte:head>

<LeagueResults {data} title="Vårligaen 2026" countingRounds={6} />

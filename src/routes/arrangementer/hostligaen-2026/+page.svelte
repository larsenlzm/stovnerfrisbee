<script lang="ts">
	import LeagueResults from '$lib/components/LeagueResults.svelte';
	import data from '$lib/data/hostligaen2026.json';
</script>

<svelte:head>
	<title>Høstligaen 2026 · Stovner Frisbeeklubb</title>
</svelte:head>

<LeagueResults {data} title="Høstligaen 2026" countingRounds={5} />

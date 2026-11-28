<script lang="ts">
	import { page } from '$app/stores';

	// Forhåndsvisning når en side deles på Facebook, Messenger o.l. (Open Graph).
	// Bildet må være en absolutt adresse; vi bruker hoveddomenet så delingene samles der.
	const SITE = 'https://www.stovnerfrisbee.no';
	const DEFAULT_IMAGE = '/forside/share.jpg';

	interface Props {
		title: string;
		description?: string;
		image?: string;
		alt?: string;
	}

	let { title, description, image, alt }: Props = $props();
</script>

<svelte:head>
	<meta property="og:type" content="website" />
	<meta property="og:site_name" content="Stovner Frisbeeklubb" />
	<meta property="og:locale" content="nb_NO" />
	<meta property="og:url" content={SITE + $page.url.pathname} />
	<meta property="og:title" content={title} />
	{#if description}
		<meta property="og:description" content={description} />
	{/if}
	<meta property="og:image" content={SITE + (image ?? DEFAULT_IMAGE)} />
	<meta property="og:image:alt" content={image ? (alt ?? title) : 'Spillere på banen på Stovner'} />
	<meta name="twitter:card" content="summary_large_image" />
</svelte:head>

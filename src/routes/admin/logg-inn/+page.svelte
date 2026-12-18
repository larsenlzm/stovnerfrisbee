<script lang="ts">
	let { data } = $props();
</script>

<main class="grid min-h-dvh place-items-center p-6">
	<div class="a-card w-full max-w-md">
		<img src="/stovnerlogo.jpg" alt="" class="size-14 rounded-full" />
		<h1 class="font-display text-[30px] leading-tight font-extrabold">Admin for Stovner Frisbeeklubb</h1>
		{#if data.error}
			<p role="alert" class="a-draft rounded-lg p-3">
				Du fikk ikke logget inn. Bare e-poster som er lagt til av admin slipper inn. Spør styret hvis du trenger tilgang.
			</p>
		{:else}
			<p class="text-[#5A615B]">Logg inn med Google-kontoen styret har gitt tilgang.</p>
		{/if}
		<form method="POST">
			<input type="hidden" name="providerId" value="google" />
			<input type="hidden" name="redirectTo" value="/admin" />
			<button class="a-btn a-btn-primary w-full">Logg inn med Google</button>
		</form>
		<a href="/" data-sveltekit-reload class="text-[15px]">Tilbake til nettsiden</a>
	</div>
</main>

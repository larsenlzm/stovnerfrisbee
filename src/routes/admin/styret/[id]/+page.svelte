<script lang="ts">
	import { enhance } from '$app/forms';
	import { page } from '$app/state';
	import AdminHeader from '$lib/components/admin/AdminHeader.svelte';
	import Badge from '$lib/components/admin/Badge.svelte';

	let { data, form } = $props();
	const approver = $derived(page.data.admin?.role === 'approver');
	const message = $derived(form?.message ?? page.url.searchParams.get('melding'));
	let preview = $state<string | null>(null);
	let busy = $state(false);

	function pick(e: Event) {
		const file = (e.currentTarget as HTMLInputElement).files?.[0];
		if (preview) URL.revokeObjectURL(preview);
		preview = file ? URL.createObjectURL(file) : null;
	}
	const submitting = () => {
		busy = true;
		return async ({ update }: { update: (o?: { reset?: boolean }) => Promise<void> }) => {
			await update({ reset: false });
			busy = false;
		};
	};
</script>

<form method="POST" action="?/lagre" enctype="multipart/form-data" use:enhance={submitting} class="contents">
	<AdminHeader title={data.id ? data.data.name : 'Nytt styremedlem'} crumb={{ href: '/admin/styret', label: 'Styret' }}>
		{#if data.badge}<Badge badge={data.badge} />{/if}
		<button class="a-btn a-btn-outline" disabled={busy}>Lagre</button>
		{#if approver}
			<button class="a-btn a-btn-primary" formaction="?/publiser" disabled={busy}>{data.removeRequested ? 'Godkjenn: ta ned' : 'Publiser'}</button>
		{:else}
			<button class="a-btn a-btn-primary" name="send" value="1" disabled={busy}>Send til godkjenning</button>
		{/if}
	</AdminHeader>

	{#if message}
		<p role="status" class="mx-5 mt-5 rounded-lg p-3 sm:mx-8 {form && 'error' in form ? 'a-draft' : 'a-published'}">{message}</p>
	{/if}

	<main class="flex flex-wrap items-start gap-8 p-5 sm:p-8">
		<section class="a-card min-w-0 flex-[999_1_480px]">
			<label class="a-lb">Navn <input class="a-in" name="name" value={data.data.name} required /></label>
			<label class="a-lb">Rolle
				<input class="a-in" name="role" list="roller" value={data.data.role} required />
				<datalist id="roller"><option value="Leder"></option><option value="Nestleder"></option><option value="Styremedlem"></option><option value="Varamedlem"></option></datalist>
			</label>
			<label class="a-lb">E-post (valgfritt) <input class="a-in" name="email" type="email" value={data.data.email ?? ''} /></label>
			<label class="a-lb">Rekkefølge <span class="a-hint">Laveste tall vises først.</span>
				<input class="a-in max-w-32" name="order" type="number" step="1" value={data.data.order} required />
			</label>
			<label class="a-lb">Bilde <span class="a-hint">JPG, PNG eller WebP. Det beskjæres til et kvadrat.</span>
				<input class="a-in" name="image" type="file" accept="image/jpeg,image/png,image/webp" onchange={pick} />
			</label>

			{#if data.id && data.published}
				<div class="border-t border-[#EAE6DA] pt-4">
					<button class="a-btn a-btn-outline" formaction="?/taNed" disabled={busy || data.removeRequested}>
						{approver ? 'Ta ned fra nettsiden' : data.removeRequested ? 'Venter på godkjenning' : 'Be om å ta ned'}
					</button>
				</div>
			{/if}
			{#if approver && data.pending}
				<button class="a-btn a-btn-outline self-start" formaction="?/avvis" disabled={busy}>Send tilbake</button>
			{/if}
		</section>

		<aside class="a-card min-w-0 flex-[1_1_260px] items-center text-center">
			<div class="text-[14px] font-bold tracking-[0.04em] text-[#5A615B] uppercase">Bilde</div>
			{#if preview || data.hasImage}
				<img src={preview ?? `/admin/styret/${data.id}/bilde?v=${data.v}`} alt="" class="size-40 rounded-full object-cover" />
			{:else}
				<div class="grid size-40 place-items-center rounded-full bg-[#E9E6DC] text-[#5A615B]">Mangler bilde</div>
			{/if}
		</aside>
	</main>
</form>

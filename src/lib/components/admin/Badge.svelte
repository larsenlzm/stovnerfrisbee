<script lang="ts">
	import type { Badge } from '$lib/content/admin-view';
	let { badge }: { badge: Badge } = $props();
</script>

<span class="a-badge a-{badge.tone}">{badge.label}</span>

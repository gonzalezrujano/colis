<script lang="ts">
	import type { Highlight } from '$lib/types';
	let { highlights = [] }: { highlights?: Highlight[] } = $props();
</script>

{#if highlights.length > 0}
	<div class="px-4 py-3 overflow-x-auto">
		<div class="flex gap-4">
			{#each highlights as h (h.id)}
				<div class="flex flex-col items-center gap-1 shrink-0">
					<div class="w-16 h-16 rounded-full border-2 border-gray-200 overflow-hidden bg-gray-100">
						{#if h.cover_url}
							<img src={h.cover_url} alt={h.name} class="w-full h-full object-cover"/>
						{:else}
							<div class="w-full h-full bg-gradient-to-br from-pink-400 to-purple-500"></div>
						{/if}
					</div>
					<span class="text-[11px] text-gray-700 truncate w-16 text-center">{h.name}</span>
				</div>
			{/each}
		</div>
	</div>
	<div class="border-t border-gray-200"></div>
{/if}

<script lang="ts">
	import type { Post } from '$lib/types';

	let { post = null, onClose }: { post?: Post | null; onClose: () => void } = $props();

	let carouselIndex = $state(0);

	$effect(() => { if (post) carouselIndex = 0; });

	function handleKeydown(e: KeyboardEvent) {
		if (e.key === 'Escape') onClose();
		if (post?.type === 'carousel') {
			const urls = post.urls ?? [post.url];
			if (e.key === 'ArrowRight') carouselIndex = (carouselIndex + 1) % urls.length;
			if (e.key === 'ArrowLeft') carouselIndex = (carouselIndex - 1 + urls.length) % urls.length;
		}
	}
</script>

<svelte:window onkeydown={handleKeydown} />

{#if post}
	<div
		class="fixed inset-0 z-50 bg-black/70 flex items-center justify-center p-4"
		role="dialog"
		aria-modal="true"
		onclick={(e) => e.target === e.currentTarget && onClose()}
	>
		<div class="relative bg-white rounded-xl overflow-hidden max-w-md w-full max-h-[90vh] flex flex-col shadow-2xl">
			<button
				class="absolute top-3 right-3 z-10 text-white bg-black/40 rounded-full p-1 hover:bg-black/60"
				onclick={onClose}
				aria-label="Cerrar"
			>
				<svg class="w-5 h-5" fill="none" stroke="currentColor" stroke-width="2" viewBox="0 0 24 24">
					<path stroke-linecap="round" stroke-linejoin="round" d="M6 18L18 6M6 6l12 12"/>
				</svg>
			</button>

			<div class="relative bg-black aspect-square">
				{#if post.type === 'video'}
					<!-- svelte-ignore a11y_media_has_caption -->
					<video src={post.url} class="w-full h-full object-contain" controls autoplay/>
				{:else if post.type === 'carousel'}
					{@const urls = post.urls ?? [post.url]}
					<img src={urls[carouselIndex]} alt={post.caption ?? ''} class="w-full h-full object-contain"/>
					{#if urls.length > 1}
						<button
							class="absolute left-2 top-1/2 -translate-y-1/2 bg-white/80 rounded-full p-1 disabled:opacity-30"
							disabled={carouselIndex === 0}
							onclick={() => carouselIndex--}
						>
							<svg class="w-4 h-4" fill="none" stroke="currentColor" stroke-width="2.5" viewBox="0 0 24 24">
								<path stroke-linecap="round" stroke-linejoin="round" d="M15 19l-7-7 7-7"/>
							</svg>
						</button>
						<button
							class="absolute right-2 top-1/2 -translate-y-1/2 bg-white/80 rounded-full p-1 disabled:opacity-30"
							disabled={carouselIndex === urls.length - 1}
							onclick={() => carouselIndex++}
						>
							<svg class="w-4 h-4" fill="none" stroke="currentColor" stroke-width="2.5" viewBox="0 0 24 24">
								<path stroke-linecap="round" stroke-linejoin="round" d="M9 5l7 7-7 7"/>
							</svg>
						</button>
						<div class="absolute bottom-2 left-1/2 -translate-x-1/2 flex gap-1">
							{#each urls as _, i}
								<div class="w-1.5 h-1.5 rounded-full {i === carouselIndex ? 'bg-blue-400' : 'bg-white/60'}"></div>
							{/each}
						</div>
					{/if}
				{:else}
					<img src={post.url} alt={post.caption ?? ''} class="w-full h-full object-contain"/>
				{/if}
			</div>

			{#if post.caption}
				<div class="p-4">
					<p class="text-[14px] text-gray-800 whitespace-pre-line">{post.caption}</p>
				</div>
			{/if}
		</div>
	</div>
{/if}

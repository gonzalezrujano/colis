<script lang="ts">
	import type { Post } from '$lib/types';

	let { post, onClick }: { post: Post; onClick?: () => void } = $props();
</script>

<button
	class="relative aspect-square w-full overflow-hidden bg-gray-100 group"
	onclick={onClick}
>
	{#if post.type === 'video'}
		<video
			src={post.url}
			class="w-full h-full object-cover"
			muted
			preload="metadata"
			onmouseenter={(e) => (e.currentTarget as HTMLVideoElement).play()}
			onmouseleave={(e) => { const v = e.currentTarget as HTMLVideoElement; v.pause(); v.currentTime = 0; }}
		/>
		<div class="absolute top-1.5 right-1.5 text-white drop-shadow">
			<svg class="w-4 h-4" fill="currentColor" viewBox="0 0 24 24">
				<path d="M8 5v14l11-7z"/>
			</svg>
		</div>
	{:else}
		<img
			src={post.type === 'carousel' ? (post.urls?.[0] ?? post.url) : post.url}
			alt={post.caption ?? ''}
			class="w-full h-full object-cover"
			loading="lazy"
		/>
		{#if post.type === 'carousel'}
			<div class="absolute top-1.5 right-1.5 text-white drop-shadow">
				<svg class="w-4 h-4" fill="currentColor" viewBox="0 0 24 24">
					<path d="M2 6h2v12H2zm3 0h14v12H5zm15 0h2v12h-2z"/>
				</svg>
			</div>
		{/if}
	{/if}
	<div class="absolute inset-0 bg-black/0 group-hover:bg-black/10 transition-colors"/>
</button>

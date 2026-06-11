<script lang="ts">
	import { dndzone } from 'svelte-dnd-action';
	import type { Post } from '$lib/types';
	import PostCard from './PostCard.svelte';
	import PostModal from './PostModal.svelte';

	let {
		posts = $bindable([]),
		draggable = false,
		onReorder
	}: { posts?: Post[]; draggable?: boolean; onReorder?: (posts: Post[]) => void } = $props();

	let selectedPost = $state<Post | null>(null);

	function handleDnd(e: CustomEvent<{ items: Post[] }>) {
		posts = e.detail.items;
	}

	function handleFinalize(e: CustomEvent<{ items: Post[] }>) {
		posts = e.detail.items;
		onReorder?.(posts);
	}
</script>

{#if posts.length === 0}
	<div class="flex flex-col items-center justify-center py-16 text-gray-400">
		<svg class="w-12 h-12 mb-3" fill="none" stroke="currentColor" stroke-width="1.5" viewBox="0 0 24 24">
			<path stroke-linecap="round" stroke-linejoin="round" d="M2.25 15.75l5.159-5.159a2.25 2.25 0 013.182 0l5.159 5.159m-1.5-1.5l1.409-1.409a2.25 2.25 0 013.182 0l2.909 2.909M13.5 12h.008v.008H13.5V12zm-4.5 0h.008v.008H9V12zm9-6.75H6a2.25 2.25 0 00-2.25 2.25v13.5A2.25 2.25 0 006 21h12a2.25 2.25 0 002.25-2.25V7.5A2.25 2.25 0 0018 5.25z"/>
		</svg>
		<p class="text-sm">Sin publicaciones aún</p>
	</div>
{:else if draggable}
	<div
		class="grid grid-cols-3 gap-px bg-gray-200"
		use:dndzone={{ items: posts, flipDurationMs: 150 }}
		onconsider={handleDnd}
		onfinalize={handleFinalize}
	>
		{#each posts as post (post.id)}
			<PostCard {post} onClick={() => (selectedPost = post)} />
		{/each}
	</div>
{:else}
	<div class="grid grid-cols-3 gap-px bg-gray-200">
		{#each posts as post (post.id)}
			<PostCard {post} onClick={() => (selectedPost = post)} />
		{/each}
	</div>
{/if}

<PostModal post={selectedPost} onClose={() => (selectedPost = null)} />

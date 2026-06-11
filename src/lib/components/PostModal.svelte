<script lang="ts">
	import type { Post } from '$lib/types';

	let { post = null, onClose }: { post?: Post | null; onClose: () => void } = $props();

	let carouselIndex = $state(0);
	let liked = $state(false);
	let saved = $state(false);
	let likeCount = $state(0);
	let comments = $state<{ user: string; text: string }[]>([]);
	let commentInput = $state('');
	let showShareToast = $state(false);

	const FAKE_USERS = [
		'sofia_mv', 'juan.garcia_', 'andrealopez', 'marcos.fd', 'valentina_r',
		'luciamendez', 'diego.torres', 'camilaok', 'sebastianm', 'natalia.vz',
		'fer_reyes', 'paola.luna', 'rodrigo_p', 'mariajose_g', 'alexis.tv'
	];

	const FAKE_COMMENTS = [
		'Increíble foto!! 😍', '¡Me encanta esto!', 'Qué lindo 🔥🔥',
		'Tremendo contenido 👏', '¡Demasiado bueno!', 'Amé esto ❤️',
		'Woow qué genial', 'Siempre tan 🔝', '¡Espectacular!',
		'Esto es arte puro 😮', 'La rompés siempre 💪', 'Iconic 🙌',
		'No paro de ver esto', 'Te quedó 10 puntos', 'Brutal contenido 🤩',
		'Qué buena onda 😄', '¡Me muero con esto!', 'Top tier 💯',
		'Calidad total 📸', 'Esto merece mil likes'
	];

	function rand(min: number, max: number) {
		return Math.floor(Math.random() * (max - min + 1)) + min;
	}

	function formatCount(n: number) {
		if (n >= 1000000) return (n / 1000000).toFixed(1) + 'M';
		if (n >= 1000) return (n / 1000).toFixed(1) + 'K';
		return String(n);
	}

	function generateComments() {
		const count = rand(3, 7);
		const used = new Set<number>();
		const result = [];
		while (result.length < count) {
			const ui = rand(0, FAKE_USERS.length - 1);
			const ci = rand(0, FAKE_COMMENTS.length - 1);
			if (!used.has(ui)) {
				used.add(ui);
				result.push({ user: FAKE_USERS[ui], text: FAKE_COMMENTS[ci] });
			}
		}
		return result;
	}

	$effect(() => {
		if (post) {
			carouselIndex = 0;
			liked = false;
			saved = false;
			likeCount = rand(800, 48000);
			comments = generateComments();
			commentInput = '';
			showShareToast = false;
		}
	});

	function toggleLike() {
		liked = !liked;
		likeCount += liked ? 1 : -1;
	}

	function submitComment() {
		const text = commentInput.trim();
		if (!text) return;
		comments = [...comments, { user: 'tú', text }];
		commentInput = '';
	}

	function share() {
		if (navigator.share) {
			navigator.share({ url: window.location.href });
		} else {
			navigator.clipboard.writeText(window.location.href);
			showShareToast = true;
			setTimeout(() => showShareToast = false, 2000);
		}
	}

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
		<div class="relative bg-white rounded-xl max-w-md w-full max-h-[90vh] flex flex-col shadow-2xl overflow-hidden">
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

			<!-- Scrollable bottom section -->
			<div class="flex flex-col flex-1 min-h-0">
			<div class="flex-1 overflow-y-auto">
			<!-- Actions bar -->
			<div class="px-3 pt-3 pb-1 flex items-center justify-between">
				<div class="flex items-center gap-4">
					<!-- Like -->
					<button onclick={toggleLike} class="flex items-center gap-1.5 group" aria-label="Me gusta">
						<svg class="w-6 h-6 transition-transform duration-150 group-active:scale-125 {liked ? 'fill-red-500 stroke-red-500' : 'fill-none stroke-gray-800'}" stroke-width="2" viewBox="0 0 24 24">
							<path stroke-linecap="round" stroke-linejoin="round" d="M4.318 6.318a4.5 4.5 0 000 6.364L12 20.364l7.682-7.682a4.5 4.5 0 00-6.364-6.364L12 7.636l-1.318-1.318a4.5 4.5 0 00-6.364 0z"/>
						</svg>
					</button>
					<!-- Comment -->
					<button
						class="focus:outline-none"
						aria-label="Comentar"
						onclick={() => document.getElementById('comment-input')?.focus()}
					>
						<svg class="w-6 h-6 fill-none stroke-gray-800" stroke-width="2" viewBox="0 0 24 24">
							<path stroke-linecap="round" stroke-linejoin="round" d="M8 12h.01M12 12h.01M16 12h.01M21 12c0 4.418-4.03 8-9 8a9.863 9.863 0 01-4.255-.949L3 20l1.395-3.72C3.512 15.042 3 13.574 3 12c0-4.418 4.03-8 9-8s9 3.582 9 8z"/>
						</svg>
					</button>
					<!-- Share -->
					<button onclick={share} class="relative focus:outline-none" aria-label="Compartir">
						<svg class="w-6 h-6 fill-none stroke-gray-800" stroke-width="2" viewBox="0 0 24 24">
							<path stroke-linecap="round" stroke-linejoin="round" d="M8.684 13.342C8.886 12.938 9 12.482 9 12c0-.482-.114-.938-.316-1.342m0 2.684a3 3 0 110-2.684m0 2.684l6.632 3.316m-6.632-6l6.632-3.316m0 0a3 3 0 105.367-2.684 3 3 0 00-5.367 2.684zm0 9.316a3 3 0 105.368 2.684 3 3 0 00-5.368-2.684z"/>
						</svg>
						{#if showShareToast}
							<span class="absolute -top-8 left-1/2 -translate-x-1/2 bg-black text-white text-[11px] px-2 py-1 rounded whitespace-nowrap">¡Link copiado!</span>
						{/if}
					</button>
				</div>
				<!-- Save -->
				<button onclick={() => saved = !saved} aria-label="Guardar">
					<svg class="w-6 h-6 transition-colors {saved ? 'fill-gray-800 stroke-gray-800' : 'fill-none stroke-gray-800'}" stroke-width="2" viewBox="0 0 24 24">
						<path stroke-linecap="round" stroke-linejoin="round" d="M5 5a2 2 0 012-2h10a2 2 0 012 2v16l-7-3.5L5 21V5z"/>
					</svg>
				</button>
			</div>

			<!-- Like count -->
			<div class="px-3 pb-1">
				<span class="text-[13px] font-semibold text-gray-900">{formatCount(likeCount)} Me gusta</span>
			</div>

			<!-- Caption -->
			{#if post.caption}
				<div class="px-3 pb-1">
					<p class="text-[13px] text-gray-800 whitespace-pre-line"><span class="font-semibold">usuario</span> {post.caption}</p>
				</div>
			{/if}

			<!-- Comments -->
			<div class="px-3 pb-3 flex flex-col gap-1">
				{#each comments as c}
					<p class="text-[13px] text-gray-800"><span class="font-semibold">{c.user}</span> {c.text}</p>
				{/each}
			</div>
			</div><!-- end scrollable -->

			<!-- Comment input — anchored bottom -->
			<div class="px-3 py-2 border-t border-gray-100 flex items-center gap-2 bg-white">
				<input
					id="comment-input"
					type="text"
					bind:value={commentInput}
					placeholder="Agrega un comentario..."
					class="flex-1 text-[13px] outline-none bg-transparent placeholder:text-gray-400"
					onkeydown={(e) => e.key === 'Enter' && submitComment()}
				/>
				{#if commentInput.trim()}
					<button onclick={submitComment} class="text-[13px] font-semibold text-blue-500">Publicar</button>
				{/if}
			</div>
			</div><!-- end flex-col wrapper -->
		</div>
	</div>
{/if}

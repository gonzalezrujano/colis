<script lang="ts">
	import { encodeProfile, type Post, type Highlight, type Profile } from '$lib/types';
	import ProfileHeader from '$lib/components/ProfileHeader.svelte';
	import HighlightStories from '$lib/components/HighlightStories.svelte';
	import PostGrid from '$lib/components/PostGrid.svelte';
	import { dndzone } from 'svelte-dnd-action';

	// --- state ---
	let profile = $state<Profile>({
		account_name: '',
		username: '',
		bio: '',
		profile_photo_url: '',
		follower_count: '',
		following_count: 0,
		post_count: 0,
		highlights: [],
		posts: []
	});

	// --- new post form ---
	let newPostType = $state<'image' | 'video' | 'carousel'>('image');
	let newPostUrl = $state('');
	let newPostUrls = $state(''); // carousel: one URL per line
	let newPostCaption = $state('');
	let showPostForm = $state(false);
	let editingPostId = $state<string | null>(null);

	// --- new highlight form ---
	let newHighlightName = $state('');
	let newHighlightUrl = $state('');
	let showHighlightForm = $state(false);

	// --- generated link ---
	let generatedLink = $state('');
	let copied = $state(false);

	// --- import/export JSON ---
	let fileInput = $state<HTMLInputElement | null>(null);

	// --- preview tab ---
	let tab = $state<'edit' | 'preview'>('edit');

	// derived preview profile
	let previewProfile = $derived<Profile>({
		...profile,
		posts: profile.posts,
		highlights: profile.highlights
	});

	function addPost() {
		if (!newPostUrl.trim() && newPostType !== 'carousel') return;
		const urls = newPostUrls.split('\n').map(u => u.trim()).filter(Boolean);
		if (newPostType === 'carousel' && urls.length === 0) return;

		if (editingPostId) {
			profile.posts = profile.posts.map(p =>
				p.id === editingPostId
					? {
							...p,
							type: newPostType,
							url: newPostType === 'carousel' ? urls[0] : newPostUrl.trim(),
							urls: newPostType === 'carousel' ? urls : undefined,
							caption: newPostCaption.trim() || undefined
						}
					: p
			);
		} else {
			const post: Post = {
				id: crypto.randomUUID(),
				type: newPostType,
				url: newPostType === 'carousel' ? urls[0] : newPostUrl.trim(),
				urls: newPostType === 'carousel' ? urls : undefined,
				caption: newPostCaption.trim() || undefined,
				order: profile.posts.length
			};
			profile.posts = [...profile.posts, post];
		}
		resetPostForm();
	}

	function editPost(post: Post) {
		editingPostId = post.id;
		newPostType = post.type;
		newPostUrl = post.type === 'carousel' ? '' : post.url;
		newPostUrls = post.type === 'carousel' ? (post.urls ?? []).join('\n') : '';
		newPostCaption = post.caption ?? '';
		showPostForm = true;
	}

	function resetPostForm() {
		newPostUrl = '';
		newPostUrls = '';
		newPostCaption = '';
		newPostType = 'image';
		editingPostId = null;
		showPostForm = false;
	}

	function removePost(id: string) {
		profile.posts = profile.posts.filter(p => p.id !== id);
		if (editingPostId === id) resetPostForm();
	}

	function addHighlight() {
		if (!newHighlightName.trim()) return;
		profile.highlights = [...profile.highlights, {
			id: crypto.randomUUID(),
			name: newHighlightName.trim(),
			cover_url: newHighlightUrl.trim() || undefined
		}];
		newHighlightName = '';
		newHighlightUrl = '';
		showHighlightForm = false;
	}

	function removeHighlight(id: string) {
		profile.highlights = profile.highlights.filter(h => h.id !== id);
	}

	function handleDnd(e: CustomEvent<{ items: Post[] }>) {
		profile.posts = e.detail.items;
	}

	function generateLink() {
		const encoded = encodeProfile(profile);
		generatedLink = `${window.location.origin}/view#${encoded}`;
	}

	async function copyLink() {
		await navigator.clipboard.writeText(generatedLink);
		copied = true;
		setTimeout(() => (copied = false), 2000);
	}

	function exportJson() {
		const blob = new Blob([JSON.stringify(profile, null, 2)], { type: 'application/json' });
		const url = URL.createObjectURL(blob);
		const a = document.createElement('a');
		a.href = url;
		a.download = `${profile.username || 'coliss-perfil'}.json`;
		a.click();
		URL.revokeObjectURL(url);
	}

	function importJson(e: Event) {
		const file = (e.target as HTMLInputElement).files?.[0];
		if (!file) return;
		const reader = new FileReader();
		reader.onload = () => {
			try {
				profile = JSON.parse(reader.result as string) as Profile;
			} catch {
				alert('El archivo no es un JSON de perfil válido.');
			}
		};
		reader.readAsText(file);
		(e.target as HTMLInputElement).value = '';
	}
</script>

<svelte:head><title>Coliss · Editor</title></svelte:head>

<div class="min-h-screen bg-gray-50">
	<!-- Header -->
	<div class="bg-white border-b border-gray-200 sticky top-0 z-20">
		<div class="max-w-5xl mx-auto px-4 py-3 flex items-center justify-between">
			<span class="font-bold text-lg bg-gradient-to-r from-purple-600 to-pink-500 bg-clip-text text-transparent">Coliss</span>
			<div class="flex gap-2">
				<button
					onclick={() => (tab = 'edit')}
					class="px-4 py-1.5 rounded-lg text-sm font-medium transition-colors {tab === 'edit' ? 'bg-gray-900 text-white' : 'bg-gray-100 text-gray-600 hover:bg-gray-200'}"
				>
					Editor
				</button>
				<button
					onclick={() => (tab = 'preview')}
					class="px-4 py-1.5 rounded-lg text-sm font-medium transition-colors {tab === 'preview' ? 'bg-gray-900 text-white' : 'bg-gray-100 text-gray-600 hover:bg-gray-200'}"
				>
					Vista previa
				</button>
				{#if tab === 'edit'}
					<button
						onclick={() => fileInput?.click()}
						class="px-4 py-1.5 rounded-lg text-sm font-medium bg-gray-100 text-gray-600 hover:bg-gray-200 transition-colors"
					>
						Importar JSON
					</button>
					<button
						onclick={exportJson}
						class="px-4 py-1.5 rounded-lg text-sm font-medium bg-gray-100 text-gray-600 hover:bg-gray-200 transition-colors"
					>
						Exportar JSON
					</button>
				{/if}
				<button
					onclick={generateLink}
					class="px-4 py-1.5 rounded-lg text-sm font-semibold bg-gradient-to-r from-purple-600 to-pink-500 text-white hover:opacity-90 transition-opacity"
				>
					Generar link
				</button>
			</div>
		</div>
		<input bind:this={fileInput} type="file" accept="application/json" class="hidden" onchange={importJson} />

		{#if generatedLink}
			<div class="max-w-5xl mx-auto px-4 pb-3 flex items-center gap-2">
				<input
					readonly
					value={generatedLink}
					class="flex-1 text-xs border border-gray-200 rounded-lg px-3 py-2 bg-gray-50 font-mono text-gray-600 truncate"
				/>
				<button
					onclick={copyLink}
					class="shrink-0 px-3 py-2 text-xs font-semibold rounded-lg border border-gray-200 hover:bg-gray-100 transition-colors"
				>
					{copied ? '¡Copiado!' : 'Copiar'}
				</button>
			</div>
		{/if}
	</div>

	{#if tab === 'edit'}
		<div class="max-w-5xl mx-auto px-4 py-6 grid grid-cols-1 md:grid-cols-2 gap-6">

			<!-- LEFT: Profile fields -->
			<div class="space-y-5">
				<section class="bg-white rounded-2xl p-5 shadow-sm space-y-4">
					<h2 class="font-semibold text-sm text-gray-700">Perfil</h2>

					<div>
						<label class="block text-xs font-semibold text-gray-500 mb-1">FOTO DE PERFIL (URL)</label>
						<input bind:value={profile.profile_photo_url} class="w-full border border-gray-200 rounded-lg px-3 py-2 text-sm focus:outline-none focus:ring-2 focus:ring-purple-300" placeholder="https://..."/>
						{#if profile.profile_photo_url}
							<img src={profile.profile_photo_url} alt="" class="mt-2 w-12 h-12 rounded-full object-cover border border-gray-200"/>
						{/if}
					</div>
					<div>
						<label class="block text-xs font-semibold text-gray-500 mb-1">NOMBRE</label>
						<input bind:value={profile.account_name} class="w-full border border-gray-200 rounded-lg px-3 py-2 text-sm focus:outline-none focus:ring-2 focus:ring-purple-300" placeholder="Nombre de la cuenta"/>
					</div>
					<div>
						<label class="block text-xs font-semibold text-gray-500 mb-1">USUARIO</label>
						<div class="flex items-center border border-gray-200 rounded-lg px-3 py-2">
							<span class="text-gray-400 text-sm mr-1">@</span>
							<input bind:value={profile.username} class="flex-1 text-sm focus:outline-none" placeholder="username"/>
						</div>
					</div>
					<div>
						<label class="block text-xs font-semibold text-gray-500 mb-1">BIOGRAFÍA</label>
						<textarea bind:value={profile.bio} rows="3" class="w-full border border-gray-200 rounded-lg px-3 py-2 text-sm focus:outline-none focus:ring-2 focus:ring-purple-300 resize-none" placeholder="Descripción…"/>
					</div>
					<div class="grid grid-cols-3 gap-3">
						<div>
							<label class="block text-xs font-semibold text-gray-500 mb-1">SEGUIDORES</label>
							<input bind:value={profile.follower_count} class="w-full border border-gray-200 rounded-lg px-3 py-2 text-sm focus:outline-none" placeholder="12.4K"/>
						</div>
						<div>
							<label class="block text-xs font-semibold text-gray-500 mb-1">SEGUIDOS</label>
							<input type="number" bind:value={profile.following_count} class="w-full border border-gray-200 rounded-lg px-3 py-2 text-sm focus:outline-none" placeholder="320"/>
						</div>
						<div>
							<label class="block text-xs font-semibold text-gray-500 mb-1">POSTS</label>
							<input type="number" bind:value={profile.post_count} class="w-full border border-gray-200 rounded-lg px-3 py-2 text-sm focus:outline-none" placeholder="48"/>
						</div>
					</div>
				</section>

				<!-- Highlights -->
				<section class="bg-white rounded-2xl p-5 shadow-sm space-y-3">
					<div class="flex items-center justify-between">
						<h2 class="font-semibold text-sm text-gray-700">Destacados</h2>
						<button onclick={() => (showHighlightForm = !showHighlightForm)} class="text-xs text-purple-600 font-semibold">+ Agregar</button>
					</div>

					{#if showHighlightForm}
						<div class="bg-gray-50 rounded-xl p-3 space-y-2 border border-gray-100">
							<input bind:value={newHighlightName} class="w-full border border-gray-200 rounded-lg px-3 py-2 text-sm focus:outline-none" placeholder="Nombre del destacado"/>
							<input bind:value={newHighlightUrl} class="w-full border border-gray-200 rounded-lg px-3 py-2 text-sm focus:outline-none" placeholder="URL de portada (opcional)"/>
							<div class="flex gap-2">
								<button onclick={addHighlight} class="flex-1 bg-gray-900 text-white text-xs font-semibold py-2 rounded-lg">Agregar</button>
								<button onclick={() => (showHighlightForm = false)} class="px-3 text-xs text-gray-500 hover:text-gray-700">Cancelar</button>
							</div>
						</div>
					{/if}

					{#if profile.highlights.length > 0}
						<div class="flex flex-wrap gap-2">
							{#each profile.highlights as h (h.id)}
								<span class="inline-flex items-center gap-1 text-xs bg-gray-100 rounded-full px-3 py-1">
									{#if h.cover_url}<img src={h.cover_url} alt="" class="w-4 h-4 rounded-full object-cover"/>{/if}
									{h.name}
									<button onclick={() => removeHighlight(h.id)} class="text-gray-400 hover:text-red-500 ml-1">×</button>
								</span>
							{/each}
						</div>
					{/if}
				</section>
			</div>

			<!-- RIGHT: Posts -->
			<div class="space-y-5">
				<section class="bg-white rounded-2xl p-5 shadow-sm space-y-3">
					<div class="flex items-center justify-between">
						<h2 class="font-semibold text-sm text-gray-700">Publicaciones</h2>
						<button onclick={() => (showPostForm ? resetPostForm() : (showPostForm = true))} class="text-xs text-purple-600 font-semibold">+ Agregar</button>
					</div>

					{#if showPostForm}
						<div class="bg-gray-50 rounded-xl p-3 space-y-2 border border-gray-100">
							<!-- Type selector -->
							<div class="flex gap-1 rounded-lg bg-gray-200 p-0.5">
								{#each (['image', 'video', 'carousel'] as const) as t}
									<button
										onclick={() => (newPostType = t)}
										class="flex-1 text-xs py-1.5 rounded-md font-medium transition-colors {newPostType === t ? 'bg-white shadow-sm text-gray-900' : 'text-gray-500'}"
									>
										{t === 'image' ? 'Imagen' : t === 'video' ? 'Video' : 'Carrusel'}
									</button>
								{/each}
							</div>

							{#if newPostType === 'carousel'}
								<textarea
									bind:value={newPostUrls}
									rows="4"
									class="w-full border border-gray-200 rounded-lg px-3 py-2 text-sm focus:outline-none font-mono resize-none"
									placeholder="Una URL por línea:&#10;https://...&#10;https://...&#10;https://..."
								/>
							{:else}
								<input
									bind:value={newPostUrl}
									class="w-full border border-gray-200 rounded-lg px-3 py-2 text-sm focus:outline-none"
									placeholder={newPostType === 'video' ? 'URL del video (.mp4)' : 'URL de la imagen'}
								/>
							{/if}

							<textarea
								bind:value={newPostCaption}
								rows="3"
								class="w-full border border-gray-200 rounded-lg px-3 py-2 text-sm focus:outline-none resize-none"
								placeholder="Caption (opcional)"
							></textarea>

							<div class="flex gap-2">
								<button onclick={addPost} class="flex-1 bg-gray-900 text-white text-xs font-semibold py-2 rounded-lg">{editingPostId ? 'Guardar' : 'Agregar'}</button>
								<button onclick={resetPostForm} class="px-3 text-xs text-gray-500 hover:text-gray-700">Cancelar</button>
							</div>
						</div>
					{/if}

					<p class="text-xs text-gray-400">Arrastrá las celdas para reordenar.</p>

					{#if profile.posts.length > 0}
						<div
							class="grid grid-cols-3 gap-px bg-gray-200 rounded-lg overflow-hidden"
							use:dndzone={{ items: profile.posts, flipDurationMs: 150 }}
							onconsider={handleDnd}
							onfinalize={handleDnd}
						>
							{#each profile.posts as post (post.id)}
								<div class="relative aspect-square bg-gray-100 group">
									{#if post.type === 'video'}
										<!-- svelte-ignore a11y_media_has_caption -->
										<video src={post.url} class="w-full h-full object-cover" muted preload="metadata"/>
										<div class="absolute top-1 right-1 text-white drop-shadow">
											<svg class="w-3.5 h-3.5" fill="currentColor" viewBox="0 0 24 24"><path d="M8 5v14l11-7z"/></svg>
										</div>
									{:else}
										<img src={post.type === 'carousel' ? (post.urls?.[0] ?? post.url) : post.url} alt="" class="w-full h-full object-cover"/>
										{#if post.type === 'carousel'}
											<div class="absolute top-1 right-1 text-white drop-shadow">
												<svg class="w-3.5 h-3.5" fill="currentColor" viewBox="0 0 24 24"><path d="M2 6h2v12H2zm3 0h14v12H5zm15 0h2v12h-2z"/></svg>
											</div>
										{/if}
									{/if}
									<div class="absolute inset-0 bg-black/0 group-hover:bg-black/40 transition-colors flex items-center justify-center gap-3 opacity-0 group-hover:opacity-100 pointer-events-none group-hover:pointer-events-auto">
										<button onclick={() => editPost(post)} aria-label="Editar publicación">
											<svg class="w-5 h-5 text-white" fill="none" stroke="currentColor" stroke-width="2" viewBox="0 0 24 24">
												<path stroke-linecap="round" stroke-linejoin="round" d="M16.862 4.487l1.687-1.688a1.875 1.875 0 112.652 2.652L10.582 16.07a4.5 4.5 0 01-1.897 1.13L6 18l.8-2.685a4.5 4.5 0 011.13-1.897l8.932-8.931zm0 0L19.5 7.125"/>
											</svg>
										</button>
										<button onclick={() => removePost(post.id)} aria-label="Eliminar publicación">
											<svg class="w-5 h-5 text-white" fill="none" stroke="currentColor" stroke-width="2" viewBox="0 0 24 24">
												<path stroke-linecap="round" stroke-linejoin="round" d="M6 18L18 6M6 6l12 12"/>
											</svg>
										</button>
									</div>
								</div>
							{/each}
						</div>
					{:else}
						<div class="flex flex-col items-center justify-center py-10 text-gray-300 border-2 border-dashed border-gray-200 rounded-xl">
							<svg class="w-8 h-8 mb-2" fill="none" stroke="currentColor" stroke-width="1.5" viewBox="0 0 24 24">
								<path stroke-linecap="round" stroke-linejoin="round" d="M2.25 15.75l5.159-5.159a2.25 2.25 0 013.182 0l5.159 5.159m-1.5-1.5l1.409-1.409a2.25 2.25 0 013.182 0l2.909 2.909"/>
							</svg>
							<p class="text-xs">Sin publicaciones</p>
						</div>
					{/if}
				</section>
			</div>
		</div>

	{:else}
		<!-- Preview: mobile frame -->
		<div class="flex justify-center py-8 px-4">
			<div class="w-full max-w-[390px] bg-white rounded-3xl shadow-2xl overflow-hidden border border-gray-200" style="min-height: 700px;">
				<!-- Fake status bar -->
				<div class="bg-white px-6 pt-3 pb-1 flex justify-between items-center">
					<span class="text-xs font-semibold">9:41</span>
					<div class="flex gap-1.5 items-center">
						<svg class="w-3.5 h-3.5" fill="currentColor" viewBox="0 0 24 24"><path d="M1 9l2 2c4.97-4.97 13.03-4.97 18 0l2-2C16.93 2.93 7.08 2.93 1 9zm8 8l3 3 3-3c-1.65-1.66-4.34-1.66-6 0zm-4-4l2 2c2.76-2.76 7.24-2.76 10 0l2-2C15.14 9.14 8.87 9.14 5 13z"/></svg>
						<svg class="w-3.5 h-3.5" fill="currentColor" viewBox="0 0 24 24"><path d="M15.67 4H14V2h-4v2H8.33C7.6 4 7 4.6 7 5.33v15.33C7 21.4 7.6 22 8.33 22h7.33c.74 0 1.34-.6 1.34-1.33V5.33C17 4.6 16.4 4 15.67 4z"/></svg>
					</div>
				</div>
				<!-- IG top bar -->
				<div class="px-4 py-2 border-b border-gray-100 flex items-center justify-between">
					<span class="font-semibold text-[15px]">@{previewProfile.username || previewProfile.account_name || 'username'}</span>
					<svg class="w-5 h-5 text-gray-700" fill="none" stroke="currentColor" stroke-width="1.8" viewBox="0 0 24 24">
						<path stroke-linecap="round" stroke-linejoin="round" d="M12 5v.01M12 12v.01M12 19v.01"/>
					</svg>
				</div>
				<ProfileHeader profile={previewProfile} />
				<HighlightStories highlights={previewProfile.highlights} />
				<PostGrid posts={previewProfile.posts} />
			</div>
		</div>
	{/if}
</div>

<script lang="ts">
	import { onMount } from 'svelte';
	import { decodeProfile, type Profile } from '$lib/types';
	import ProfileHeader from '$lib/components/ProfileHeader.svelte';
	import HighlightStories from '$lib/components/HighlightStories.svelte';
	import PostGrid from '$lib/components/PostGrid.svelte';

	let profile = $state<Profile | null>(null);
	let error = $state(false);

	onMount(() => {
		const hash = window.location.hash.slice(1);
		if (!hash) { error = true; return; }
		const decoded = decodeProfile(hash);
		if (!decoded) { error = true; return; }
		profile = decoded;
	});
</script>

<svelte:head>
	<title>{profile ? `${profile.account_name} · Coliss` : 'Coliss'}</title>
</svelte:head>

{#if error}
	<div class="min-h-screen flex items-center justify-center text-gray-400">
		<div class="text-center">
			<p class="text-lg font-medium">Link inválido o expirado</p>
			<a href="/" class="text-sm text-purple-500 mt-2 block">Crear nuevo perfil</a>
		</div>
	</div>
{:else if !profile}
	<div class="min-h-screen flex items-center justify-center">
		<div class="w-6 h-6 border-2 border-purple-400 border-t-transparent rounded-full animate-spin"></div>
	</div>
{:else}
	<div class="max-w-[480px] mx-auto bg-white min-h-screen font-sans">
		<!-- IG top bar -->
		<div class="flex items-center justify-between px-4 py-3 border-b border-gray-200 sticky top-0 bg-white z-10">
			<span class="font-semibold text-[16px] tracking-tight">@{profile.username || profile.account_name}</span>
			<a href="/" class="text-xs text-gray-400 hover:text-gray-600">Coliss</a>
		</div>

		<ProfileHeader {profile} />
		<HighlightStories highlights={profile.highlights ?? []} />
		<PostGrid posts={profile.posts ?? []} />
	</div>
{/if}

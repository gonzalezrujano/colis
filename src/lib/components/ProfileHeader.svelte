<script lang="ts">
	import type { Profile } from '$lib/types';
	let { profile }: { profile: Profile } = $props();

	const urlRegex = /(https?:\/\/[^\s]+|www\.[^\s]+|[a-zA-Z0-9-]+\.[a-zA-Z]{2,}(?:\/[^\s]*)?)/g;

	function linkifyBio(text: string) {
		const parts: { text: string; href?: string }[] = [];
		let lastIndex = 0;
		for (const match of text.matchAll(urlRegex)) {
			const url = match[0];
			const index = match.index ?? 0;
			if (index > lastIndex) parts.push({ text: text.slice(lastIndex, index) });
			const href = url.startsWith('http') ? url : `https://${url}`;
			parts.push({ text: url, href });
			lastIndex = index + url.length;
		}
		if (lastIndex < text.length) parts.push({ text: text.slice(lastIndex) });
		return parts;
	}
</script>

<div class="px-4 pt-6 pb-4">
	<div class="flex items-center gap-6 mb-4">
		<div class="shrink-0">
			{#if profile.profile_photo_url}
				<img src={profile.profile_photo_url} alt={profile.account_name} class="w-20 h-20 rounded-full object-cover border border-gray-200"/>
			{:else}
				<div class="w-20 h-20 rounded-full bg-gray-200 flex items-center justify-center">
					<svg class="w-10 h-10 text-gray-400" fill="currentColor" viewBox="0 0 24 24">
						<path d="M12 12c2.7 0 4.8-2.1 4.8-4.8S14.7 2.4 12 2.4 7.2 4.5 7.2 7.2 9.3 12 12 12zm0 2.4c-3.2 0-9.6 1.6-9.6 4.8v2.4h19.2v-2.4c0-3.2-6.4-4.8-9.6-4.8z"/>
					</svg>
				</div>
			{/if}
		</div>

		<div class="flex gap-6 flex-1">
			<div class="text-center">
				<div class="font-semibold text-[15px]">{profile.post_count ?? profile.posts?.length ?? 0}</div>
				<div class="text-gray-500 text-[13px]">publicaciones</div>
			</div>
			<div class="text-center">
				<div class="font-semibold text-[15px]">{profile.follower_count ?? '0'}</div>
				<div class="text-gray-500 text-[13px]">seguidores</div>
			</div>
			<div class="text-center">
				<div class="font-semibold text-[15px]">{profile.following_count ?? 0}</div>
				<div class="text-gray-500 text-[13px]">seguidos</div>
			</div>
		</div>
	</div>

	<div class="mb-3">
		<p class="font-semibold text-[14px] leading-tight">{profile.account_name}</p>
		{#if profile.bio}
			<p class="text-[14px] whitespace-pre-line mt-1 text-gray-800">
				{#each linkifyBio(profile.bio) as part}
					{#if part.href}
						<a href={part.href} target="_blank" rel="noopener noreferrer" class="text-blue-900 font-medium">{part.text}</a>
					{:else}{part.text}{/if}
				{/each}
			</p>
		{/if}
	</div>

	<div class="flex gap-2">
		<button class="flex-1 bg-gray-100 text-black font-semibold text-[14px] py-1.5 rounded-lg">Seguir</button>
		<button class="flex-1 bg-gray-100 text-black font-semibold text-[14px] py-1.5 rounded-lg">Mensaje</button>
	</div>
</div>

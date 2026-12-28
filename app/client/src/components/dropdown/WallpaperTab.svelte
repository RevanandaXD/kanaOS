<script lang="ts">
	import UploadSimpleIcon from 'phosphor-svelte/lib/UploadSimple';
	import TrashIcon from 'phosphor-svelte/lib/Trash';
	import { wallpaperStore, wallpapers } from '#lib/wallpaper.svelte.ts';

	let uploadError = $state('');
	let uploading = $state(false);
	let fileInput = $state<HTMLInputElement | null>(null);

	async function handleFileChange(event: Event) {
		const input = event.currentTarget as HTMLInputElement;
		const file = input.files?.[0];
		if (!file) return;

		uploading = true;
		uploadError = '';
		const err = await wallpaperStore.addCustomWallpaper(file);
		uploading = false;
		if (err) uploadError = err;
		input.value = '';
	}
</script>

<div class="space-y-3">
	<div class="flex items-center justify-between gap-2 rounded-xl bg-(--surface-inset) px-4 py-3">
		<div class="min-w-0 text-xs">
			<p class="font-medium text-(--text-primary)">Custom image</p>
			<p class="mt-0.5 text-(--text-muted)">Saved locally in browser storage</p>
		</div>
		<input
			bind:this={fileInput}
			type="file"
			accept="image/*"
			class="hidden"
			onchange={handleFileChange}
		/>
		<button
			type="button"
			disabled={uploading}
			onclick={() => fileInput?.click()}
			class="inline-flex shrink-0 items-center gap-1.5 rounded-full bg-(--accent) px-3 py-1.5 text-xs font-medium text-slate-950 transition hover:opacity-90 disabled:opacity-50"
		>
			<UploadSimpleIcon size={13} weight="bold" />
			<span>{uploading ? 'Saving…' : 'Upload'}</span>
		</button>
	</div>

	{#if uploadError}
		<p class="px-1 text-xs text-rose-400">{uploadError}</p>
	{/if}

	{#if wallpaperStore.customWallpapers.length > 0}
		<div>
			<p class="mb-2 px-1 text-[11px] font-medium tracking-wide text-(--text-muted) uppercase">
				Custom
			</p>
			<div class="grid grid-cols-2 gap-2.5">
				{#each wallpaperStore.customWallpapers as wp (wp.id)}
					{@const selected = wallpaperStore.current === wp.src}
					<div
						class="group relative aspect-video w-full overflow-hidden rounded-xl transition {selected
							? 'ring-2 ring-(--accent)'
							: 'opacity-85 ring-1 ring-(--border-subtle) hover:opacity-100'}"
					>
						<button
							type="button"
							onclick={() => wallpaperStore.setWallpaper(wp.src)}
							class="h-full w-full"
							aria-label={`Use wallpaper ${wp.name}`}
						>
							<img
								src={wp.src}
								alt={wp.name}
								class="h-full w-full object-cover transition duration-300 group-hover:scale-105"
							/>
						</button>
						<button
							type="button"
							onclick={() => wallpaperStore.removeCustomWallpaper(wp.id)}
							aria-label={`Delete ${wp.name}`}
							title="Delete"
							class="absolute top-1.5 right-1.5 flex h-6 w-6 items-center justify-center rounded-full bg-black/70 text-white opacity-0 transition group-hover:opacity-100 hover:bg-rose-500"
						>
							<TrashIcon size={12} />
						</button>
					</div>
				{/each}
			</div>
		</div>
	{/if}

	<div>
		{#if wallpaperStore.customWallpapers.length > 0}
			<p class="mb-2 px-1 text-[11px] font-medium tracking-wide text-(--text-muted) uppercase">
				Default
			</p>
		{/if}
		<div class="grid grid-cols-2 gap-2.5">
			{#each wallpapers as wp (wp.id)}
				{@const selected = wallpaperStore.current === wp.src}
				<button
					type="button"
					onclick={() => wallpaperStore.setWallpaper(wp.src)}
					class="group relative aspect-video w-full overflow-hidden rounded-xl transition {selected
						? 'ring-2 ring-(--accent)'
						: 'opacity-80 ring-1 ring-(--border-subtle) hover:opacity-100'}"
				>
					<img
						src={wp.src}
						alt={wp.name}
						class="h-full w-full object-cover transition duration-300 group-hover:scale-105"
						loading="lazy"
					/>
				</button>
			{/each}
		</div>
	</div>
</div>

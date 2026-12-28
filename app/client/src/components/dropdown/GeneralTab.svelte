<script lang="ts">
	import EyeIcon from 'phosphor-svelte/lib/Eye';
	import EyeSlashIcon from 'phosphor-svelte/lib/EyeSlash';
	import MapPinIcon from 'phosphor-svelte/lib/MapPin';
	import MagnifyingGlassIcon from 'phosphor-svelte/lib/MagnifyingGlass';
	import DownloadSimpleIcon from 'phosphor-svelte/lib/DownloadSimple';
	import UploadSimpleIcon from 'phosphor-svelte/lib/UploadSimple';
	import { privacyStore } from '#lib/hidePort.svelte.ts';
	import { wallpaperStore } from '#lib/wallpaper.svelte.ts';
	import { uiOpacityStore } from '#lib/uiOpacity.svelte.ts';
	import { weatherLocationStore, type WeatherLocation } from '#lib/weatherLocation.svelte.ts';

	let backupStatus = $state('');
	let backupIsError = $state(false);
	let importInput = $state<HTMLInputElement | null>(null);

	function exportSettings() {
		const data: Record<string, string> = {};
		for (let i = 0; i < localStorage.length; i++) {
			const key = localStorage.key(i);
			if (key && key.startsWith('kanaos-')) {
				const value = localStorage.getItem(key);
				if (value !== null) data[key] = value;
			}
		}

		const blob = new Blob([JSON.stringify(data, null, 2)], { type: 'application/json' });
		const url = URL.createObjectURL(blob);
		const a = document.createElement('a');
		a.href = url;
		a.download = `kanaos-settings-${new Date().toISOString().slice(0, 10)}.json`;
		a.click();
		URL.revokeObjectURL(url);

		backupIsError = false;
		backupStatus = 'Settings exported.';
	}

	async function importSettings(event: Event) {
		const input = event.currentTarget as HTMLInputElement;
		const file = input.files?.[0];
		if (!file) return;

		try {
			const text = await file.text();
			const parsed = JSON.parse(text) as unknown;
			if (!parsed || typeof parsed !== 'object' || Array.isArray(parsed)) {
				throw new Error('Invalid JSON format');
			}

			let count = 0;
			for (const [key, value] of Object.entries(parsed)) {
				if (key.startsWith('kanaos-') && typeof value === 'string') {
					localStorage.setItem(key, value);
					count++;
				}
			}

			if (count === 0) {
				backupIsError = true;
				backupStatus = 'No valid KanaOS settings found in file.';
				return;
			}

			backupIsError = false;
			backupStatus = `Imported ${count} settings. Reloading…`;
			setTimeout(() => window.location.reload(), 600);
		} catch {
			backupIsError = true;
			backupStatus = 'Failed to import settings JSON.';
		} finally {
			input.value = '';
		}
	}

	type GeocodingResult = WeatherLocation & {
		id: number;
		admin1?: string;
	};

	let locationQuery = $state('');
	let locationResults = $state<GeocodingResult[]>([]);
	let locationSearching = $state(false);
	let locationError = $state('');

	async function searchLocation(event?: SubmitEvent) {
		event?.preventDefault();
		const q = locationQuery.trim();
		if (q.length < 2) {
			locationResults = [];
			locationError = '';
			return;
		}
		locationSearching = true;
		locationError = '';
		try {
			const url = `https://geocoding-api.open-meteo.com/v1/search?name=${encodeURIComponent(q)}&count=5&language=en&format=json`;
			const res = await fetch(url);
			if (!res.ok) throw new Error(String(res.status));
			const data = (await res.json()) as { results?: GeocodingResult[] };
			locationResults = data.results ?? [];
			if (locationResults.length === 0) {
				locationError = 'No matching cities found';
			}
		} catch {
			locationError = 'Failed to search location';
			locationResults = [];
		} finally {
			locationSearching = false;
		}
	}

	function selectLocation(loc: GeocodingResult) {
		weatherLocationStore.setLocation({
			name: loc.name,
			country: loc.country,
			latitude: loc.latitude,
			longitude: loc.longitude
		});
		locationQuery = '';
		locationResults = [];
		locationError = '';
	}
</script>

<div class="space-y-3 text-xs">
	<div class="divide-y divide-(--border-subtle) rounded-xl bg-(--surface-inset) px-4">
		<div class="flex items-center justify-between gap-4 py-3">
			<div>
				<p class="font-medium text-(--text-primary)">Hide Ports</p>
				<p class="mt-0.5 text-(--text-muted)">
					{privacyStore.current === 'hide' ? 'Hidden on cards' : 'Visible on cards'}
				</p>
			</div>
			<button
				type="button"
				role="switch"
				aria-checked={privacyStore.current === 'hide'}
				aria-label="Hide container ports"
				onclick={() => privacyStore.toggle()}
				class="relative inline-flex h-6 w-11 shrink-0 items-center rounded-full transition-colors {privacyStore.current ===
				'hide'
					? 'bg-(--accent)'
					: 'bg-(--surface-hover)'}"
			>
				<span
					class="inline-flex h-4 w-4 items-center justify-center rounded-full bg-white text-slate-900 shadow transition-transform {privacyStore.current ===
					'hide'
						? 'translate-x-6'
						: 'translate-x-1'}"
				>
					{#if privacyStore.current === 'hide'}
						<EyeSlashIcon size={10} weight="fill" />
					{:else}
						<EyeIcon size={10} weight="fill" />
					{/if}
				</span>
			</button>
		</div>

		<div class="py-3">
			<div class="flex items-center justify-between gap-4">
				<label for="wallpaper-opacity" class="font-medium text-(--text-primary)">
					Wallpaper Opacity
				</label>
				<span class="font-mono text-[11px] text-(--text-secondary) tabular-nums">
					{wallpaperStore.opacity}%
				</span>
			</div>
			<input
				id="wallpaper-opacity"
				type="range"
				min="0"
				max="100"
				step="1"
				value={wallpaperStore.opacity}
				oninput={(e) => wallpaperStore.setOpacity(Number(e.currentTarget.value))}
				class="mt-2 h-1.5 w-full cursor-pointer appearance-none rounded-full bg-(--surface-hover) accent-(--accent)"
			/>
		</div>

		<div class="py-3">
			<div class="flex items-center justify-between gap-4">
				<label for="dropdown-opacity" class="font-medium text-(--text-primary)">
					Dropdown Opacity
				</label>
				<span class="font-mono text-[11px] text-(--text-secondary) tabular-nums">
					{uiOpacityStore.dropdown}%
				</span>
			</div>
			<input
				id="dropdown-opacity"
				type="range"
				min="20"
				max="100"
				step="1"
				value={uiOpacityStore.dropdown}
				oninput={(e) => uiOpacityStore.setDropdownOpacity(Number(e.currentTarget.value))}
				class="mt-2 h-1.5 w-full cursor-pointer appearance-none rounded-full bg-(--surface-hover) accent-(--accent)"
			/>
		</div>

		<div class="py-3">
			<div class="flex items-center justify-between gap-4">
				<label for="card-opacity" class="font-medium text-(--text-primary)">
					Card / Widget Opacity
				</label>
				<span class="font-mono text-[11px] text-(--text-secondary) tabular-nums">
					{uiOpacityStore.card}%
				</span>
			</div>
			<input
				id="card-opacity"
				type="range"
				min="20"
				max="100"
				step="1"
				value={uiOpacityStore.card}
				oninput={(e) => uiOpacityStore.setCardOpacity(Number(e.currentTarget.value))}
				class="mt-2 h-1.5 w-full cursor-pointer appearance-none rounded-full bg-(--surface-hover) accent-(--accent)"
			/>
		</div>

		<div class="flex items-center justify-between gap-4 py-3">
			<span class="text-(--text-primary)">Language</span>
			<span class="text-(--text-muted)">English</span>
		</div>

		<div class="flex items-center justify-between gap-4 py-3">
			<span class="text-(--text-primary)">Time zone</span>
			<span class="text-(--text-muted)">Automatic</span>
		</div>
	</div>

	<div class="rounded-xl bg-(--surface-inset) p-4">
		<div class="flex items-center justify-between gap-3">
			<div>
				<p class="font-medium text-(--text-primary)">Backup Settings</p>
				<p class="mt-0.5 text-(--text-muted)">Export or import preferences as JSON</p>
			</div>
			<div class="flex shrink-0 items-center gap-1.5">
				<input
					bind:this={importInput}
					type="file"
					accept="application/json,.json"
					class="hidden"
					onchange={importSettings}
				/>
				<button
					type="button"
					onclick={exportSettings}
					class="inline-flex items-center gap-1 rounded-full bg-(--surface-card) px-2.5 py-1.5 text-[11px] font-medium text-(--text-primary) transition hover:bg-(--surface-hover)"
				>
					<DownloadSimpleIcon size={12} />
					Export
				</button>
				<button
					type="button"
					onclick={() => importInput?.click()}
					class="inline-flex items-center gap-1 rounded-full bg-(--accent) px-2.5 py-1.5 text-[11px] font-medium text-slate-950 transition hover:opacity-90"
				>
					<UploadSimpleIcon size={12} weight="bold" />
					Import
				</button>
			</div>
		</div>
		{#if backupStatus}
			<p class="mt-2 text-[11px] {backupIsError ? 'text-rose-400' : 'text-emerald-400'}">
				{backupStatus}
			</p>
		{/if}
	</div>

	<div class="rounded-xl bg-(--surface-inset) p-4">
		<div class="flex items-center justify-between gap-2">
			<span class="font-medium text-(--text-primary)">Weather Location</span>
			<span class="flex items-center gap-1 truncate text-(--text-muted)">
				<MapPinIcon size={12} class="shrink-0" />
				{weatherLocationStore.current.name}{weatherLocationStore.current.country
					? `, ${weatherLocationStore.current.country}`
					: ''}
			</span>
		</div>
		<form onsubmit={searchLocation} class="mt-2.5 flex gap-2">
			<div class="relative flex-1">
				<MagnifyingGlassIcon
					size={13}
					class="pointer-events-none absolute top-1/2 left-3 -translate-y-1/2 text-(--text-muted)"
				/>
				<input
					type="search"
					bind:value={locationQuery}
					placeholder="Search city…"
					aria-label="Search weather city"
					class="w-full rounded-full border border-(--border-subtle) bg-(--surface-card) py-1.5 pr-3 pl-8 text-xs text-(--text-primary) placeholder:text-(--text-muted) focus:border-(--accent) focus:outline-none"
				/>
			</div>
			<button
				type="submit"
				disabled={locationSearching}
				class="shrink-0 rounded-full bg-(--accent) px-3.5 py-1.5 text-xs font-medium text-slate-950 transition hover:opacity-90 disabled:opacity-50"
			>
				{locationSearching ? '…' : 'Search'}
			</button>
		</form>
		{#if locationError}
			<p class="mt-2 text-(--text-muted)">{locationError}</p>
		{:else if locationResults.length > 0}
			<ul
				class="mt-2 divide-y divide-(--border-subtle) overflow-hidden rounded-xl bg-(--surface-card)"
			>
				{#each locationResults as loc (loc.id)}
					<li>
						<button
							type="button"
							onclick={() => selectLocation(loc)}
							class="flex w-full items-center justify-between gap-2 px-3 py-2 text-left transition hover:bg-(--surface-hover)"
						>
							<span class="truncate text-(--text-primary)">
								{loc.name}{loc.admin1 ? `, ${loc.admin1}` : ''}
							</span>
							{#if loc.country}
								<span class="shrink-0 text-[11px] text-(--text-muted)">{loc.country}</span>
							{/if}
						</button>
					</li>
				{/each}
			</ul>
		{/if}
	</div>
</div>

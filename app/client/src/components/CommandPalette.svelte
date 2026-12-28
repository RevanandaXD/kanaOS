<script lang="ts">
	import { fade, scale } from 'svelte/transition';
	import MagnifyingGlassIcon from 'phosphor-svelte/lib/MagnifyingGlass';
	import CubeIcon from 'phosphor-svelte/lib/Cube';
	import SunIcon from 'phosphor-svelte/lib/Sun';
	import MoonIcon from 'phosphor-svelte/lib/Moon';
	import EyeIcon from 'phosphor-svelte/lib/Eye';
	import EyeSlashIcon from 'phosphor-svelte/lib/EyeSlash';
	import ArrowsCounterClockwiseIcon from 'phosphor-svelte/lib/ArrowsCounterClockwise';
	import ArrowSquareOutIcon from 'phosphor-svelte/lib/ArrowSquareOut';
	import { getContainers, type Container } from '../api/containers';
	import { themeStore } from '#lib/theme.svelte.ts';
	import { privacyStore } from '#lib/hidePort.svelte.ts';

	let { open = $bindable(false) }: { open: boolean } = $props();

	let query = $state('');
	let selectedIndex = $state(0);
	let containers = $state<Container[]>([]);
	let loading = $state(false);
	let inputRef = $state<HTMLInputElement | null>(null);

	type PaletteItem = {
		id: string;
		label: string;
		hint?: string;
		group: 'Actions' | 'Containers';
		kind: 'theme' | 'ports' | 'reset-order' | 'container';
		href?: string | null;
		state?: string;
		run: () => void;
	};

	function containerLink(item: Container): string | null {
		if (typeof window === 'undefined') return null;
		const port = item.ports.find((p) => p.public);
		if (!port?.public) return null;
		const scheme = port.public === 443 ? 'https' : 'http';
		return `${scheme}://${window.location.hostname}:${port.public}`;
	}

	async function loadContainers() {
		loading = true;
		try {
			const data = await getContainers();
			containers = data.containers ?? [];
		} catch {
			// Keep previously loaded containers
		} finally {
			loading = false;
		}
	}

	$effect(() => {
		if (open) {
			query = '';
			selectedIndex = 0;
			void loadContainers();
			queueMicrotask(() => inputRef?.focus());
		}
	});

	const items = $derived.by<PaletteItem[]>(() => {
		const actions: PaletteItem[] = [
			{
				id: 'action-theme',
				label: themeStore.current === 'dark' ? 'Switch to Light theme' : 'Switch to Dark theme',
				hint: 'Theme',
				group: 'Actions',
				kind: 'theme',
				run: () => themeStore.toggle()
			},
			{
				id: 'action-ports',
				label: privacyStore.current === 'hide' ? 'Show container ports' : 'Hide container ports',
				hint: 'Privacy',
				group: 'Actions',
				kind: 'ports',
				run: () => privacyStore.toggle()
			},
			{
				id: 'action-reset-order',
				label: 'Reset container order',
				hint: 'Layout',
				group: 'Actions',
				kind: 'reset-order',
				run: () => {
					localStorage.removeItem('kanaos-container-order');
					window.location.reload();
				}
			}
		];

		const containerItems: PaletteItem[] = containers.map((c) => {
			const href = containerLink(c);
			return {
				id: `container-${c.id}`,
				label: c.name || c.id.slice(0, 12),
				hint: href ?? c.image,
				group: 'Containers',
				kind: 'container',
				href,
				state: c.state,
				run: () => {
					if (href) {
						window.open(href, '_blank', 'noreferrer');
					}
				}
			};
		});

		const q = query.trim().toLowerCase();
		const all = [...actions, ...containerItems];
		if (!q) return all;
		return all.filter(
			(item) =>
				item.label.toLowerCase().includes(q) ||
				(item.hint && item.hint.toLowerCase().includes(q)) ||
				item.group.toLowerCase().includes(q)
		);
	});

	$effect(() => {
		if (selectedIndex >= items.length) {
			selectedIndex = Math.max(0, items.length - 1);
		}
	});

	function close() {
		open = false;
	}

	function execute(item: PaletteItem) {
		close();
		item.run();
	}

	function handleWindowKeyDown(event: KeyboardEvent) {
		if ((event.ctrlKey || event.metaKey) && event.key.toLowerCase() === 'k') {
			event.preventDefault();
			open = !open;
			return;
		}
		if (!open) return;

		if (event.key === 'Escape') {
			event.preventDefault();
			close();
		} else if (event.key === 'ArrowDown') {
			event.preventDefault();
			if (items.length > 0) selectedIndex = (selectedIndex + 1) % items.length;
		} else if (event.key === 'ArrowUp') {
			event.preventDefault();
			if (items.length > 0) selectedIndex = (selectedIndex - 1 + items.length) % items.length;
		} else if (event.key === 'Enter') {
			const item = items[selectedIndex];
			if (item) {
				event.preventDefault();
				execute(item);
			}
		}
	}
</script>

<svelte:window onkeydown={handleWindowKeyDown} />

{#if open}
	<div
		class="fixed inset-0 z-[70] flex items-start justify-center bg-black/55 px-4 pt-[12vh] backdrop-blur-sm"
		transition:fade={{ duration: 120 }}
		role="dialog"
		aria-modal="true"
		aria-label="Command palette"
		tabindex="-1"
		onpointerdown={(e) => {
			if (e.target === e.currentTarget) close();
		}}
	>
		<div
			class="surface-dropdown w-full max-w-lg overflow-hidden rounded-2xl border border-(--border-subtle) text-(--text-primary) shadow-2xl backdrop-blur-2xl"
			transition:scale={{ start: 0.96, duration: 140 }}
		>
			<div class="flex items-center gap-2.5 border-b border-(--border-subtle) px-4 py-3">
				<MagnifyingGlassIcon size={16} class="shrink-0 text-(--text-muted)" />
				<input
					bind:this={inputRef}
					bind:value={query}
					type="search"
					placeholder="Search containers or actions…"
					class="min-w-0 flex-1 bg-transparent text-sm text-(--text-primary) placeholder:text-(--text-muted) focus:outline-none"
				/>
				<kbd
					class="hidden rounded-md bg-(--surface-inset) px-1.5 py-0.5 font-mono text-[10px] text-(--text-muted) sm:inline-block"
				>
					ESC
				</kbd>
			</div>

			<div class="max-h-72 overflow-y-auto p-2">
				{#if items.length === 0}
					<p class="px-3 py-6 text-center text-xs text-(--text-muted)">
						{loading ? 'Loading containers…' : 'No matching results'}
					</p>
				{:else}
					<ul class="space-y-0.5">
						{#each items as item, idx (item.id)}
							{@const active = idx === selectedIndex}
							<li>
								<button
									type="button"
									onmouseenter={() => (selectedIndex = idx)}
									onclick={() => execute(item)}
									class="flex w-full items-center justify-between gap-3 rounded-xl px-3 py-2 text-left text-xs transition-colors {active
										? 'bg-(--accent) text-slate-950'
										: 'text-(--text-primary) hover:bg-(--surface-hover)'}"
								>
									<div class="flex min-w-0 items-center gap-2.5">
										{#if item.kind === 'theme'}
											{#if themeStore.current === 'dark'}
												<SunIcon size={14} class="shrink-0" />
											{:else}
												<MoonIcon size={14} class="shrink-0" />
											{/if}
										{:else if item.kind === 'ports'}
											{#if privacyStore.current === 'hide'}
												<EyeIcon size={14} class="shrink-0" />
											{:else}
												<EyeSlashIcon size={14} class="shrink-0" />
											{/if}
										{:else if item.kind === 'reset-order'}
											<ArrowsCounterClockwiseIcon size={14} class="shrink-0" />
										{:else}
											<CubeIcon size={14} class="shrink-0" />
										{/if}
										<span class="truncate font-medium">{item.label}</span>
										{#if item.state}
											<span
												class="h-1.5 w-1.5 shrink-0 rounded-full {active
													? 'bg-slate-950/60'
													: item.state === 'running'
														? 'bg-emerald-400'
														: 'bg-(--text-muted)'}"
											></span>
										{/if}
									</div>
									<div class="flex shrink-0 items-center gap-1.5">
										{#if item.hint}
											<span
												class="max-w-36 truncate font-mono text-[10px] {active
													? 'text-slate-950/70'
													: 'text-(--text-muted)'}"
											>
												{item.hint}
											</span>
										{/if}
										{#if item.href}
											<ArrowSquareOutIcon size={12} class="opacity-70" />
										{/if}
									</div>
								</button>
							</li>
						{/each}
					</ul>
				{/if}
			</div>
		</div>
	</div>
{/if}

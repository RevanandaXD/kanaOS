<script lang="ts">
	import GearIcon from 'phosphor-svelte/lib/GearSix';
	import ImageIcon from 'phosphor-svelte/lib/Image';
	import DesktopIcon from 'phosphor-svelte/lib/DesktopIcon';
	import PaletteIcon from 'phosphor-svelte/lib/Palette';
	import InfoIcon from 'phosphor-svelte/lib/Info';
	import XIcon from 'phosphor-svelte/lib/X';
	import SystemTab from './dropdown/SystemTab.svelte';
	import WallpaperTab from './dropdown/WallpaperTab.svelte';
	import AppearanceTab from './dropdown/AppearanceTab.svelte';
	import GeneralTab from './dropdown/GeneralTab.svelte';
	import AboutTab from './dropdown/AboutTab.svelte';

	let { onclose }: { onclose?: () => void } = $props();

	type MenuItem = {
		id: 'systemInformation' | 'wallpaper' | 'appearance' | 'general' | 'about';
		label: string;
		icon: typeof ImageIcon;
	};

	const menuItems: MenuItem[] = [
		{ id: 'systemInformation', label: 'System', icon: DesktopIcon },
		{ id: 'wallpaper', label: 'Wallpaper', icon: ImageIcon },
		{ id: 'appearance', label: 'Appearance', icon: PaletteIcon },
		{ id: 'general', label: 'General', icon: GearIcon },
		{ id: 'about', label: 'About', icon: InfoIcon }
	];

	let active = $state<MenuItem['id']>('systemInformation');
	const activeItem = $derived(menuItems.find((item) => item.id === active) ?? menuItems[0]);
</script>

<div
	class="surface-dropdown flex max-h-[min(80dvh,34rem)] w-full flex-col overflow-hidden rounded-2xl border border-(--border-subtle) text-(--text-primary) shadow-2xl backdrop-blur-2xl sm:h-[26rem] sm:flex-row"
>
	<!-- Sidebar -->
	<aside
		class="shrink-0 border-b border-(--border-subtle) bg-(--surface-inset) p-2 sm:w-44 sm:border-r sm:border-b-0 sm:p-2.5"
	>
		<nav class="flex flex-row gap-1 overflow-x-auto sm:flex-col sm:overflow-visible">
			{#each menuItems as item (item.id)}
				{@const Icon = item.icon}
				{@const isActive = active === item.id}
				<button
					type="button"
					onclick={() => (active = item.id)}
					class="flex shrink-0 items-center gap-2.5 rounded-full px-3 py-1.5 text-left text-xs font-medium transition-colors sm:w-full sm:py-2 {isActive
						? 'bg-(--accent) text-slate-950'
						: 'text-(--text-secondary) hover:bg-(--surface-hover) hover:text-(--text-primary)'}"
				>
					<Icon size={15} weight={isActive ? 'fill' : 'regular'} class="shrink-0" />
					<span class="truncate">{item.label}</span>
				</button>
			{/each}
		</nav>
	</aside>

	<!-- Content -->
	<section class="flex min-h-0 min-w-0 flex-1 flex-col">
		<header class="flex shrink-0 items-center justify-between px-4 pt-3.5 pb-2.5 sm:px-5 sm:pt-4">
			<div class="flex items-center gap-2 text-(--text-primary)">
				<activeItem.icon size={16} class="text-(--accent)" />
				<h2 class="text-sm font-medium tracking-tight">{activeItem.label}</h2>
			</div>
			{#if onclose}
				<button
					type="button"
					onclick={onclose}
					aria-label="Close settings"
					class="flex h-7 w-7 items-center justify-center rounded-full text-(--text-muted) transition-colors hover:bg-(--surface-hover) hover:text-(--text-primary)"
				>
					<XIcon size={15} />
				</button>
			{/if}
		</header>

		<div class="flex-1 overflow-y-auto px-4 pt-1 pb-4 sm:px-5 sm:pb-5">
			{#if active === 'systemInformation'}
				<SystemTab />
			{:else if active === 'wallpaper'}
				<WallpaperTab />
			{:else if active === 'appearance'}
				<AppearanceTab />
			{:else if active === 'general'}
				<GeneralTab />
			{:else}
				<AboutTab />
			{/if}
		</div>
	</section>
</div>

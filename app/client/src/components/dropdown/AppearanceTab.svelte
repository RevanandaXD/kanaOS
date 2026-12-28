<script lang="ts">
	import SunIcon from 'phosphor-svelte/lib/Sun';
	import MoonIcon from 'phosphor-svelte/lib/Moon';
	import { themeStore } from '#lib/theme.svelte.ts';
</script>

<div class="divide-y divide-(--border-subtle) rounded-xl bg-(--surface-inset) px-4 text-xs">
	<div class="flex items-center justify-between gap-4 py-3">
		<div>
			<p class="font-medium text-(--text-primary)">Theme</p>
			<p class="mt-0.5 text-(--text-muted)">Interface color scheme</p>
		</div>
		<div class="flex items-center gap-1 rounded-full bg-(--surface-card) p-0.5">
			<button
				type="button"
				onclick={() => themeStore.setTheme('dark')}
				class="inline-flex items-center gap-1.5 rounded-full px-2.5 py-1 text-[11px] font-medium transition-colors {themeStore.current ===
				'dark'
					? 'bg-(--accent) text-slate-950'
					: 'text-(--text-muted) hover:text-(--text-primary)'}"
			>
				<MoonIcon size={12} weight={themeStore.current === 'dark' ? 'fill' : 'regular'} />
				Dark
			</button>
			<button
				type="button"
				onclick={() => themeStore.setTheme('light')}
				class="inline-flex items-center gap-1.5 rounded-full px-2.5 py-1 text-[11px] font-medium transition-colors {themeStore.current ===
				'light'
					? 'bg-(--accent) text-slate-950'
					: 'text-(--text-muted) hover:text-(--text-primary)'}"
			>
				<SunIcon size={12} weight={themeStore.current === 'light' ? 'fill' : 'regular'} />
				Light
			</button>
		</div>
	</div>

	<div class="flex items-center justify-between gap-4 py-3">
		<div>
			<p class="font-medium text-(--text-primary)">Accent</p>
			<p class="mt-0.5 text-(--text-muted)">Active highlight color</p>
		</div>
		<span class="h-4 w-4 rounded-full bg-(--accent)"></span>
	</div>
</div>

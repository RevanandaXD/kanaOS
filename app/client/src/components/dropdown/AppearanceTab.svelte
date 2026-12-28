<script lang="ts">
	import SunIcon from 'phosphor-svelte/lib/Sun';
	import MoonIcon from 'phosphor-svelte/lib/Moon';
	import CheckIcon from 'phosphor-svelte/lib/Check';
	import { themeStore } from '#lib/theme.svelte.ts';
	import { accentStore, accentOptions } from '#lib/accent.svelte.ts';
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

	<div class="flex flex-col gap-3 py-3 sm:flex-row sm:items-center sm:justify-between">
		<div>
			<p class="font-medium text-(--text-primary)">Accent</p>
			<p class="mt-0.5 text-(--text-muted)">
				{accentOptions.find((o) => o.id === accentStore.current)?.label ?? 'Cyan'}
			</p>
		</div>
		<div class="flex flex-wrap items-center gap-2" role="radiogroup" aria-label="Accent color">
			{#each accentOptions as option (option.id)}
				{@const active = accentStore.current === option.id}
				<button
					type="button"
					role="radio"
					aria-checked={active}
					aria-label={option.label}
					title={option.label}
					onclick={() => accentStore.setAccent(option.id)}
					style="background-color: {option.swatch}"
					class="flex h-6 w-6 items-center justify-center rounded-full text-slate-950 transition-transform {active
						? 'scale-110 ring-2 ring-(--text-primary) ring-offset-2 ring-offset-(--surface-card-base)'
						: 'opacity-80 hover:scale-105 hover:opacity-100'}"
				>
					{#if active}
						<CheckIcon size={12} weight="bold" />
					{/if}
				</button>
			{/each}
		</div>
	</div>
</div>

<script lang="ts">
	import icon from '#lib/assets/logo.webp';
	import { version, author } from '../../../package.json' with { type: 'json' };

	const repo = 'https://github.com/revanandaaxd/kanaOS';

	const info = [
		['Version', `v${version}`],
		['Author', `${author}`],
		['Frontend', 'SvelteKit'],
		['Backend', 'Go']
	];

	const links = [
		['Source code', repo],
		['Changelog', `${repo}/releases`],
		['Report a bug', `${repo}/issues/new`]
	];

	let copied = $state(false);

	async function copyInfo() {
		try {
			await navigator.clipboard.writeText(info.map(([k, v]) => `${k}: ${v}`).join('\n'));
			copied = true;
			setTimeout(() => (copied = false), 1500);
		} catch {
			// catch 
		}
	}

	const button =
		'rounded-full border border-(--border-subtle) px-3.5 py-1.5 text-xs text-(--text-primary) transition-colors hover:bg-(--border-subtle) focus-visible:outline-2 focus-visible:outline-(--text-primary)';
</script>

<div class="space-y-3">
	<div class="flex flex-col gap-3 items-center rounded-2xl bg-(--surface-inset) px-5 py-7 text-center">
		<img src={icon} alt="" class="w-40 object-contain" />
		<p class="mt-1 max-w-xs text-xs text-(--text-muted)">
			Personal dashboard for containers and system monitoring.
		</p>
		<div class="mt-4 flex flex-wrap justify-center gap-2">
			{#each links as [label, href] (label)}
				<a {href} target="_blank" rel="noreferrer" class={button}>{label}</a>
			{/each}
		</div>
	</div>

	<div class="rounded-2xl bg-(--surface-inset) p-5">
		<dl class="grid grid-cols-2 gap-x-4 gap-y-3">
			{#each info as [label, value] (label)}
				<div class="min-w-0">
					<dt class="text-xs text-(--text-muted)">{label}</dt>
					<dd class="truncate text-sm font-medium text-(--text-primary)">{value}</dd>
				</div>
			{/each}
		</dl>
		<button type="button" onclick={copyInfo} class="{button} mt-4 w-full">
			{copied ? 'Copied' : 'Copy info'}
		</button>
	</div>
</div>
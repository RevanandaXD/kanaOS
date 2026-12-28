<script lang="ts">
	import icon from '#lib/assets/favicon.ico';
	import { version, author } from '../../../package.json' with { type: 'json' };
</script>

<div class="rounded-xl bg-(--surface-inset) p-5">
	<div class="flex items-center gap-4">
		<img src={icon} alt="KanaOS" class="h-12 w-12 shrink-0 object-contain" />
		<div class="min-w-0">
			<h3 class="text-sm font-semibold text-(--text-primary)">KanaOS</h3>
			<p class="mt-0.5 text-xs text-(--text-muted)">
				Personal dashboard for containers and system monitoring.
			</p>
		</div>
	</div>
	<div
		class="mt-4 flex items-center justify-between border-t border-(--border-subtle) pt-3 text-xs text-(--text-muted)"
	>
		<span>Version {version}</span>
		<span>{author}</span>
	</div>
</div>

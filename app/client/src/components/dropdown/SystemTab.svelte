<script lang="ts">
	import CpuIcon from 'phosphor-svelte/lib/Cpu';
	import MemoryIcon from 'phosphor-svelte/lib/Memory';
	import HardDriveIcon from 'phosphor-svelte/lib/HardDrive';
	import { getSystem, type SystemInfo } from '../../api/system';

	let systemInfo = $state<SystemInfo | null>(null);
	let systemError = $state('');
	let systemLoading = $state(false);

	async function loadSystem() {
		if (systemLoading) return;
		systemLoading = true;
		systemError = '';
		try {
			systemInfo = await getSystem();
		} catch (err) {
			systemError = err instanceof Error ? err.message : 'Failed to load system information';
		} finally {
			systemLoading = false;
		}
	}

	$effect(() => {
		if (!systemInfo && !systemLoading && !systemError) {
			void loadSystem();
		}
	});

	$effect(() => {
		if (!systemInfo) return;
		const timer = setInterval(() => {
			void loadSystem();
		}, 3000);
		return () => clearInterval(timer);
	});

	function formatBytes(bytes: number): string {
		if (!bytes) return '0 B';
		const gib = bytes / 1024 ** 3;
		if (gib >= 1) return `${gib.toFixed(gib >= 10 ? 1 : 2)} GiB`;
		const mib = bytes / 1024 ** 2;
		return `${mib.toFixed(0)} MiB`;
	}

	function formatUptime(seconds: number): string {
		const d = Math.floor(seconds / 86400);
		const h = Math.floor((seconds % 86400) / 3600);
		const m = Math.floor((seconds % 3600) / 60);
		const parts: string[] = [];
		if (d) parts.push(`${d}d`);
		if (h) parts.push(`${h}h`);
		if (m || parts.length === 0) parts.push(`${m}m`);
		return parts.join(' ');
	}

	function percent(used: number, total: number): number {
		if (!total) return 0;
		return Math.min(100, Math.round((used / total) * 100));
	}
</script>

{#if systemLoading && !systemInfo}
	<div class="flex h-48 items-center justify-center text-xs text-(--text-muted)">
		Loading system…
	</div>
{:else if systemError && !systemInfo}
	<div class="rounded-xl bg-(--surface-inset) p-4 text-xs">
		<p class="font-medium text-rose-400">Unable to load system info</p>
		<p class="mt-1 text-(--text-muted)">{systemError}</p>
		<button
			type="button"
			class="mt-3 rounded-full bg-(--surface-hover) px-3 py-1 text-xs font-medium text-(--text-primary) transition hover:bg-(--accent-soft) hover:text-(--accent)"
			onclick={() => {
				systemInfo = null;
				systemError = '';
				void loadSystem();
			}}
		>
			Retry
		</button>
	</div>
{:else if systemInfo}
	{@const disk = systemInfo.disks?.[0]}
	{@const cpuPct = Math.round(systemInfo.cpu_usage ?? 0)}
	{@const memPct = Math.round(
		systemInfo.mem_usage ?? percent(systemInfo.mem_used, systemInfo.mem_total)
	)}
	{@const diskPct = disk ? percent(disk.used, disk.total) : 0}

	<div class="space-y-3">
		<div class="divide-y divide-(--border-subtle) rounded-xl bg-(--surface-inset) px-4">
			<div class="py-3">
				<div class="flex items-center justify-between text-xs">
					<span class="flex items-center gap-2 text-(--text-primary)">
						<CpuIcon size={14} class="text-(--accent)" />
						CPU
					</span>
					<span class="font-mono text-[11px] text-(--text-secondary) tabular-nums">
						{cpuPct}% · {systemInfo.cpus} cores
					</span>
				</div>
				<div class="mt-2 h-1.5 w-full overflow-hidden rounded-full bg-(--surface-hover)">
					<div
						class="h-full rounded-full bg-(--accent) transition-all duration-500"
						style="width: {Math.min(100, cpuPct)}%"
					></div>
				</div>
			</div>

			<div class="py-3">
				<div class="flex items-center justify-between text-xs">
					<span class="flex items-center gap-2 text-(--text-primary)">
						<MemoryIcon size={14} class="text-indigo-400" />
						Memory
					</span>
					<span class="font-mono text-[11px] text-(--text-secondary) tabular-nums">
						{memPct}% · {formatBytes(systemInfo.mem_used)} / {formatBytes(systemInfo.mem_total)}
					</span>
				</div>
				<div class="mt-2 h-1.5 w-full overflow-hidden rounded-full bg-(--surface-hover)">
					<div
						class="h-full rounded-full bg-indigo-400 transition-all duration-500"
						style="width: {Math.min(100, memPct)}%"
					></div>
				</div>
			</div>

			<div class="py-3">
				<div class="flex items-center justify-between text-xs">
					<span class="flex items-center gap-2 text-(--text-primary)">
						<HardDriveIcon size={14} class="text-emerald-400" />
						Disk
					</span>
					<span class="font-mono text-[11px] text-(--text-secondary) tabular-nums">
						{#if disk}
							{diskPct}% · {formatBytes(disk.used)} / {formatBytes(disk.total)}
						{:else}
							N/A
						{/if}
					</span>
				</div>
				<div class="mt-2 h-1.5 w-full overflow-hidden rounded-full bg-(--surface-hover)">
					<div
						class="h-full rounded-full bg-emerald-400 transition-all duration-500"
						style="width: {Math.min(100, diskPct)}%"
					></div>
				</div>
			</div>
		</div>

		<div class="divide-y divide-(--border-subtle) rounded-xl bg-(--surface-inset) px-4 text-xs">
			<div class="flex items-center justify-between gap-4 py-2.5">
				<span class="text-(--text-muted)">OS</span>
				<span class="truncate text-right text-(--text-primary)">{systemInfo.os || '-'}</span>
			</div>
			<div class="flex items-center justify-between gap-4 py-2.5">
				<span class="text-(--text-muted)">Host</span>
				<span class="truncate text-right text-(--text-primary)">{systemInfo.hostname || '-'}</span>
			</div>
			<div class="flex items-center justify-between gap-4 py-2.5">
				<span class="text-(--text-muted)">Kernel</span>
				<span class="truncate text-right text-(--text-primary)">{systemInfo.kernel || '-'}</span>
			</div>
			<div class="flex items-center justify-between gap-4 py-2.5">
				<span class="text-(--text-muted)">Arch</span>
				<span class="truncate text-right text-(--text-primary)">{systemInfo.arch || '-'}</span>
			</div>
			<div class="flex items-center justify-between gap-4 py-2.5">
				<span class="text-(--text-muted)">Uptime</span>
				<span class="font-mono text-[11px] text-(--text-primary) tabular-nums">
					{formatUptime(systemInfo.uptime)}
				</span>
			</div>
		</div>
	</div>
{/if}

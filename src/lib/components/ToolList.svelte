<script lang="ts">
	let { tools = [] }: { tools?: string[] } = $props();

	const knownTools = ['maya', 'blender', 'zbrush', 'substance', 'unreal'];

	function iconFor(tool: string): string | null {
		const name = tool.toLowerCase();
		const key = knownTools.find((known) => name.includes(known));
		return key ? `/icons/tools/${key}.svg` : null;
	}
</script>

<ul class="tool-list">
	{#each tools as tool}
		{@const icon = iconFor(tool)}
		<li class:plain={!icon}>{#if icon}<img src={icon} alt="" width="22" height="22" loading="lazy" decoding="async" />{/if}<span>{tool}</span></li>
	{/each}
</ul>

<style>
	.tool-list { display: flex; flex-wrap: wrap; gap: .6rem; margin: 0; padding: 0; list-style: none; }
	.tool-list li { display: inline-flex; align-items: center; gap: .6rem; min-height: 2.5rem; padding: .45rem .8rem .45rem .5rem; border: 1px solid rgba(255,255,255,.22); background: #1a1a19; color: #f0eeea; font-size: .94rem; font-weight: 500; line-height: 1.3; }
	.tool-list li.plain { padding-left: .8rem; }
	.tool-list img { flex: 0 0 auto; width: 1.4rem; height: 1.4rem; }
</style>

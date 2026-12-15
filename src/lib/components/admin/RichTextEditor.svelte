<script lang="ts">
	import { onMount, untrack } from 'svelte';
	import { Editor } from '@tiptap/core';
	import StarterKit from '@tiptap/starter-kit';
	import { TextSizeMark } from '#lib/rich-text/text-size-mark';
	import type { TextSize } from '#lib/rich-text/format';

	let { name, value = '', label = 'Full description' }: { name: string; value?: string; label?: string } = $props();

	let html = $state(untrack(() => value));
	let host: HTMLDivElement | undefined = $state();
	let editor: Editor | null = $state(null);
	let tick = $state(0);
	let linkOpen = $state(false);
	let linkValue = $state('');

	onMount(() => {
		const instance = new Editor({
			element: host,
			extensions: [
				StarterKit.configure({
					heading: { levels: [2, 3, 4] },
					link: {
						openOnClick: false,
						autolink: true,
						defaultProtocol: 'https',
						HTMLAttributes: { rel: 'noopener noreferrer' }
					}
				}),
				TextSizeMark
			],
			content: value,
			editorProps: {
				attributes: { class: 'rte-content', 'aria-label': label, role: 'textbox', 'aria-multiline': 'true' }
			},
			onUpdate: ({ editor: current }) => {
				html = current.getHTML();
			},
			onTransaction: () => {
				tick++;
			}
		});
		editor = instance;
		html = instance.getHTML();
		return () => instance.destroy();
	});

	function isActive(mark: string, attributes?: Record<string, unknown>): boolean {
		void tick;
		return editor?.isActive(mark, attributes) ?? false;
	}

	function currentBlock(): string {
		void tick;
		if (!editor) return 'paragraph';
		for (const level of [2, 3, 4]) if (editor.isActive('heading', { level })) return `h${level}`;
		return 'paragraph';
	}

	function currentSize(): string {
		void tick;
		return (editor?.getAttributes('textSize').size as string | undefined) ?? '';
	}

	function setBlock(choice: string) {
		if (!editor) return;
		const chain = editor.chain().focus();
		if (choice === 'paragraph') chain.setParagraph().run();
		else chain.setHeading({ level: Number(choice.slice(1)) as 2 | 3 | 4 }).run();
	}

	function setSize(choice: string) {
		if (!editor) return;
		const chain = editor.chain().focus();
		if (!choice) chain.unsetTextSize().run();
		else chain.setTextSize(choice as TextSize).run();
	}

	function openLink() {
		if (!editor) return;
		linkValue = (editor.getAttributes('link').href as string | undefined) ?? '';
		linkOpen = true;
	}

	function normalizeLink(raw: string): string {
		const trimmed = raw.trim();
		if (!trimmed) return '';
		if (/^(https?:\/\/|mailto:|\/|#)/i.test(trimmed)) return trimmed;
		return `https://${trimmed}`;
	}

	function applyLink() {
		const href = normalizeLink(linkValue);
		if (editor && href) editor.chain().focus().extendMarkRange('link').setLink({ href }).run();
		linkOpen = false;
	}

	function onLinkKeydown(event: KeyboardEvent) {
		// Enter would otherwise submit the surrounding project form.
		if (event.key === 'Enter') {
			event.preventDefault();
			applyLink();
		}
		if (event.key === 'Escape') {
			event.preventDefault();
			linkOpen = false;
		}
	}

	function removeLink() {
		editor?.chain().focus().extendMarkRange('link').unsetLink().run();
		linkOpen = false;
	}
</script>

<div class="rte">
	<div class="toolbar" role="toolbar" aria-label="Text formatting">
		<select class="tool-select" aria-label="Text style" value={currentBlock()} onchange={(event) => setBlock(event.currentTarget.value)} disabled={!editor}>
			<option value="paragraph">Paragraph</option>
			<option value="h2">Heading 2</option>
			<option value="h3">Heading 3</option>
			<option value="h4">Heading 4</option>
		</select>
		<select class="tool-select" aria-label="Text size" value={currentSize()} onchange={(event) => setSize(event.currentTarget.value)} disabled={!editor}>
			<option value="">Normal size</option>
			<option value="small">Small</option>
			<option value="large">Large</option>
			<option value="xlarge">Extra large</option>
		</select>
		<span class="divider" aria-hidden="true"></span>
		<button type="button" class="tool" aria-pressed={isActive('bold')} onclick={() => editor?.chain().focus().toggleBold().run()} disabled={!editor} aria-label="Bold"><b>B</b></button>
		<button type="button" class="tool" aria-pressed={isActive('italic')} onclick={() => editor?.chain().focus().toggleItalic().run()} disabled={!editor} aria-label="Italic"><i>I</i></button>
		<button type="button" class="tool" aria-pressed={isActive('underline')} onclick={() => editor?.chain().focus().toggleUnderline().run()} disabled={!editor} aria-label="Underline"><u>U</u></button>
		<span class="divider" aria-hidden="true"></span>
		<button type="button" class="tool" aria-pressed={isActive('bulletList')} onclick={() => editor?.chain().focus().toggleBulletList().run()} disabled={!editor}>Bullets</button>
		<button type="button" class="tool" aria-pressed={isActive('orderedList')} onclick={() => editor?.chain().focus().toggleOrderedList().run()} disabled={!editor}>Numbered</button>
		<button type="button" class="tool" aria-pressed={isActive('blockquote')} onclick={() => editor?.chain().focus().toggleBlockquote().run()} disabled={!editor}>Quote</button>
		<span class="divider" aria-hidden="true"></span>
		<button type="button" class="tool" aria-pressed={isActive('link')} onclick={openLink} disabled={!editor}>Link</button>
		<button type="button" class="tool" onclick={() => editor?.chain().focus().clearNodes().unsetAllMarks().run()} disabled={!editor}>Clear format</button>
		<span class="divider" aria-hidden="true"></span>
		<button type="button" class="tool" onclick={() => editor?.chain().focus().undo().run()} disabled={!editor}>Undo</button>
		<button type="button" class="tool" onclick={() => editor?.chain().focus().redo().run()} disabled={!editor}>Redo</button>
	</div>

	{#if linkOpen}
		<!-- A div, not a form: the editor already lives inside the project form and forms cannot be nested. -->
		<div class="link-bar" role="group" aria-label="Edit link">
			<label>Link address <input type="text" bind:value={linkValue} placeholder="https://… or /page" onkeydown={onLinkKeydown} /></label>
			<button type="button" class="tool primary" onclick={applyLink}>Apply</button>
			<button type="button" class="tool" onclick={removeLink}>Remove link</button>
			<button type="button" class="tool" onclick={() => (linkOpen = false)}>Cancel</button>
		</div>
	{/if}

	<div class="surface" bind:this={host}></div>
	<input type="hidden" {name} value={html} />
	<p class="hint">Links to other websites open in a new tab automatically. Links to pages on this site stay in the same tab.</p>
</div>

<style>
	.rte { display: flex; flex-direction: column; gap: .6rem; }
	.toolbar { display: flex; flex-wrap: wrap; align-items: center; gap: .4rem; padding: .5rem; border: 1px solid #6f6d67; border-bottom: 0; background: #1f1f1d; }
	.tool { min-height: 2.25rem; padding: .35rem .65rem; border: 1px solid rgba(255,255,255,.22); background: transparent; color: #f0eeea; font: inherit; font-size: .9rem; cursor: pointer; }
	.tool:hover:not(:disabled) { border-color: var(--red); }
	.tool[aria-pressed='true'] { border-color: var(--red); background: rgba(211,59,45,.22); }
	.tool:disabled { opacity: .45; cursor: default; }
	.tool.primary { background: var(--red); border-color: var(--red); color: white; }
	.tool-select { min-height: 2.25rem; padding: .3rem .5rem; border: 1px solid rgba(255,255,255,.22); background: #161615; color: #f0eeea; font: inherit; font-size: .9rem; }
	.divider { width: 1px; height: 1.5rem; margin-inline: .2rem; background: rgba(255,255,255,.2); }
	.link-bar { display: flex; flex-wrap: wrap; align-items: end; gap: .5rem; padding: .6rem; border: 1px solid #6f6d67; background: #161615; }
	.link-bar label { display: flex; flex: 1 1 18rem; min-width: 0; flex-direction: column; gap: .35rem; font-size: .88rem; font-weight: 700; color: #f0eeea; }
	.link-bar input { min-height: 2.5rem; padding: .5rem .7rem; border: 1px solid #6f6d67; background: #0f0f0e; color: white; font: inherit; }
	.surface { border: 1px solid #6f6d67; background: #0f0f0e; }
	.hint { margin: 0; color: #6b6a65; font-size: .88rem; line-height: 1.6; }
	:global(.rte-content) { min-height: 16rem; padding: 1.1rem 1.2rem; color: #f0eeea; font-size: 1rem; line-height: 1.75; outline: none; overflow-wrap: anywhere; }
	:global(.rte-content > * + *) { margin-top: .9em; }
	:global(.rte-content h2) { margin-top: 1.6em; font-size: 1.9rem; line-height: 1.1; }
	:global(.rte-content h3) { margin-top: 1.4em; font-size: 1.5rem; line-height: 1.15; }
	:global(.rte-content h4) { margin-top: 1.2em; font-size: 1.15rem; text-transform: uppercase; letter-spacing: .08em; }
	:global(.rte-content a) { color: #ff9a90; text-decoration: underline; }
	:global(.rte-content ul), :global(.rte-content ol) { padding-left: 1.4em; }
	:global(.rte-content blockquote) { margin-left: 0; padding-left: 1rem; border-left: 3px solid var(--red); color: #d8d6d0; }
	:global(.rte-content span[data-size='small']) { font-size: .85em; }
	:global(.rte-content span[data-size='large']) { font-size: 1.25em; }
	:global(.rte-content span[data-size='xlarge']) { font-size: 1.55em; }
	:global(.rte-content p.is-editor-empty:first-child::before) { content: 'Describe the project in your own words.'; float: left; height: 0; color: #7d7b75; pointer-events: none; }
</style>

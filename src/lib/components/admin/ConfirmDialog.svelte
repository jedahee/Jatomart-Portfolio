<script lang="ts">
	let {
		open = $bindable(false),
		title,
		message,
		confirmLabel = 'Delete',
		busy = false,
		onconfirm
	}: {
		open?: boolean;
		title: string;
		message: string;
		confirmLabel?: string;
		busy?: boolean;
		onconfirm: () => void;
	} = $props();

	const uid = $props.id();
	let dialog: HTMLDialogElement | undefined = $state();

	$effect(() => {
		if (!dialog) return;
		if (open && !dialog.open) dialog.showModal();
		if (!open && dialog.open) dialog.close();
	});
</script>

<dialog
	bind:this={dialog}
	class="confirm"
	aria-labelledby={`${uid}-title`}
	aria-describedby={`${uid}-message`}
	onclose={() => (open = false)}
	onclick={(event) => {
		if (event.target === dialog && !busy) open = false;
	}}
>
	<span class="confirm-mark" aria-hidden="true"></span>
	<h2 id={`${uid}-title`} class="confirm-title display">{title}</h2>
	<p id={`${uid}-message`} class="confirm-message">{message}</p>
	<div class="confirm-actions">
		<button type="button" class="confirm-cancel" disabled={busy} onclick={() => (open = false)}>Cancel</button>
		<button type="button" class="confirm-danger" disabled={busy} onclick={onconfirm}>{busy ? 'Working…' : confirmLabel}</button>
	</div>
</dialog>

<style>
	.confirm {
		width: min(28rem, calc(100vw - 2rem));
		max-width: none;
		margin: auto;
		padding: 1.6rem;
		border: 1px solid #d5d4ce;
		border-radius: 0;
		background: #faf9f6;
		color: #22221f;
		box-shadow: 0 24px 60px rgba(0, 0, 0, .35);
	}
	.confirm::backdrop { background: rgba(16, 16, 15, .62); }
	.confirm-mark { display: block; width: 2.6rem; height: .3rem; margin-bottom: 1.1rem; background: var(--red); }
	.confirm-title { margin: 0 0 .6rem; font-size: 2.4rem; line-height: .9; color: #161615; }
	.confirm-message { margin: 0; color: #55544f; font-size: 1rem; line-height: 1.6; overflow-wrap: anywhere; }
	.confirm-actions { display: flex; justify-content: flex-end; gap: .7rem; margin-top: 1.5rem; }
	.confirm-actions button { min-height: 2.8rem; padding: .7rem 1.1rem; border: 1px solid transparent; border-radius: 0; font-size: .94rem; font-weight: 700; letter-spacing: .08em; text-transform: uppercase; cursor: pointer; }
	.confirm-actions button:disabled { cursor: progress; opacity: .6; }
	.confirm-cancel { border-color: #bdbcb6; background: #fff; color: #32312d; }
	.confirm-cancel:hover:not(:disabled) { border-color: #252523; }
	.confirm-danger { background: var(--red); color: #fff; }
	.confirm-danger:hover:not(:disabled) { background: var(--red-dark); }
	.confirm-actions button:focus-visible { outline: 3px solid #252523; outline-offset: 3px; }
	@media (max-width: 560px) {
		.confirm {
			inset: auto 0 0 0;
			width: 100%;
			margin: 0;
			padding: 1.3rem 1.1rem calc(1.1rem + env(safe-area-inset-bottom));
			border-width: 1px 0 0;
		}
		.confirm-title { font-size: 2.1rem; }
		.confirm-actions { flex-direction: column-reverse; }
		.confirm-actions button { width: 100%; min-height: 3rem; }
	}
</style>

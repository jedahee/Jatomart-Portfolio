<script lang="ts">
	import type { ActionData } from './$types';
	let { form }: { form: ActionData } = $props();
</script>

<svelte:head>
	<title>Private access — JATOMART</title>
	<meta name="robots" content="noindex,nofollow" />
</svelte:head>

<main class="login-page">
	<a class="back" href="/"><img src="/icons/arrow-left.svg" alt="" width="18" height="18" class="icon-inline" /> Back to portfolio</a>
	<div class="login-box">
		<div class="login-mark display" aria-hidden="true">JT</div>
		<span class="eyebrow">JATOMART / PRIVATE SPACE</span>
		<h1 class="display">Admin<br />access</h1>
		<p>Sign in with the authorized account to manage this portfolio.</p>
		{#if form?.error}<div class="error" role="alert">{form.error}</div>{/if}
		<form method="POST">
			<label>Email<input name="email" type="email" autocomplete="username" required maxlength="254" /></label>
			<label>Password<input name="password" type="password" autocomplete="current-password" required maxlength="256" /></label>
			<button class="button button--red" type="submit">Sign in <img class="icon-inline" src="/icons/arrow-up-right.svg" alt="" width="18" height="18" /></button>
		</form>
		<a class="forgot" href="/admin/recuperar">Forgot your password?</a>
		<p class="private-note">Public registration disabled <span class="token-sep" aria-hidden="true"></span> Protected session</p>
	</div>
</main>

<style>
	.login-page { position: relative; display: grid; min-height: 100vh; place-items: center; padding: 5.5rem 1rem 2rem; background: radial-gradient(ellipse at 75% 15%, #2d2c2a 0, transparent 42%), #111110; color: var(--paper); }
	.back { position: absolute; top: 2rem; left: var(--gutter); display:inline-flex; align-items:center; gap:.65rem; color: #eceae5; font-size: 1rem; font-weight:600; text-decoration: none; }
	.back img, .icon-inline { filter: brightness(0) invert(1); }
	.login-box { width: min(100%, 500px); padding: clamp(1.6rem,5vw,3.2rem); border: 1px solid rgba(255,255,255,.18); background: rgba(15,15,14,.92); }
	.login-mark { display:grid; width:4rem; height:4rem; place-items:center; margin-bottom:1.8rem; border:1px solid rgba(255,255,255,.24); font-size:2rem; line-height:1; }
	.eyebrow { color: #d7d5cf; font-size: 1rem; letter-spacing: .16em; }
	h1 { margin: 1rem 0 1rem; font-size: clamp(3.4rem, 9vw, 5rem); line-height: .82; }
	.login-box > p { color: #e3e1dc; font-size: 1.02rem; line-height: 1.75; }
	form { display: flex; flex-direction: column; gap: 1.1rem; margin-top: 2rem; }
	label { display: flex; flex-direction: column; gap: .55rem; color: #f0eeea; font-size: .98rem; font-weight: 700; }
	input { min-height: 3.35rem; padding: .85rem .9rem; border: 1px solid #6f6d67; border-radius: 0; background: #191918; color: white; font-size: 1rem; }
	.button { align-self: flex-start; margin-top: .4rem; cursor: pointer; }
	.error { margin-top: 1rem; padding: 1rem; border-left: 4px solid var(--red); background: rgba(211,59,45,.14); font-size: .98rem; line-height:1.6; }
	.forgot { display:inline-flex; align-items:center; min-height:2.75rem; margin-top:1rem; color:#f0eeea; font-size:.98rem; text-decoration:underline; text-underline-offset:4px; }
	.private-note { margin: 1.4rem 0 0 !important; color: #cfcdc7 !important; font-size: .92rem !important; line-height:1.6; }
</style>

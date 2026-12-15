<script lang="ts">let { data } = $props();</script>
<svelte:head>
	<title>Privacy policy — JATOMART</title>
	<meta name="description" content="Privacy policy for the portfolio of José Antonio Tomás Naranjo (JATOMART)." />
	<meta name="robots" content={data.ready ? 'index,follow' : 'noindex,nofollow'} />
	<link rel="canonical" href={data.canonical} />
	<meta property="og:type" content="website" />
	<meta property="og:title" content="Privacy policy — JATOMART" />
	<meta property="og:description" content="Privacy policy for the portfolio of José Antonio Tomás Naranjo (JATOMART)." />
	<meta property="og:url" content={data.canonical} />
	<meta property="og:image" content={`${data.canonical.split('/').slice(0, 3).join('/')}/images/identity-hero.webp`} />
	<meta name="twitter:card" content="summary_large_image" />
	<meta name="twitter:title" content="Privacy policy — JATOMART" />
	<meta name="twitter:description" content="Privacy policy for the portfolio of José Antonio Tomás Naranjo (JATOMART)." />
</svelte:head>
<main class="legal"><a class="back" href="/"><img src="/icons/arrow-left.svg" alt="" width="18" height="18" /> Back to portfolio</a><span class="eyebrow">JATOMART / LEGAL INFORMATION</span><h1 class="display">Privacy</h1>{#if data.ready}<div class="legal-copy">{data.text}</div>{:else}<div class="pending" role="note"><strong>Privacy policy pending.</strong><p>The owner must add the real legal information here from the admin panel. The contact form stays disabled until then.</p></div>{/if}</main>
<style>
.legal{max-width:980px;margin:auto;padding:clamp(2rem,5vw,5rem) var(--gutter) 5rem}.back{display:inline-flex;align-items:center;gap:.7rem;color:#eceae5;font-size:1rem;font-weight:600;text-decoration:none}.back img{filter:brightness(0) invert(1)}.eyebrow{display:block;margin-top:2rem;color:#d8d6d0;font-size:.9rem;font-weight:700;letter-spacing:.16em}h1{margin:1rem 0 2rem;font-size:clamp(3.4rem,10vw,7rem);line-height:.82}.legal-copy{max-width:48rem;color:#eceae5;font-size:1.05rem;line-height:1.9;white-space:pre-wrap}.pending{max-width:44rem;padding:1.4rem;border:1px solid rgba(255,255,255,.2);border-left:4px solid #d59b56;background:#181817}.pending strong{display:block;margin-bottom:.7rem;font-size:1.1rem}.pending p{margin:0;color:#e3e1dc;font-size:1rem;line-height:1.8}
</style>

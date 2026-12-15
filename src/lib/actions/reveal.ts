export function reveal(node: HTMLElement, mode: 'fade' | 'clip' = 'fade') {
	node.dataset.reveal = mode;
	if (typeof IntersectionObserver === 'undefined') {
		node.classList.add('is-visible');
		return {};
	}
	const observer = new IntersectionObserver(
		(entries) => {
			for (const entry of entries) {
				if (!entry.isIntersecting) continue;
				node.classList.add('is-visible');
				observer.unobserve(node);
			}
		},
		{ rootMargin: '0px 0px -8% 0px', threshold: 0.05 }
	);
	observer.observe(node);
	return {
		destroy() {
			observer.disconnect();
		}
	};
}

export function imageReady(node: HTMLImageElement) {
	node.dataset.fade = '';
	const done = () => node.classList.add('is-loaded');
	if (node.complete) done();
	else {
		node.addEventListener('load', done, { once: true });
		node.addEventListener('error', done, { once: true });
	}
	return {};
}

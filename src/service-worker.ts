/// <reference types="@sveltejs/kit" />
/// <reference no-default-lib="true"/>
/// <reference lib="esnext" />
/// <reference lib="webworker" />

import { build, files, version } from '$service-worker';

const sw = self as unknown as ServiceWorkerGlobalScope;
const CACHE_NAME = `pacemate-cache-${version}`;
const ASSETS = [...build, ...files];

sw.addEventListener('install', (event) => {
	event.waitUntil(
		caches
			.open(CACHE_NAME)
			.then(async (cache) => {
				// Content-hashed build assets can use normal HTTP cache
				await cache.addAll(build);
				// Unhashed static files (e.g. icons, manifest) bypass HTTP cache once on SW install
				// so a new deploy never freezes stale HTTP-cached files into the new SW cache
				await Promise.all(
					files.map(async (file) => {
						const response = await fetch(new Request(file, { cache: 'reload' }));
						if (response.ok) {
							await cache.put(file, response);
						}
					})
				);
			})
			.then(() => sw.skipWaiting())
	);
});

sw.addEventListener('activate', (event) => {
	event.waitUntil(
		caches
			.keys()
			.then((keys) =>
				Promise.all(
					keys.filter((key) => key !== CACHE_NAME).map((key) => caches.delete(key))
				)
			)
			.then(() => sw.clients.claim())
	);
});

sw.addEventListener('fetch', (event) => {
	if (event.request.method !== 'GET') return;

	const url = new URL(event.request.url);
	if (url.origin !== sw.location.origin) return;

	event.respondWith(
		(async () => {
			const cache = await caches.open(CACHE_NAME);

			// Serve precached static/build assets directly from cache
			if (ASSETS.includes(url.pathname)) {
				const cached = await cache.match(url.pathname);
				if (cached) return cached;
			}

			// Network-first with cache fallback for HTML routes so offline works seamlessly
			try {
				const response = await fetch(event.request);
				if (response.status === 200) {
					cache.put(event.request, response.clone());
				}
				return response;
			} catch {
				const cached = await cache.match(event.request);
				if (cached) return cached;
				const rootCached = await cache.match('/');
				if (rootCached) return rootCached;
				return new Response('Offline', { status: 503 });
			}
		})()
	);
});

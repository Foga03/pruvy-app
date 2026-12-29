// Solo gli avvisi: nessuna pagina viene tenuta in memoria, l'app si apre sempre nella versione online.
self.addEventListener('install', () => self.skipWaiting())
self.addEventListener('activate', (e) => e.waitUntil(self.clients.claim()))
self.addEventListener('push', (e) => {
  let d = {}
  try { d = e.data.json() } catch { /* avviso senza testo */ }
  const base = new URL('./', self.registration.scope).href
  e.waitUntil(Promise.all([
    self.registration.showNotification(d.titolo || 'Nuovo contatto', { body: d.testo || 'Apri PRUVY per vederlo.', icon: base + 'icona-p-192.png', badge: base + 'icona-p-192.png', tag: d.vai || 'pruvy', data: { vai: d.vai || 'pipeline' } }),
    self.clients.matchAll({ type: 'window' }).then((c) => c.forEach((x) => x.postMessage({ pruvy: 'arrivato' }))),
  ]))
})
self.addEventListener('notificationclick', (e) => {
  e.notification.close()
  const vai = String((e.notification.data && e.notification.data.vai) || 'pipeline')
  e.waitUntil(self.clients.matchAll({ type: 'window', includeUncontrolled: true }).then(async (c) => {
    if (!c.length) return self.clients.openWindow(new URL(vai, self.registration.scope).href)
    const x = await c[0].focus().catch(() => c[0]); x.postMessage({ pruvy: 'vai', vai })
  }))
})

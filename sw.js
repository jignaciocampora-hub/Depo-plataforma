// Service worker de DEPO Plataforma:
// - permite instalarla como app
// - muestra las notificaciones de mensajes aunque la app esté cerrada
// No guarda datos de los jugadores en el dispositivo.
self.addEventListener("install", () => self.skipWaiting());
self.addEventListener("activate", e => e.waitUntil(self.clients.claim()));

self.addEventListener("fetch", e => {
  if (e.request.mode === "navigate") {
    e.respondWith(fetch(e.request).catch(() => new Response(
      '<meta charset="utf-8"><body style="font-family:sans-serif;background:#0b1220;color:#eef2fb;display:grid;place-items:center;height:100vh;margin:0"><p>Sin conexión a internet. Volvé a intentar cuando tengas señal.</p></body>',
      { headers: { "Content-Type": "text/html; charset=utf-8" } })));
  }
});

self.addEventListener("push", e => {
  let d = {};
  try { d = e.data ? e.data.json() : {}; } catch (err) { d = { title: "DEPO", body: e.data ? e.data.text() : "" }; }
  const titulo = d.title || "DEPO";
  const cuerpo = (d.autor ? d.autor + ": " : "") + (d.body || "Tenés un mensaje nuevo");
  e.waitUntil((async () => {
    await self.registration.showNotification(titulo, {
      body: cuerpo, icon: "icon-192.png", badge: "badge-96.png",
      tag: d.tag || undefined, renotify: !!d.tag, vibrate: [120, 60, 120],
      data: { url: d.url || "./#mensajes" }
    });
    try { if (self.navigator.setAppBadge) await self.navigator.setAppBadge(); } catch (err) { }
  })());
});

self.addEventListener("notificationclick", e => {
  e.notification.close();
  const url = new URL((e.notification.data && e.notification.data.url) || "./#mensajes", self.registration.scope).href;
  e.waitUntil((async () => {
    const wins = await self.clients.matchAll({ type: "window", includeUncontrolled: true });
    for (const w of wins) {
      if (w.url.startsWith(self.registration.scope)) { await w.focus(); w.postMessage({ tipo: "abrir", url }); return; }
    }
    await self.clients.openWindow(url);
  })());
});

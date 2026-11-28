// Service worker mínimo: permite instalar la plataforma como app.
// No guarda datos de los jugadores en el dispositivo: todo se pide siempre a la base.
self.addEventListener("install", () => self.skipWaiting());
self.addEventListener("activate", e => e.waitUntil(self.clients.claim()));
self.addEventListener("fetch", e => {
  if (e.request.mode === "navigate") {
    e.respondWith(fetch(e.request).catch(() => new Response(
      '<meta charset="utf-8"><body style="font-family:sans-serif;background:#0b1220;color:#eef2fb;display:grid;place-items:center;height:100vh;margin:0"><p>Sin conexión a internet. Volvé a intentar cuando tengas señal.</p></body>',
      { headers: { "Content-Type": "text/html; charset=utf-8" } })));
  }
});

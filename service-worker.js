const CACHE='training-v79';
const ASSETS=['./','./index.html','./styles.css?v=20260916-1','./nutrition.css?v=20261104-2','./supplements.css?v=20261110-1','./big3.css?v=20261110-2','./session-reminder.css?v=20261208-1','./app.js?v=20260923-7','./level-config-v2.js?v=20260916-2','./program-mode-v2.js?v=20260916-3','./big3.js?v=20261110-2','./ui-v2.js?v=20261208-1','./nutrition.js?v=20261104-3','./supplements.js?v=20261110-1','./timer.js?v=20261108-9','./session-reminder.js?v=20261208-1','./manifest-v3.webmanifest','./training-biceps-192.png?v=2','./training-biceps-512.png?v=2'];
self.addEventListener('install',e=>{self.skipWaiting();e.waitUntil(caches.open(CACHE).then(c=>c.addAll(ASSETS)));});
self.addEventListener('activate',e=>{e.waitUntil(Promise.all([caches.keys().then(keys=>Promise.all(keys.filter(k=>k!==CACHE).map(k=>caches.delete(k)))),self.clients.claim()]));});
self.addEventListener('fetch',e=>{const req=e.request;if(req.mode==='navigate'){e.respondWith(fetch(req).then(r=>{const copy=r.clone();caches.open(CACHE).then(c=>c.put('./index.html',copy));return r;}).catch(()=>caches.match('./index.html')));return;}e.respondWith(fetch(req).then(r=>{if(r&&r.ok&&req.method==='GET'){const copy=r.clone();caches.open(CACHE).then(c=>c.put(req,copy));}return r;}).catch(()=>caches.match(req)));});
self.addEventListener('notificationclick',event=>{
  event.notification.close();
  event.waitUntil(self.clients.matchAll({type:'window',includeUncontrolled:true}).then(async windows=>{
    const current=windows.find(w=>w.url.includes(self.registration.scope));
    if(current){await current.focus();return;}
    if(self.clients.openWindow)return self.clients.openWindow('./');
  }));
});

const CACHE_NAME = 'statready-v2.0.1';
const ASSETS = [
  './', './index.html', './manifest.json', './assets/icon.svg',
  './css/styles.css?v=2', './js/app.js?v=2', './js/math.js', './js/study.js',
  './js/data/lessons.js', './js/data/curriculum.js', './js/data/examples.js', './js/data/quiz.js',
  './js/labs/paint.js', './js/labs/lab-grouped.js', './js/labs/lab-venn.js', './js/labs/lab-pmf-pdf.js',
  './js/labs/lab-discrete.js', './js/labs/lab-normal.js',
];
self.addEventListener('install', event => {
  event.waitUntil(caches.open(CACHE_NAME)
    .then(cache=>cache.addAll(ASSETS.map(url=>new Request(new URL(url,self.registration.scope),{cache:'reload'}))))
    .then(()=>self.skipWaiting()));
});
self.addEventListener('activate', event => {
  event.waitUntil(caches.keys().then(keys=>Promise.all(
    keys.filter(key=>key.startsWith('statready-v') && key!==CACHE_NAME).map(key=>caches.delete(key))
  )).then(()=>self.clients.claim()));
});
self.addEventListener('fetch', event => {
  const request = event.request;
  if (request.method!=='GET'||!request.url.startsWith(self.registration.scope)) return;
  event.respondWith((async()=>{
    const cache=await caches.open(CACHE_NAME);
    const cached=await cache.match(request);
    if(cached) return cached;
    try {return await fetch(request);}
    catch(error) {
      if(request.mode==='navigate') return cache.match('./index.html');
      throw error;
    }
  })());
});

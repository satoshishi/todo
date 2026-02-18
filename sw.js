const CACHE_NAME = 'todo-v1';

const ASSETS = [
  './',
  './index.html',
  './manifest.json',
  './css/base.css',
  './css/layout.css',
  './css/board.css',
  './css/card.css',
  './css/modal.css',
  './js/app.js',
  './js/store.js',
  './js/utils.js',
  './js/components/BoardScreen.js',
  './js/components/KanbanColumn.js',
  './js/components/TaskCard.js',
  './js/components/AddTaskModal.js',
  './js/components/TaskDetailModal.js',
  './js/components/FilterModal.js',
  './js/components/TagManagerModal.js',
  'https://unpkg.com/vue@3/dist/vue.global.prod.js',
];

self.addEventListener('install', (event) => {
  event.waitUntil(
    caches.open(CACHE_NAME).then((cache) => cache.addAll(ASSETS))
  );
  self.skipWaiting();
});

self.addEventListener('activate', (event) => {
  event.waitUntil(
    caches.keys().then((keys) =>
      Promise.all(keys.filter((k) => k !== CACHE_NAME).map((k) => caches.delete(k)))
    )
  );
  self.clients.claim();
});

self.addEventListener('fetch', (event) => {
  event.respondWith(
    caches.match(event.request).then((cached) => {
      return cached || fetch(event.request).catch(() => cached);
    })
  );
});

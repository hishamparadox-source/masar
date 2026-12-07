const resolveScopeUrl = (path = '') => {
  const scope = self.registration && self.registration.scope ? self.registration.scope : '/';
  return new URL(path, scope).href;
};

self.addEventListener('push', (event) => {
  let payload = {
    title: 'تذكير كتيّب المسار',
    body: 'حان وقت التدوين السريع ومراجعة مهامك اليومية.',
    tag: 'planner-push',
  };

  if (event.data) {
    try {
      const parsed = event.data.json();
      payload = { ...payload, ...parsed };
    } catch {
      payload.body = event.data.text() || payload.body;
    }
  }

  const iconUrl = resolveScopeUrl('pwa-192x192.png');

  event.waitUntil(
    self.registration.showNotification(payload.title, {
      body: payload.body,
      icon: iconUrl,
      badge: iconUrl,
      tag: payload.tag,
      dir: 'rtl',
      lang: 'ar',
      data: { url: resolveScopeUrl('') },
    })
  );
});

self.addEventListener('message', (event) => {
  if (event.data && event.data.type === 'SHOW_NOTIFICATION') {
    const { title, body, tag } = event.data;
    const iconUrl = resolveScopeUrl('pwa-192x192.png');
    event.waitUntil(
      self.registration.showNotification(title || 'تذكير كتيّب المسار', {
        body: body || '',
        icon: iconUrl,
        badge: iconUrl,
        tag: tag || 'planner-reminder',
        dir: 'rtl',
        lang: 'ar',
        data: { url: resolveScopeUrl('') },
      })
    );
  }
});

self.addEventListener('notificationclick', (event) => {
  event.notification.close();
  const targetUrl =
    (event.notification.data && event.notification.data.url) || resolveScopeUrl('');

  event.waitUntil(
    self.clients.matchAll({ type: 'window', includeUncontrolled: true }).then((clientList) => {
      for (const client of clientList) {
        if ('focus' in client) {
          return client.focus();
        }
      }
      if (self.clients.openWindow) {
        return self.clients.openWindow(targetUrl);
      }
      return undefined;
    })
  );
});

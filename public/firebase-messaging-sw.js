/* global self, firebase */
// Since we're in the service worker, we can't use import syntax here easily, 
// so ensure it's available in your public folder or adjust as needed.

self.addEventListener('push', (event) => {
  let payload;
  try {
    if (!event.data) return;
    const eventData = event.data.json();
    payload = eventData.data || eventData;
  } catch (e) {
    console.error('[SW] Parse error:', e);
    return;
  }

  const {
    title = 'Thông báo mới',
    body = '',
    url
  } = payload;

  const promise = self.clients.matchAll({
    type: 'window',
    includeUncontrolled: true
  }).then((clients) => {
    // Nếu có bất kỳ client nào thuộc origin hiện đang visible => không show notification
    const hasVisibleClient = clients.some(c => {
      // visibilityState đôi khi không có (fallback => vẫn coi là không visible)
      if (!c.url.startsWith(self.location.origin)) return false;
      return c.visibilityState === 'visible';
    });

    if (hasVisibleClient) {
      // App đang được focus/visible => bỏ qua notification (in-app bạn tự xử lý)
      return;
    }

    // Không có tab visible => hiển thị notification
    return self.registration.showNotification(title, {
      body,
      icon: '/logo.svg',
      badge: '/logo.svg',
      data: { 
        ...(url ? { url } : {}),
       }
    });
  });

  event.waitUntil(promise);
});

// Click notification -> mở hoặc focus tab
self.addEventListener('notificationclick', (event) => {
  event.notification.close();
  const targetUrl = event.notification.data?.url;
  if (!targetUrl) {
    return;
  }
  event.waitUntil((async () => {
    const allClients = await self.clients.matchAll({ type: 'window', includeUncontrolled: true });
    // Chỉ lấy các tab thuộc origin của app
    const appClients = allClients.filter(c => c.url.startsWith(self.location.origin));

    // Có tab app đang mở -> focus vào tab hiện có và điều hướng đến targetUrl
    if (appClients.length > 0) {
      // Ưu tiên tab đang visible, nếu không có thì lấy tab đầu tiên
      const client = appClients.find(c => c.visibilityState === 'visible') || appClients[0];

      try { await client.focus(); } catch (_) {}

      if (targetUrl) {
        const absoluteTarget = new URL(targetUrl, self.location.origin).href;
        // Nếu có navigate và URL khác -> dùng navigate
        if ('navigate' in client && client.url !== absoluteTarget) {
          try {
            const navClient = await client.navigate(absoluteTarget);
            try { await (navClient || client).focus(); } catch (_) {}
            return;
          } catch (_) {
            // fallback dưới sẽ xử lý
          }
        }
        // Fallback: gửi message để trang tự điều hướng 
        try { client.postMessage({ type: 'SW_NAVIGATE', url: absoluteTarget }); } catch (_) {}
      }
      return;
    }

    // Không có tab app nào -> mở tab mới
    if (self.clients.openWindow) {
      return self.clients.openWindow(targetUrl);
    }
  })());
});

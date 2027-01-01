/// <reference types="vite-plugin-pwa/react" />
import { useEffect, useState } from 'react';
import { useRegisterSW } from 'virtual:pwa-register/react';

export function AppUpdate() {
  const [registration, setRegistration] = useState<ServiceWorkerRegistration>();
  const [error, setError] = useState('');
  const { needRefresh: [needRefresh], updateServiceWorker } = useRegisterSW({
    onRegisteredSW(_url, value) {
      setRegistration(value);
      void value?.update().catch(() => {});
    },
  });

  useEffect(() => {
    if (!registration) return;
    const check = () => {
      if (navigator.onLine && document.visibilityState === 'visible') {
        void registration.update().catch(() => {});
      }
    };
    const interval = window.setInterval(check, 60_000);
    window.addEventListener('online', check);
    document.addEventListener('visibilitychange', check);
    return () => {
      window.clearInterval(interval);
      window.removeEventListener('online', check);
      document.removeEventListener('visibilitychange', check);
    };
  }, [registration]);

  if (!needRefresh) return null;
  return <section className="app-update" aria-label="アプリの更新">
    <div role="status"><strong>新しいバージョンを利用できます</strong>
      <p>確定済みの回答履歴は残ります。未確定の選択肢は、回答を確定してから更新してください。</p>
      {error && <p role="alert">{error}</p>}
    </div>
    <button onClick={() => {
      setError('');
      // A hard-reloaded tab may not be controlled yet. In that case Workbox's
      // controlling event does not fire, so also reload on worker activation.
      const waiting = registration?.waiting;
      if (waiting) {
        const activated = () => {
          if (waiting.state === 'activated') {
            waiting.removeEventListener('statechange', activated);
            window.location.reload();
          }
        };
        waiting.addEventListener('statechange', activated);
      }
      void updateServiceWorker(true).catch(() => setError('更新できませんでした。オンラインで再度お試しください。'));
    }}>最新版に更新</button>
  </section>;
}
